import { Link, Route, Routes } from "react-router-dom";
import Compare from "./pages/Compare.jsx";
import Home from "./pages/Home.jsx";
import Report from "./pages/Report.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="app-title" style={{ color: "inherit" }}>
          Developer Portfolio Evaluator
        </Link>
        <nav className="nav-links">
          <Link to="/">Search</Link>
          <Link to="/compare">Compare</Link>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/report/:username" element={<Report />} />
        <Route path="/compare" element={<Compare />} />
      </Routes>
    </div>
  );
}
