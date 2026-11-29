import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Calendar, User, Building, Clock } from "lucide-react";

const ProjectCard = ({
  project,
  isExpanded = false,
  onToggleExpand,
  onViewDetails,
  showTeamMembers = true,
  className = "",
}) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-500";
      case "completed":
        return "bg-blue-500";
      case "on hold":
        return "bg-yellow-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <motion.div
      layout
      className={`relative group ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Glow effect */}
      <div className="absolute inset-0 bg-sidebar-dark rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      <div className="relative bg-box-dark border border-slate-600/50 p-6 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-gray-500/50 ">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-4 gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
              {project.name}
            </h2>
            <div className="flex items-center gap-4 text-sm flex-wrap">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-500/20 text-gray-300 border border-gray-500/30">
                <Users size={14} className="mr-2" />
                {project.teamMembers?.length || 0} members
              </span>
              <span className="text-slate-400 flex items-center">
                <User size={14} className="mr-1" />
                {project.manager?.name || "N/A"}
              </span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(
                  project.status
                )}`}
              >
                {project.status}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {onToggleExpand && (
              <button
                onClick={() => onToggleExpand(project._id)}
                className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                  isExpanded
                    ? "bg-red-600 hover:bg-red-700 text-white shadow-lg"
                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
                }`}
              >
                {isExpanded ? "Hide Details" : "View Details"}
              </button>
            )}

            {onViewDetails && (
              <button
                onClick={() => onViewDetails(project)}
                className="px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 bg-green-600 hover:bg-green-700 text-white shadow-lg"
              >
                View Project
              </button>
            )}
          </div>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed mb-4 italic">
          {project.description || "No description provided."}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-slate-700/50 p-3 rounded-xl border border-slate-600/30">
            <h3 className="text-blue-300 font-semibold mb-2 flex items-center text-sm">
              <Calendar size={16} className="mr-2" />
              Project Timeline
            </h3>
            <div className="text-white text-sm space-y-1">
              <p>
                Start:{" "}
                {project.startDate
                  ? new Date(project.startDate).toLocaleDateString()
                  : "Not set"}
              </p>
              <p>
                End:{" "}
                {project.endDate
                  ? new Date(project.endDate).toLocaleDateString()
                  : "Not set"}
              </p>
            </div>
          </div>

          <div className="bg-slate-700/50 p-3 rounded-xl border border-slate-600/30">
            <h3 className="text-blue-300 font-semibold mb-2 flex items-center text-sm">
              <Building size={16} className="mr-2" />
              Company
            </h3>
            <p className="text-white text-sm">
              {project.company?.name || "N/A"}
            </p>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && showTeamMembers && (
            <motion.div
              key="expand"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="border-t border-slate-600/50 pt-4">
                <h3 className="text-blue-300 font-semibold mb-3 flex items-center">
                  <Users size={16} className="mr-2" />
                  Team Members ({project.teamMembers?.length || 0})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {project.teamMembers?.map((member) => (
                    <div
                      key={member._id}
                      className="flex items-center p-3 bg-slate-600/30 rounded-lg border border-slate-500/30 hover:bg-slate-600/50 transition-colors"
                    >
                      <img
                        src={member?.profileImage?.url || "/photo4.png"}
                        alt={member.jobInfo?.name}
                        className="w-8 h-8 rounded-full object-cover mr-3"
                      />
                      <div>
                        <span className="text-slate-200 font-medium text-sm">
                          {member.jobInfo?.name || "Unnamed Member"}
                        </span>
                        {member.role && (
                          <p className="text-slate-400 text-xs">
                            {member.role}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ProjectCard;
