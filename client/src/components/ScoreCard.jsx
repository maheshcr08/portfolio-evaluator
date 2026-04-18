export default function ScoreCard({ overall, scores }) {
  const pct = Math.min(100, Math.max(0, overall || 0));
  const deg = (pct / 100) * 360;

  return (
    <div
      className="card"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.75rem",
      }}
    >
      <div className="muted" style={{ fontSize: "0.85rem" }}>
        Overall score
      </div>
      <div
        style={{
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: `conic-gradient(var(--accent) ${deg}deg, var(--border) 0)`,
          display: "grid",
          placeItems: "center",
          padding: 8,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "var(--surface)",
            display: "grid",
            placeItems: "center",
            fontSize: "2rem",
            fontWeight: 700,
            letterSpacing: "-0.03em",
          }}
        >
          {Math.round(pct)}
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "0.35rem 1rem",
          width: "100%",
          fontSize: "0.88rem",
        }}
      >
        <span className="muted">Activity</span>
        <span style={{ textAlign: "right" }}>
          {scores?.activity?.toFixed?.(1) ?? "—"}
        </span>
        <span className="muted">Code quality</span>
        <span style={{ textAlign: "right" }}>
          {scores?.codeQuality?.toFixed?.(1) ?? "—"}
        </span>
        <span className="muted">Diversity</span>
        <span style={{ textAlign: "right" }}>
          {scores?.diversity?.toFixed?.(1) ?? "—"}
        </span>
        <span className="muted">Community</span>
        <span style={{ textAlign: "right" }}>
          {scores?.community?.toFixed?.(1) ?? "—"}
        </span>
        <span className="muted">Hiring ready</span>
        <span style={{ textAlign: "right" }}>
          {scores?.hiringReady?.toFixed?.(1) ?? "—"}
        </span>
      </div>
    </div>
  );
}
