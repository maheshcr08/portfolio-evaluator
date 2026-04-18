import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";

export default function Home() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  function go() {
    const u = String(q).trim().replace(/^@/, "");
    if (!u) return;
    navigate(`/report/${encodeURIComponent(u)}`);
  }

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", margin: "0 0 0.5rem" }}>
        Score any public GitHub profile
      </h1>
      <p className="muted" style={{ marginBottom: "1.5rem", maxWidth: 640 }}>
        Activity, code-quality signals, diversity, community impact, and hiring
        readiness — from GitHub API data. Each report gets a shareable link.
      </p>
      <SearchBar
        value={q}
        onChange={setQ}
        onSubmit={go}
        placeholder="e.g. octocat"
      />
      <p className="muted" style={{ marginTop: "1.25rem" }}>
        Try{" "}
        <button
          type="button"
          className="btn"
          style={{ padding: "0.2rem 0.5rem", fontSize: "0.85rem" }}
          onClick={() => {
            setQ("octocat");
            navigate("/report/octocat");
          }}
        >
          octocat
        </button>{" "}
        or open{" "}
        <a href="/compare">Compare mode</a> for two profiles side by side.
      </p>
    </div>
  );
}
