import { Line, Bar } from "react-chartjs-2";
import { useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ReportFilter = () => {
  const [selectedReport, setSelectedReport] = useState("Usage Reports");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const reports = ["Usage Reports", "Revenue Reports", "Growth Reports"];

  const chartLabels = ["Jan", "Feb", "Mar", "Apr", "May"];

  // Mock data
  const usageData = [150, 200, 250, 300, 280];
  const revenueData = [1000, 2500, 1800, 3000, 4000];
  const growthData = [50, 80, 130, 170, 200];

  const getChartData = (type) => {
    switch (type) {
      case "Usage Reports":
        return {
          labels: chartLabels,
          datasets: [
            {
              label: "Active Users",
              data: usageData,
              backgroundColor: "rgba(59, 130, 246, 0.7)",
              borderColor: "#3B82F6",
              borderWidth: 1,
            },
          ],
        };
      case "Revenue Reports":
        return {
          labels: chartLabels,
          datasets: [
            {
              label: "Revenue ($)",
              data: revenueData,
              borderColor: "#10B981",
              backgroundColor: "rgba(16, 185, 129, 0.2)",
              tension: 0.4,
            },
          ],
        };
      case "Growth Reports":
        return {
          labels: chartLabels,
          datasets: [
            {
              label: "New Signups",
              data: growthData,
              borderColor: "#F59E0B",
              backgroundColor: "rgba(245, 158, 11, 0.2)",
              tension: 0.4,
            },
          ],
        };
      default:
        return { labels: [], datasets: [] };
    }
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: selectedReport },
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  return (
    <div className="w-full p-6 bg-gray-800 text-white shadow rounded-md space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center flex-wrap gap-2">
          <label className="text-sm font-medium text-gray-300">From</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-gray-600 bg-gray-900 text-white rounded-md px-3 py-2 text-sm"
          />
          <label className="text-sm font-medium text-gray-300">To</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-gray-600 bg-gray-900 text-white rounded-md px-3 py-2 text-sm"
          />
        </div>

        <div className="w-full md:w-1/3">
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Report Type
          </label>
          <select
            className="w-full border border-gray-600 bg-gray-900 text-white rounded-md px-3 py-2 text-sm"
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
          >
            {reports.map((report) => (
              <option key={report} value={report}>
                {report}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart */}
      <div className="border-t border-gray-700 pt-4">
        <h2 className="text-lg font-semibold text-gray-200">
          {selectedReport}
        </h2>
        <p className="text-sm text-gray-400 mb-4">
          Showing data from <strong>{fromDate || "N/A"}</strong> to{" "}
          <strong>{toDate || "N/A"}</strong>.
        </p>

        <div className="w-full mt-4">
          {selectedReport === "Usage Reports" ? (
            <Bar data={getChartData(selectedReport)} options={chartOptions} />
          ) : (
            <Line data={getChartData(selectedReport)} options={chartOptions} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportFilter;
