const MS_DAY = 24 * 60 * 60 * 1000;

function daysAgo(n) {
  return Date.now() - n * MS_DAY;
}

function parseEventDate(ev) {
  const d = ev.created_at;
  return d ? new Date(d).getTime() : 0;
}

export function buildHeatmapFromCalendar(calendar) {
  const grid = [];
  const weeks = calendar?.weeks || [];
  for (const w of weeks) {
    for (const day of w.contributionDays || []) {
      grid.push({
        date: day.date,
        count: day.contributionCount || 0,
      });
    }
  }
  return grid;
}

function countCommitsLast90DaysFromEvents(events) {
  const cutoff = daysAgo(90);
  let commits = 0;
  for (const ev of events) {
    const t = parseEventDate(ev);
    if (t < cutoff) continue;
    if (ev.type === "PushEvent" && ev.payload?.commits) {
      commits += ev.payload.commits.length;
    }
  }
  return commits;
}

function streakFromHeatmapDays(days) {
  const byDate = new Map(
    days.map((d) => [d.date, d.count || 0])
  );
  const sortedDates = [...byDate.keys()].sort();
  let best = 0;
  let cur = 0;
  let prev = null;
  for (const dateStr of sortedDates) {
    const c = byDate.get(dateStr) || 0;
    if (c === 0) {
      cur = 0;
      prev = dateStr;
      continue;
    }
    if (prev) {
      const p = new Date(prev + "T12:00:00Z");
      const n = new Date(dateStr + "T12:00:00Z");
      const diff = Math.round((n - p) / MS_DAY);
      if (diff === 1) cur += 1;
      else cur = 1;
    } else {
      cur = 1;
    }
    prev = dateStr;
    if (cur > best) best = cur;
  }
  return best;
}

function uniqueLanguages(repos) {
  const set = new Set();
  for (const r of repos) {
    if (r.language) set.add(r.language);
  }
  return [...set];
}

function topicCategories(repos) {
  const cats = new Set();
  const web = /react|vue|angular|next|nuxt|svelte|html|css|web|frontend|backend|api|express|fastify|django|flask|rails/i;
  const cli = /cli|command|terminal|shell|bash/i;
  const lib = /lib|sdk|package|module|plugin/i;
  for (const r of repos) {
    const blob = `${r.name || ""} ${(r.topics || []).join(" ")}`;
    if (web.test(blob)) cats.add("web");
    if (cli.test(blob)) cats.add("cli");
    if (lib.test(blob)) cats.add("lib");
  }
  if (cats.size === 0 && repos.length) cats.add("general");
  return cats.size;
}

function scoreActivity({ events, calendar }) {
  const cutoff = daysAgo(90);
  const cutoffStr = new Date(cutoff).toISOString().slice(0, 10);
  const days = [];
  for (const w of calendar?.weeks || []) {
    for (const d of w.contributionDays || []) {
      days.push({ date: d.date, count: d.contributionCount || 0 });
    }
  }
  const last90Days = days.filter((d) => d.date >= cutoffStr);
  const contrib90 = last90Days.reduce((s, d) => s + d.count, 0);
  const commits90 = countCommitsLast90DaysFromEvents(events);
  const activityCount = contrib90 > 0 ? contrib90 : commits90;

  const commitScore = Math.min(20, (activityCount / 80) * 20);
  const streak = streakFromHeatmapDays(last90Days.length ? last90Days : days);
  const streakScore = Math.min(5, (streak / 30) * 5);

  const raw = commitScore + streakScore;
  const scaled = Math.min(100, (raw / 25) * 100);
  return Math.round(scaled * 10) / 10;
}

function scoreCodeQuality(repos, readmeByRepoId, testsByRepoId) {
  const sorted = [...repos]
    .sort(
      (a, b) =>
        (b.stargazers_count || 0) - (a.stargazers_count || 0)
    )
    .slice(0, 25);
  if (!sorted.length) return 0;
  let pts = 0;
  for (const r of sorted) {
    const hasReadme = readmeByRepoId[r.id];
    const lic = r.license?.key;
    const topics = (r.topics || []).length;
    const hasTests = testsByRepoId[r.id];
    if (hasReadme) pts += 2;
    if (lic) pts += 1;
    if (topics > 0) pts += 1;
    if (hasTests) pts += 1;
  }
  const maxPts = sorted.length * 5;
  return Math.round((pts / Math.max(maxPts, 1)) * 1000) / 10;
}

