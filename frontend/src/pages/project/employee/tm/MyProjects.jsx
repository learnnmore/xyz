import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";
import { motion, AnimatePresence } from "framer-motion";

const MyProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedProjects, setExpandedProjects] = useState({});

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await axiosInstanceEmployee.get(
          "project/my-projects",
          {
            withCredentials: true,
          }
        );
        setProjects(data.projects);
      } catch (err) {
        console.error(
          "Error fetching projects:",
          err.response?.data?.message || err.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const toggleExpand = (id) => {
    setExpandedProjects((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (loading) return <div className="text-white p-6 text-lg">Loading...</div>;

  return (
    <div className="px-4 sm:px-6 lg:px-12 py-10 bg-transparent text-white">
      {projects?.length === 0 ? (
        <p className="text-center text-gray-300">
          No projects assigned to you.
        </p>
      ) : (
        <div className="grid gap-10 grid-cols-1">
          {projects.map((project) => {
            const isExpanded = expandedProjects[project._id];

            return (
              <motion.div
                key={project._id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-gradient-to-br from-gray-950 to-gray-900 border border-gray-700 p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all backdrop-blur-md"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-4">
                  <h3 className="text-2xl font-bold text-gray-100">
                    {project.name}
                    <span className="ml-2 text-sm text-gray-400 font-normal">
                      ({project.teamMembers.length} members)
                    </span>
                  </h3>
                  <button
                    onClick={() => toggleExpand(project._id)}
                    className={`text-sm px-4 py-1 rounded-full transition font-medium ${
                      isExpanded
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {isExpanded ? "Hide Details" : "Show Details"}
                  </button>
                </div>

                <p className="text-sm text-gray-300 mb-2">
                  <span className="font-semibold text-white">Manager:</span>{" "}
                  {project.manager?.name || "N/A"}
                </p>

                <p className="text-gray-400 italic mb-4">
                  {project.description || "No description provided."}
                </p>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      key="expand"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="font-semibold text-white mb-2">
                        Team Members:
                      </p>
                      <ul className="list-disc pl-6 text-sm text-gray-300 space-y-1 mb-4">
                        {project.teamMembers.length > 0 ? (
                          project.teamMembers.map((member) => (
                            <li key={member._id}>
                              {member.jobInfo?.name || "Unnamed Member"}
                            </li>
                          ))
                        ) : (
                          <li>No team members assigned.</li>
                        )}
                      </ul>

                      <div className="text-sm text-gray-300 space-y-1 mb-4">
                        <p>
                          <span className="text-white font-semibold">
                            Team Leader:
                          </span>{" "}
                          {project.teamLeader?.jobInfo?.name || "N/A"}
                        </p>
                        <p>
                          <span className="text-white font-semibold">
                            Company:
                          </span>{" "}
                          {project.company?.name || "N/A"}
                        </p>
                        <p>
                          <span className="text-white font-semibold">
                            Start Date:
                          </span>{" "}
                          {new Date(project.startDate).toLocaleDateString()}
                        </p>
                        <p>
                          <span className="text-white font-semibold">
                            End Date:
                          </span>{" "}
                          {new Date(project.endDate).toLocaleDateString()}
                        </p>
                        <p>
                          <span className="text-white font-semibold">
                            Status:
                          </span>{" "}
                          {project.status}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-4">
                  <Link
                    to={`/employee-project/member-dashboard/${project._id}`}
                    className="inline-block text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 px-5 py-2 rounded-full transition-all"
                  >
                    View Full Project
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyProjects;
