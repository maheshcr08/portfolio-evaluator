function intensityColor(n, max) {
  if (!max) return "var(--border)";
  const t = Math.min(1, n / max);
  const a = 0.15 + t * 0.85;
  return `rgba(57, 197, 207, ${a})`;
}

export default function HeatMap({ heatmapData }) {
  const days = Array.isArray(heatmapData) ? [...heatmapData] : [];
  const counts = days.map((d) => d.count || 0);
  const max = Math.max(1, ...counts);

  if (!days.length) {
    return (
      <div className="card">
        <div className="muted" style={{ marginBottom: "0.5rem" }}>
          Contribution-style heatmap
        </div>
        <p className="muted" style={{ margin: 0 }}>
          No contribution calendar data for this user (private or unavailable).
        </p>
      </div>
    );
  }

  const sorted = days.sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  );

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: "0.75rem",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <span style={{ fontWeight: 600 }}>Activity heatmap</span>
        <span className="muted" style={{ fontSize: "0.85rem" }}>
          Last ~year of public contributions (GitHub data)
        </span>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          maxHeight: 160,
          overflow: "auto",
        }}
      >
        {sorted.map((d) => (
          <div
            key={d.date}
            title={`${d.date}: ${d.count} contributions`}
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: intensityColor(d.count, max),
              flexShrink: 0,
            }}
          />
        ))}
      </div>
      <div
        className="muted"
        style={{
          marginTop: "0.65rem",
          fontSize: "0.8rem",
          display: "flex",
          gap: "0.75rem",
          alignItems: "center",
        }}
      >
        <span>Less</span>
        <div style={{ display: "flex", gap: 3 }}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <span
              key={t}
              style={{
                width: 12,
                height: 12,
                borderRadius: 2,
                background: `rgba(57, 197, 207, ${0.15 + t * 0.85})`,
              }}
            />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
