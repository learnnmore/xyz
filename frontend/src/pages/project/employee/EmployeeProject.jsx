import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import ProjectCard from "./components/ProjectCard";
import { RefreshCw, AlertCircle } from "lucide-react";

const tabs = [
  { label: "Leading Projects", value: "leading" },
  { label: "Non-Leading Projects", value: "nonleading" },
];

// Add shimmer effect for skeleton loader
const shimmerStyle = `
  .shimmer {
    position: relative;
    overflow: hidden;
  }
  .shimmer::after {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(90deg, rgba(55,65,81,0) 0%, rgba(255,255,255,0.13) 50%, rgba(55,65,81,0) 100%);
    animation: shimmer-move 1.2s infinite;
  }
  @keyframes shimmer-move {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;

// Skeleton loader for project cards
const ProjectSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="bg-gray-800 p-8 rounded-xl border border-gray-700 max-w-2xl mx-auto shadow-md">
        <div className="h-6 w-40 bg-gray-700 shimmer rounded mb-4" />
        <div className="h-4 w-32 bg-gray-700 shimmer rounded mb-2" />
        <div className="h-4 w-56 bg-gray-700 shimmer rounded mb-2" />
        <div className="h-4 w-48 bg-gray-700 shimmer rounded mb-2" />
        <div className="h-4 w-36 bg-gray-700 shimmer rounded" />
      </div>
    ))}
  </div>
);

export default function EmployeeProject() {
  const [activeTab, setActiveTab] = useState("leading");
  const [leadingProjects, setLeadingProjects] = useState([]);
  const [nonLeadingProjects, setNonLeadingProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProjects, setExpandedProjects] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch leading projects (may fail if user is not a team leader)
      let leadingProjectsData = [];
      try {
        const leadingResponse = await axiosInstanceEmployee.get(
          "project/leader"
        );
        leadingProjectsData = leadingResponse.data.projects || [];
      } catch (leadingErr) {
        // If user is not a team leader, this is expected - set empty array
        console.log("User is not a team leader, no leading projects found");
        leadingProjectsData = [];
      }

      // Fetch non-leading projects
      let nonLeadingProjectsData = [];
      try {
        const nonLeadingResponse = await axiosInstanceEmployee.get(
          "project/my-projects"
        );
        nonLeadingProjectsData = nonLeadingResponse.data.projects || [];
      } catch (nonLeadingErr) {
        // If user has no assigned projects, this is expected - set empty array
        console.log("User has no assigned projects");
        nonLeadingProjectsData = [];
      }

      setLeadingProjects(leadingProjectsData);
      setNonLeadingProjects(nonLeadingProjectsData);

      // Auto-switch to non-leading tab if user has no leading projects
      if (
        leadingProjectsData.length === 0 &&
        nonLeadingProjectsData.length > 0
      ) {
        setActiveTab("nonleading");
      }

      // Only show error if both requests failed with unexpected errors
      if (
        leadingProjectsData.length === 0 &&
        nonLeadingProjectsData.length === 0
      ) {
        setError(
          "You don't have any projects assigned yet. Please contact your manager to get assigned to projects."
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch projects");
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExpand = (projectId) => {
    setExpandedProjects((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  const handleViewProject = (project) => {
    // Check if user is team leader for this project
    const isTeamLeader = leadingProjects.some((p) => p._id === project._id);

    if (isTeamLeader) {
      // Navigate to team leader dashboard
      navigate(`/employee-project/dashboard/${project._id}`);
    } else {
      // Navigate to team member dashboard
      navigate(`/employee-project/member-dashboard/${project._id}`);
    }
  };

  const handleRefresh = () => {
    fetchProjects();
  };

  if (loading) {
    return (
      <SidebarLayoutEmployee>
        <style>{shimmerStyle}</style>
        <div className="min-h-screen bg-gray-900 text-white px-4 py-12">
          <ProjectSkeleton />
        </div>
      </SidebarLayoutEmployee>
    );
  }

  if (error) {
    return (
      <SidebarLayoutEmployee>
        <div className="min-h-screen bg-gray-900 text-white px-4 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-red-500/20 border border-red-500 text-red-300 p-6 rounded-xl mb-6">
              <AlertCircle size={48} className="mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">
                Error Loading Projects
              </h2>
              <p>{error}</p>
            </div>
            <button
              onClick={handleRefresh}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 mx-auto"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      </SidebarLayoutEmployee>
    );
  }

  const currentProjects =
    activeTab === "leading" ? leadingProjects : nonLeadingProjects;
  const hasProjects = currentProjects.length > 0;

  return (
    <SidebarLayoutEmployee>
      <div className="min-h-screen bg-gray-900 text-white px-4 py-12">
        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            My Projects
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Manage your projects and track progress across all your assignments
          </p>
        </motion.div>

        {/* Header with Refresh */}
        <div className="flex justify-between items-center mb-8">
          {/* Tabs */}
          <div className="flex justify-center items-center gap-6 flex-wrap">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <motion.button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  whileTap={{ scale: 0.95 }}
                  className={`relative px-6 py-3 rounded-full text-sm sm:text-lg font-medium transition-all duration-300 border
                    ${
                      isActive
                        ? "bg-blue-600 text-white border-blue-500 shadow-md"
                        : "bg-gray-800 text-gray-300 hover:bg-gray-700 border-gray-600"
                    }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 z-[-1] rounded-full bg-blue-600"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          <button
            onClick={handleRefresh}
            className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg transition-colors"
            title="Refresh projects"
          >
            <RefreshCw size={20} />
          </button>
        </div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="w-full"
            >
              {!hasProjects ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16"
                >
                  <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 max-w-md mx-auto">
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      No {activeTab === "leading" ? "Leading" : ""} Projects
                    </h3>
                    <p className="text-gray-400 mb-4">
                      {activeTab === "leading"
                        ? "You don't have any projects where you're the team leader yet."
                        : "You don't have any assigned projects yet."}
                    </p>
                    <button
                      onClick={handleRefresh}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Refresh
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="space-y-6">
                  {currentProjects.map((project, index) => (
                    <ProjectCard
                      key={project._id}
                      project={project}
                      isExpanded={expandedProjects[project._id]}
                      onToggleExpand={handleToggleExpand}
                      onViewDetails={handleViewProject}
                      className=""
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </SidebarLayoutEmployee>
  );
}