function scoreDiversity(repos) {
  const langs = uniqueLanguages(repos);
  const langPts = Math.min(10, langs.length);
  const catPts = Math.min(10, topicCategories(repos));
  const raw = langPts + catPts;
  return Math.min(100, Math.round((raw / 20) * 1000) / 10);
}

function scoreCommunity(user, repos) {
  let stars = 0;
  let forks = 0;
  for (const r of repos) {
    stars += r.stargazers_count || 0;
    forks += r.forks_count || 0;
  }
  const followers = user.followers || 0;
  const total = stars + forks;
  const logPart = Math.min(80, (Math.log10(total + 10) / Math.log10(5000)) * 80);
  const followBonus = followers > 50 ? 20 : (followers / 50) * 20;
  return Math.min(100, Math.round((logPart + followBonus) * 10) / 10);
}

function scoreHiringReady(user, pinnedRepoNames) {
  let pts = 0;
  if (user.bio && String(user.bio).trim()) pts += 5;
  if (user.blog && String(user.blog).trim()) pts += 5;
  if (user.email && String(user.email).trim()) pts += 5;
  if (pinnedRepoNames?.length) pts += 5;
  return Math.min(100, (pts / 20) * 100);
}

function overallWeighted(scores) {
  const w = {
    activity: 0.25,
    codeQuality: 0.2,
    diversity: 0.2,
    community: 0.2,
    hiringReady: 0.15,
  };
  const o =
    scores.activity * w.activity +
    scores.codeQuality * w.codeQuality +
    scores.diversity * w.diversity +
    scores.community * w.community +
    scores.hiringReady * w.hiringReady;
  return Math.round(o * 10) / 10;
}

function languagePercents(repos) {
  const counts = {};
  let total = 0;
  for (const r of repos) {
    const lang = r.language || "Other";
    counts[lang] = (counts[lang] || 0) + 1;
    total += 1;
  }
  if (!total) return [];
  return Object.entries(counts)
    .map(([name, n]) => ({
      name,
      percent: Math.round((n / total) * 1000) / 10,
    }))
    .sort((a, b) => b.percent - a.percent);
}

function topRepos(repos, limit = 6) {
  return [...repos]
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
    .slice(0, limit)
    .map((r) => ({
      name: r.name,
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      language: r.language || "—",
      description: r.description || "",
      url: r.html_url,
    }));
}

export function computeReportPayload(aggregated, shareBaseUrl) {
  const {
    user,
    repos,
    events,
    calendar,
    pinnedRepoNames,
    readmeByRepoId,
    testsByRepoId,
  } = aggregated;
  const login = user.login;

  const codeQuality = scoreCodeQuality(
    repos,
    readmeByRepoId || {},
    testsByRepoId || {}
  );
  const scores = {
    activity: scoreActivity({ events, calendar }),
    codeQuality,
    diversity: scoreDiversity(repos),
    community: scoreCommunity(user, repos),
    hiringReady: scoreHiringReady(user, pinnedRepoNames),
  };
  scores.overall = overallWeighted(scores);

  const heatmapData = buildHeatmapFromCalendar(calendar);
  const languages = languagePercents(repos);
  const top = topRepos(repos, 6);
  const shareUrl = `${shareBaseUrl.replace(/\/$/, "")}/report/${encodeURIComponent(login)}`;

  return {
    username: login.toLowerCase(),
    avatarUrl: user.avatar_url,
    name: user.name || login,
    bio: user.bio || "",
    followers: user.followers ?? 0,
    publicRepos: user.public_repos ?? repos.length,
    scores,
    topRepos: top,
    languages,
    heatmapData,
    shareUrl,
  };
}
