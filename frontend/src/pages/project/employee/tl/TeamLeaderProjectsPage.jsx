import React, { useEffect, useState } from "react";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const TeamLeaderProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProjects, setExpandedProjects] = useState({});

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axiosInstanceEmployee.get("project/leader", {
          withCredentials: true,
        });
        setProjects(response.data.projects);
      } catch (err) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const toggleExpand = (projectId) => {
    setExpandedProjects((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-purple-200 text-lg font-medium">
            Loading projects...
          </p>
        </div>
      </div>
    );
  }

  if (error || projects?.length === 0) return <></>;

  return (
    <div className="min-h-screen bg-box-dark">
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-300 bg-clip-text ">
              My Projects
            </h1>
            <p className="text-slate-300 mt-2">
              Manage and oversee your team projects
            </p>
          </div>

          <div className="space-y-6">
            {projects.map((project, index) => {
              const isExpanded = expandedProjects[project._id];

              return (
                <motion.div
                  key={project._id}
                  layout
                  className="relative group"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  {/* Glow effect */}
                  <div className="absolute inset-0 bg-box-dark rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  <div className="relative bg-gradient-to-br from-slate-800/80 via-slate-700/60 to-slate-800/80 border border-slate-600/50 p-8 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-gray-500/50 hover:shadow-gray-500/20 hover:scale-[1.005]">
                    <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-6 gap-4">
                      <div className="flex-1">
                        <h2 className="text-3xl font-bold text-white mb-2 group-hover:text-gray-500 transition-colors">
                          {project.name}
                        </h2>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-500/20 text-gray-300 border border-gray-500/30">
                            <span className="w-2 h-2 bg-gray-400 rounded-full mr-2 animate-pulse"></span>
                            {project.teamMembers?.length || 0} members
                          </span>
                          <span className="text-slate-400">
                            Managed by {project.manager?.name || "N/A"}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleExpand(project._id)}
                        className={`px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                          isExpanded
                            ? "bg-gray-800 hover:to-red-700 text-white shadow-lg shadow-slate-500/25"
                            : "bg-gray-800 hover:bg-gray-600 text-white shadow-lg shadow-slate-500/25"
                        }`}
                      >
                        {isExpanded ? "Hide Details" : "View Details"}
                      </button>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <Link to={`/employee-project/dashboard/${project._id}`}>
                          <motion.div
                            key="expand"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-slate-600/50 pt-6">
                              <p className="text-slate-300 text-lg leading-relaxed mb-6 italic">
                                {project.description ||
                                  "No description provided."}
                              </p>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/30">
                                  <h3 className="text-purple-300 font-semibold mb-2 flex items-center">
                                    <span className="w-3 h-3 bg-purple-400 rounded-full mr-2"></span>
                                    Project Status
                                  </h3>
                                  <p className="text-white font-medium">
                                    {project.status}
                                  </p>
                                </div>

                                <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/30">
                                  <h3 className="text-purple-300 font-semibold mb-2 flex items-center">
                                    <span className="w-3 h-3 bg-purple-400 rounded-full mr-2"></span>
                                    Deadline
                                  </h3>
                                  <p className="text-white font-medium">
                                    {project.endDate
                                      ? new Date(
                                          project.endDate
                                        ).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "long",
                                          day: "numeric",
                                        })
                                      : "Not set"}
                                  </p>
                                </div>
                              </div>

                              <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/30">
                                <h3 className="text-purple-300 font-semibold mb-4 flex items-center">
                                  <span className="w-3 h-3 bg-purple-400 rounded-full mr-2"></span>
                                  Team Members (
                                  {project.teamMembers?.length || 0})
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {project.teamMembers?.map((member) => (
                                    <div
                                      key={member._id}
                                      className="flex items-center p-3 bg-slate-600/30 rounded-lg border border-slate-500/30 hover:bg-slate-600/50 transition-colors"
                                    >
                                      <img
                                        src={
                                          member?.profileImage?.url ||
                                          "/photo4.png"
                                        }
                                        className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3"
                                      />

                                      <span className="text-slate-200 font-medium">
                                        {member.jobInfo?.name ||
                                          "Unnamed Member"}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </Link>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamLeaderProjectsPage;
