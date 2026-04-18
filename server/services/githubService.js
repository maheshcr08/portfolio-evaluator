import { Octokit } from "@octokit/rest";

const token = process.env.GITHUB_TOKEN;

function getOctokit() {
  if (!token) {
    throw new Error("GITHUB_TOKEN is not configured");
  }
  return new Octokit({ auth: token });
}

async function githubGraphql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (body.errors?.length) {
    const msg = body.errors.map((e) => e.message).join("; ");
    throw new Error(msg || "GraphQL error");
  }
  return body.data;
}

export async function fetchUser(username) {
  const octokit = getOctokit();
  const { data } = await octokit.rest.users.getByUsername({ username });
  return data;
}

export async function fetchRepositories(username) {
  const octokit = getOctokit();
  const repos = [];
  let page = 1;
  for (;;) {
    const { data } = await octokit.rest.repos.listForUser({
      username,
      per_page: 100,
      page,
      sort: "updated",
    });
    if (!data.length) break;
    repos.push(...data);
    if (data.length < 100) break;
    page += 1;
    if (page > 20) break;
  }
  return repos;
}

export async function fetchPublicEvents(username) {
  const octokit = getOctokit();
  const events = [];
  let page = 1;
  for (;;) {
    const { data } = await octokit.request(
      "GET /users/{username}/events/public",
      {
        username,
        per_page: 100,
        page,
      }
    );
    if (!data.length) break;
    events.push(...data);
    if (data.length < 100) break;
    page += 1;
    if (page > 10) break;
  }
  return events;
}

export async function repoHasReadme(owner, repo) {
  const octokit = getOctokit();
  try {
    await octokit.rest.repos.getReadme({ owner, repo });
    return true;
  } catch {
    return false;
  }
}

export async function repoRootHasTestsFolder(owner, repo) {
  const octokit = getOctokit();
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: "",
    });
    if (!Array.isArray(data)) return false;
    return data.some(
      (f) =>
        f.type === "dir" &&
        /^(test|tests|__tests__|spec)$/i.test(f.name)
    );
  } catch {
    return false;
  }
}

export async function fetchContributionCalendar(login) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;
  try {
    const data = await githubGraphql(query, { login });
    const cal =
      data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) return { totalContributions: 0, weeks: [] };
    return {
      totalContributions: cal.totalContributions || 0,
      weeks: cal.weeks || [],
    };
  } catch {
    return { totalContributions: 0, weeks: [] };
  }
}

export async function fetchPinnedRepos(login) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
            }
          }
        }
      }
    }
  `;
  try {
    const data = await githubGraphql(query, { login });
    const nodes = data?.user?.pinnedItems?.nodes || [];
    return nodes.map((n) => n?.name).filter(Boolean);
  } catch {
    return [];
  }
}

export async function fetchAggregatedData(username) {
  const login = username.trim();
  const user = await fetchUser(login);
  const [repos, events, calendar, pinnedNames] = await Promise.all([
    fetchRepositories(login),
    fetchPublicEvents(login),
    fetchContributionCalendar(login),
    fetchPinnedRepos(login),
  ]);

  const sortedByStars = [...repos].sort(
    (a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0)
  );
  const sampleRepos = sortedByStars.slice(0, 25);
  const metaChecks = await Promise.all(
    sampleRepos.map((r) =>
      Promise.all([
        repoHasReadme(r.owner.login, r.name),
        repoRootHasTestsFolder(r.owner.login, r.name),
      ]).then(([readme, tests]) => ({
        id: r.id,
        readme,
        tests,
      }))
    )
  );
  const readmeMap = Object.fromEntries(
    metaChecks.map((t) => [t.id, t.readme])
  );
  const testsMap = Object.fromEntries(
    metaChecks.map((t) => [t.id, t.tests])
  );

  return {
    user,
    repos,
    events,
    calendar,
    pinnedRepoNames: pinnedNames,
    readmeByRepoId: readmeMap,
    testsByRepoId: testsMap,
  };
}
