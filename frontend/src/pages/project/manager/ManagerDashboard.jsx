import React, { useEffect, useState } from "react";
import ProjectModel from "./ProjectModel";
import ProjectTables from "../company/ProjectTables";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import SidebarLayout from "../../layout/SidebarLayout";

import { useNavigate } from "react-router-dom";
import TaskSection from "./TaskSection";

const ManagerDashboard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const [initialTasks, setInitialTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(3); // Default items per page
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState({
    projectName: "All Projects",
    assignee: "All Employees",
    status: "All Statuses",
    priority: "All Priorities",
  });
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [currentPage]);

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstanceManager.get(
        `/project/get-all-tasks?page=${currentPage}&limit=${pageSize}`
      );

      setInitialTasks(response.data.tasks || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SidebarLayout>
        <div className="min-h-screen bg-gray-950 text-white p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout>
      <div className="min-h-screen  text-white px-0  py-2 sm:p-6">
        {/* Project Section */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Team Projects</h1>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 text-sm transition-colors duration-200 flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Project
          </button>
        </div>

        <ProjectTables />
        <TaskSection />

        {/* Task Section */}

        {isModalOpen && (
          <ProjectModel closeModal={() => setIsModalOpen(false)} />
        )}
      </div>
    </SidebarLayout>
  );
};

export default ManagerDashboard;
