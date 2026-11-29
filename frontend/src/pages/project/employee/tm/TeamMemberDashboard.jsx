import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";
import SidebarLayoutEmployee from "../../../layout/SidebarLayoutEmployee";
import TaskCard from "../components/TaskCard";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, RefreshCw, AlertCircle, Calendar, Users, Building } from "lucide-react";

const TeamMemberDashboard = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const displayedTasks = showAllTasks ? tasks : tasks.slice(0, 3);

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
      const projectResponse = await axiosInstanceEmployee.get(`/project/${projectId}`);
      setProject(projectResponse.data.project);

      // Fetch tasks for the project
      const tasksResponse = await axiosInstanceEmployee.get(`/project/get-all-tasks/${projectId}`);
      if (Array.isArray(tasksResponse.data)) {
        setTasks(tasksResponse.data);
      } else {
        setTasks([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project data");
      console.error("Error fetching project data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskClick = (task) => {
    navigate(`/employee-project/task/${task._id}`, {
      state: { 
        task, 
        projectId: project._id 
      }
    });
  };

  const handleRefresh = () => {
    fetchProjectData();
  };

  // Filter tasks based on search and status
  const filteredTasks = displayedTasks.filter((task) => {
    const matchesSearch = task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || task.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <SidebarLayoutEmployee>
        <div className="min-h-screen bg-gray-950 text-white p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-400 mx-auto mb-4"></div>
              <p className="text-gray-300 text-lg">Loading project dashboard...</p>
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
              <AlertCircle size={48} className="mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Error Loading Project</h2>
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
              <p className="text-gray-400">Team Member Dashboard</p>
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
            className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg"
          >
            <h2 className="text-xl font-bold mb-4 text-white">{project.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center gap-2 text-gray-300">
                <Users size={16} />
                <span>Manager: {project.manager?.name || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Users size={16} />
                <span>Team Leader: {project?.teamLeader?.jobInfo?.name || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Building size={16} />
                <span>Company: {project.company?.name || "N/A"}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                {project.startDate?.slice(0, 10)} to {project.endDate?.slice(0, 10)}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${
                project.status === "active" ? "bg-green-500" : 
                project.status === "completed" ? "bg-blue-500" : "bg-gray-500"
              }`}>
                {project.status}
              </span>
            </div>
            <p className="text-gray-400 mt-3 italic">{project.description}</p>
          </motion.div>

          {/* Task Management */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">My Tasks</h3>
                <p className="text-gray-400 text-sm">
                  {tasks.length} total tasks • {tasks.filter(t => t.status === "Done").length} completed
                </p>
              </div>

              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>

            {/* Tasks List */}
            <div className="space-y-4">
              {filteredTasks.length > 0 ? (
                <AnimatePresence>
                  {filteredTasks.map((task, index) => (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <TaskCard
                        task={task}
                        onClick={handleTaskClick}
                        showComments={true}
                        showAttachments={true}
                        draggable={false}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-4xl mb-4">📝</div>
                  <p>No tasks found matching your criteria.</p>
                </div>
              )}
            </div>

            {/* Show More/Less Button */}
            {tasks.length > 3 && (
              <div className="text-center mt-6">
                <button
                  onClick={() => setShowAllTasks(!showAllTasks)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  {showAllTasks ? "Show Less" : `Show More (${tasks.length - 3})`}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </SidebarLayoutEmployee>
  );
};

export default TeamMemberDashboard;
