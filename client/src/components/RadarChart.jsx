import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const LABELS = [
  "Activity",
  "Code quality",
  "Diversity",
  "Community",
  "Hiring ready",
];

function scoresToValues(s) {
  if (!s) return [0, 0, 0, 0, 0];
  return [
    s.activity ?? 0,
    s.codeQuality ?? 0,
    s.diversity ?? 0,
    s.community ?? 0,
    s.hiringReady ?? 0,
  ];
}

const baseOpts = {
  responsive: true,
  scales: {
    r: {
      min: 0,
      max: 100,
      ticks: { stepSize: 20, showLabelBackdrop: false, color: "#8b949e" },
      grid: { color: "rgba(48,54,61,0.9)" },
      angleLines: { color: "rgba(48,54,61,0.9)" },
      pointLabels: { color: "#e6edf3", font: { size: 11 } },
    },
  },
  plugins: {
    legend: {
      labels: { color: "#e6edf3" },
    },
  },
};

export default function RadarChartView({ scores, compareScores, labels }) {
  const v1 = scoresToValues(scores);
  const datasets = [
    {
      label: labels?.[0] || "Profile",
      data: v1,
      borderColor: "rgba(88, 166, 255, 1)",
      backgroundColor: "rgba(88, 166, 255, 0.2)",
      borderWidth: 2,
      pointRadius: 3,
    },
  ];
  if (compareScores) {
    datasets.push({
      label: labels?.[1] || "Compare",
      data: scoresToValues(compareScores),
      borderColor: "rgba(63, 185, 80, 1)",
      backgroundColor: "rgba(63, 185, 80, 0.15)",
      borderWidth: 2,
      pointRadius: 3,
    });
  }

  const data = { labels: LABELS, datasets };

  return (
    <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
      <Radar data={data} options={baseOpts} />
    </div>
  );
}
