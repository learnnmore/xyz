// File: ProjectAnalytics.jsx
import React from "react";
import SidebarLayout from "../../layout/SidebarLayout";
import { useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useLocation } from "react-router-dom";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";

const COLORS = ["#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

const ProjectAnalytics = () => {
  // const project = fakeProject;
  const { state } = useLocation();
  const project = state?.project;
  const tasks = state?.tasks;
  console.log(tasks);
  console.log(project);

  const totalTasks = project.works.length;
  const completedTasks = tasks.filter((w) => w.status === "Done").length;
  const inProgressTasks = tasks.filter(
    (w) => w.status === "In Progress"
  ).length;
  const toDoTasks = tasks.filter((w) => w.status === "To Do").length;
  const completionRate = ((completedTasks / totalTasks) * 100).toFixed(1);

  const taskStatusData = [
    { name: "To Do", value: toDoTasks },
    { name: "In Progress", value: inProgressTasks },
    { name: "Done", value: completedTasks },
  ];

  const taskDistributionData = project.teamMembers.map((member) => {
    const count = tasks.filter((task) =>
      task.assignedTo.some((assignee) => assignee._id === member._id)
    ).length;

    return {
      name: member.jobInfo.name,
      Tasks: count,
    };
  });

  return (
    <SidebarLayout>
      <div className="p-6 text-white max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">📊 Project Analytics</h1>
        <p className="text-gray-400 mb-2">Project: {project.name}</p>
        <p className="text-gray-400 mb-2">Description: {project.description}</p>
        <p className="text-gray-400 mb-2">
          Start Date: {project.startDate?.slice(0, 10)}
        </p>
        <p className="text-gray-400 mb-6">
          End Date: {project.endDate?.slice(0, 10)}
        </p>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-700 p-4 rounded shadow text-center">
            <h3 className="text-sm text-gray-400">Total Tasks</h3>
            <p className="text-xl font-bold text-white">{totalTasks}</p>
          </div>
          <div className="bg-gray-700 p-4 rounded shadow text-center">
            <h3 className="text-sm text-gray-400">Completed</h3>
            <p className="text-xl font-bold text-green-400">{completedTasks}</p>
          </div>
          <div className="bg-gray-700 p-4 rounded shadow text-center">
            <h3 className="text-sm text-gray-400">In Progress</h3>
            <p className="text-xl font-bold text-yellow-400">
              {inProgressTasks}
            </p>
          </div>
          <div className="bg-gray-700 p-4 rounded shadow text-center">
            <h3 className="text-sm text-gray-400">Completion %</h3>
            <p className="text-xl font-bold text-blue-400">{completionRate}%</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-4 rounded shadow-lg">
            <h2 className="text-lg font-semibold mb-3">Task Status Overview</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800 p-4 rounded shadow-lg">
            <h2 className="text-lg font-semibold mb-3">
              Task Distribution by Member
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={project.teamMembers.map((member) => {
                  const count = tasks.filter((task) =>
                    task.assignedTo.some(
                      (assignee) => assignee._id === member._id
                    )
                  ).length;

                  return {
                    name: member.jobInfo?.name || "Unnamed", // Fallback if name is missing
                    Tasks: count,
                  };
                })}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#ccc" />
                <YAxis allowDecimals={false} stroke="#ccc" />
                <Tooltip />
                <Bar dataKey="Tasks" fill="#00C49F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-10 bg-gray-800 p-6 rounded shadow-lg">
          <h2 className="text-lg font-semibold mb-4">Task Timeline</h2>
          <ul className="list-disc ml-6 space-y-1 text-gray-300">
            {tasks.map((task, i) => (
              <li key={i}>
                <span className="font-medium text-white">{task.title}</span> –
                {task.status}
              </li>
            ))}
          </ul>
        </div>

        {/* AI Insight (Optional/Demo) */}
        <div className="mt-6 bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold text-white mb-2">
            📋 Project Health Summary
          </h2>
          <ul className="text-gray-300 space-y-1">
            <li>
              ✅ Completion:{" "}
              <span className="text-green-400">{completionRate}%</span>
            </li>
            <li>
              📆 Timeline:{" "}
              <span className="text-yellow-300">Slightly Delayed</span>
            </li>
            <li>
              👥 Team Load: <span className="text-blue-400">Balanced</span>
            </li>
          </ul>
        </div>
      </div>
    </SidebarLayout>
  );
};

export default ProjectAnalytics;
