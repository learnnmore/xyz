import ReactECharts from "echarts-for-react";

const CompanyGrowthChart = ({ data }) => {
  const option = {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["Employees", "Managers"],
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
        name: "Employees",
        type: "line",
        smooth: true,
        data: data.map((d) => d.employees),
        lineStyle: { color: "#4caf50" },
        itemStyle: { color: "#4caf50" },
      },
      {
        name: "Managers",
        type: "line",
        smooth: true,
        data: data.map((d) => d.managers),
        lineStyle: { color: "#2196f3" },
        itemStyle: { color: "#2196f3" },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 250, width: "100%" }} />;
};

export default CompanyGrowthChart;
