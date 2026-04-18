export default function RepoList({ repos }) {
  const list = Array.isArray(repos) ? repos : [];

  if (!list.length) {
    return (
      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          No public repositories to show.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem" }}>
        Top repositories
      </h2>
      <ul
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: "0.65rem",
        }}
      >
        {list.map((r) => (
          <li
            key={r.url || r.name}
            style={{
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "0.65rem 0.85rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.35rem 0.75rem",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                style={{ fontWeight: 600 }}
              >
                {r.name}
              </a>
              {r.description ? (
                <div
                  className="muted"
                  style={{
                    fontSize: "0.88rem",
                    marginTop: 2,
                    wordBreak: "break-word",
                  }}
                >
                  {r.description}
                </div>
              ) : null}
            </div>
            <div
              style={{
                display: "flex",
                gap: "0.65rem",
                alignItems: "center",
                fontSize: "0.88rem",
                color: "var(--muted)",
              }}
            >
              <span title="Stars">★ {r.stars}</span>
              <span title="Forks">⑂ {r.forks}</span>
              {r.language ? (
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: 999,
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                    fontSize: "0.8rem",
                  }}
                >
                  {r.language}
                </span>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
