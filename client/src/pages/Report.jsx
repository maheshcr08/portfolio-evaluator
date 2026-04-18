import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import HeatMap from "../components/HeatMap.jsx";
import LangChart from "../components/LangChart.jsx";
import RadarChartView from "../components/RadarChart.jsx";
import RepoList from "../components/RepoList.jsx";
import ScoreCard from "../components/ScoreCard.jsx";
import { fetchProfile } from "../utils/api.js";

export default function Report() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setErr("");
      setData(null);
      try {
        const report = await fetchProfile(username);
        if (!cancelled) setData(report);
      } catch (e) {
        const msg =
          e.response?.data?.error ||
          e.message ||
          "Could not load this profile.";
        if (!cancelled) setErr(msg);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (username) run();
    return () => {
      cancelled = true;
    };
  }, [username]);

  async function copyLink() {
    const url = data?.shareUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy link:", url);
    }
  }

  if (loading) {
    return <p className="muted">Loading report…</p>;
  }

  if (err) {
    return (
      <div>
        <div className="error-box">{err}</div>
        <p className="muted" style={{ marginTop: "1rem" }}>
          Check the username and try again. GitHub users with no public data may
          score lower.
        </p>
      </div>
    );
  }

  if (!data) return null;

  const title = `${data.name || data.username} — Portfolio score`;
  const desc = `Overall ${data.scores?.overall}/100 on the Developer Portfolio Evaluator.`;

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={data.shareUrl} />
        {data.avatarUrl ? (
          <meta property="og:image" content={data.avatarUrl} />
        ) : null}
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div
        style={{
          display: "flex",
          gap: "1.25rem",
          alignItems: "flex-start",
          flexWrap: "wrap",
          marginBottom: "1.5rem",
        }}
      >
        <img
          src={data.avatarUrl}
          alt=""
          width={88}
          height={88}
          style={{
            borderRadius: "50%",
            border: "1px solid var(--border)",
          }}
        />
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.5rem" }}>
            {data.name || data.username}
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            @{data.username} · {data.followers} followers ·{" "}
            {data.publicRepos} public repos
          </p>
          {data.bio ? (
            <p style={{ margin: "0.75rem 0 0" }}>{data.bio}</p>
          ) : null}
          <div style={{ marginTop: "0.85rem" }}>
            <button type="button" className="btn btn-primary" onClick={copyLink}>
              Copy shareable link
            </button>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.25rem",
          marginBottom: "1.25rem",
        }}
      >
        <ScoreCard overall={data.scores?.overall} scores={data.scores} />
        <RadarChartView scores={data.scores} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <HeatMap heatmapData={data.heatmapData} />
        <LangChart languages={data.languages} />
        <RepoList repos={data.topRepos} />
      </div>
    </>
  );
}
