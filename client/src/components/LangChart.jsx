import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function LangChart({ languages }) {
  const list = Array.isArray(languages) ? languages : [];
  if (!list.length) {
    return (
      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          No language data available.
        </p>
      </div>
    );
  }

  const labels = list.map((l) => l.name);
  const data = {
    labels,
    datasets: [
      {
        label: "Share of repos (%)",
        data: list.map((l) => l.percent),
        backgroundColor: "rgba(88, 166, 255, 0.55)",
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "#e6edf3" } },
    },
    scales: {
      x: {
        ticks: { color: "#8b949e" },
        grid: { color: "rgba(48,54,61,0.5)" },
      },
      y: {
        min: 0,
        max: 100,
        ticks: { color: "#8b949e" },
        grid: { color: "rgba(48,54,61,0.5)" },
      },
    },
  };

  return (
    <div className="card">
      <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem" }}>
        Language distribution
      </h2>
      <Bar data={data} options={options} />
    </div>
  );
}
