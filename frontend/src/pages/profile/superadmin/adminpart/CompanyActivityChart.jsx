import ReactECharts from "echarts-for-react";

const CompanyActivityChart = ({ data }) => {
  const option = {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["Joined", "Exited", "Managers"],
      top: 10,
      textStyle: { color: "#aaa" },
    },
    xAxis: {
      type: "category",
      data: data.map((d) => d.month),
      axisLabel: { color: "#aaa" },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: "#aaa" },
      splitLine: { lineStyle: { color: "#333" } },
    },
    series: [
      {
        name: "Joined",
        type: "bar",
        data: data.map((d) => d.joined),
        itemStyle: { color: "#00c853" },
      },
      {
        name: "Exited",
        type: "bar",
        data: data.map((d) => d.exited),
        itemStyle: { color: "#d32f2f" },
      },
      {
        name: "Managers",
        type: "bar",
        data: data.map((d) => d.managers),
        itemStyle: { color: "#1976d2" },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 250, width: "100%" }} />;
};

export default CompanyActivityChart;
