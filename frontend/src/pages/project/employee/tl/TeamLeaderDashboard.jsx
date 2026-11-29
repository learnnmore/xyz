import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";
import SidebarLayoutEmployee from "../../../layout/SidebarLayoutEmployee";
import ProjectSummaryPanel from "./ProjectSummaryPanel";
import SprintOverview from "../components/SprintOverview";
import TaskProgressSection from "./TaskProgressSection";
import CommentsWidget from "./CommentsWidget";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw } from "lucide-react";

const TeamLeaderDashboard = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [currentSprint, setCurrentSprint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (projectId) {
      fetchProjectData();
    }
  }, [projectId]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch project details
      const projectResponse = await axiosInstanceEmployee.get(
        `/project/${projectId}`
      );
      setProject(projectResponse.data.project);

      // Fetch sprints for the project
      const sprintsResponse = await axiosInstanceEmployee.get(
        `/sprint/project/${projectId}`
      );
      const sprints = sprintsResponse.data.sprints;

      // Set current sprint to active sprint if available
      if (sprints.length > 0) {
        const activeSprint = sprints.find((s) => s.status === "active");
        if (activeSprint) {
          setCurrentSprint(activeSprint);
        } else {
          // If no active sprint, set the first pending sprint or the latest completed one
          const pendingSprint = sprints.find((s) => s.status === "pending");
          const completedSprint = sprints
            .filter((s) => s.status === "completed")
            .sort((a, b) => new Date(b.endDate) - new Date(a.endDate))[0];

          setCurrentSprint(pendingSprint || completedSprint || sprints[0]);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project data");
      console.error("Error fetching project data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchProjectData();
  };

  if (loading) {
    return (
      <SidebarLayoutEmployee>
        <div className="min-h-screen bg-gray-950 text-white p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-400 mx-auto mb-4"></div>
              <p className="text-gray-300 text-lg">
                Loading project dashboard...
              </p>
            </div>
          </div>
        </div>
      </SidebarLayoutEmployee>
    );
  }

  if (error) {
    return (
      <SidebarLayoutEmployee>
        <div className="min-h-screen bg-gray-950 text-white p-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-red-500/20 border border-red-500 text-red-300 p-6 rounded-xl mb-6">
              <h2 className="text-xl font-semibold mb-2">
                Error Loading Project
              </h2>
              <p>{error}</p>
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleRefresh}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                <RefreshCw size={16} />
                Retry
              </button>
              <button
                onClick={() => navigate("/employee-project")}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Back to Projects
              </button>
            </div>
          </div>
        </div>
      </SidebarLayoutEmployee>
    );
  }

  if (!project) {
    return (
      <SidebarLayoutEmployee>
        <div className="min-h-screen bg-gray-950 text-white p-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-4">Project Not Found</h2>
            <button
              onClick={() => navigate("/employee-project")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Back to Projects
            </button>
          </div>
        </div>
      </SidebarLayoutEmployee>
    );
  }

  return (
    <SidebarLayoutEmployee>
      <div className="min-h-screen bg-gray-950 text-white p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/employee-project")}
              className="text-gray-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <ArrowLeft size={20} />
              Back to Projects
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white">{project.name}</h1>
              <p className="text-gray-400">Team Leader Dashboard</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-lg transition-colors"
            title="Refresh data"
          >
            <RefreshCw size={20} />
          </button>
        </motion.div>

        <div className="space-y-8">
          {/* Project Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ProjectSummaryPanel project={project} />
          </motion.div>

          {/* Sprint Management */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SprintOverview
              projectId={projectId}
              currentSprint={currentSprint}
              setCurrentSprint={setCurrentSprint}
            />
          </motion.div>

          {/* Task Board isko baad me currentSprint krna hai  */}
          {true && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <TaskProgressSection
                project={project}
                sprint={currentSprint}
                onSprintChange={setCurrentSprint}
              />
            </motion.div>
          )}

          {/* Comments */}
          {/* {currentSprint && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <CommentsWidget
                projectId={projectId}
                sprintId={currentSprint._id}
                project={project}
              />
            </motion.div>
          )} */}
        </div>
      </div>
    </SidebarLayoutEmployee>
  );
};

export default TeamLeaderDashboard;
