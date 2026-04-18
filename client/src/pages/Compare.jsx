import { useState } from "react";
import RadarChartView from "../components/RadarChart.jsx";
import { compareProfiles } from "../utils/api.js";

const KEYS = [
  ["overall", "Overall"],
  ["activity", "Activity"],
  ["codeQuality", "Code quality"],
  ["diversity", "Diversity"],
  ["community", "Community"],
  ["hiringReady", "Hiring ready"],
];

export default function Compare() {
  const [u1, setU1] = useState("");
  const [u2, setU2] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    const a = String(u1).trim().replace(/^@/, "");
    const b = String(u2).trim().replace(/^@/, "");
    if (!a || !b) return;
    setLoading(true);
    setErr("");
    setData(null);
    try {
      const res = await compareProfiles(a, b);
      setData(res);
    } catch (e) {
      setErr(
        e.response?.data?.error ||
          e.message ||
          "Could not compare these profiles."
      );
    } finally {
      setLoading(false);
    }
  }

  const s1 = data?.user1?.scores;
  const s2 = data?.user2?.scores;

  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", margin: "0 0 0.5rem" }}>
        Compare two GitHub profiles
      </h1>
      <p className="muted" style={{ marginBottom: "1.25rem" }}>
        Side-by-side radar chart and per-category winner (higher score).
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.65rem",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <input
          className="input"
          style={{ flex: "1 1 200px" }}
          placeholder="First username"
          value={u1}
          onChange={(e) => setU1(e.target.value)}
          disabled={loading}
          aria-label="First GitHub username"
        />
        <input
          className="input"
          style={{ flex: "1 1 200px" }}
          placeholder="Second username"
          value={u2}
          onChange={(e) => setU2(e.target.value)}
          disabled={loading}
          aria-label="Second GitHub username"
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !String(u1).trim() || !String(u2).trim()}
        >
          Compare
        </button>
      </form>

      {err ? <div className="error-box">{err}</div> : null}
      {loading ? <p className="muted">Loading…</p> : null}

      {data?.user1 && data?.user2 ? (
        <>
          <RadarChartView
            scores={s1}
            compareScores={s2}
            labels={[data.user1.username, data.user2.username]}
          />
          <div
            className="card"
            style={{ marginTop: "1.25rem", overflowX: "auto" }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: "0.5rem" }}>
                    Category
                  </th>
                  <th style={{ textAlign: "right", padding: "0.5rem" }}>
                    {data.user1.username}
                  </th>
                  <th style={{ textAlign: "right", padding: "0.5rem" }}>
                    {data.user2.username}
                  </th>
                </tr>
              </thead>
              <tbody>
                {KEYS.map(([key, label]) => {
                  const v1 = s1?.[key] ?? 0;
                  const v2 = s2?.[key] ?? 0;
                  const w1 = v1 > v2;
                  const w2 = v2 > v1;
                  return (
                    <tr key={key}>
                      <td style={{ padding: "0.45rem 0.5rem" }}>{label}</td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "0.45rem 0.5rem",
                          color: w1 ? "var(--success)" : undefined,
                          fontWeight: w1 ? 600 : 400,
                        }}
                      >
                        {v1.toFixed(1)}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "0.45rem 0.5rem",
                          color: w2 ? "var(--success)" : undefined,
                          fontWeight: w2 ? 600 : 400,
                        }}
                      >
                        {v2.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
