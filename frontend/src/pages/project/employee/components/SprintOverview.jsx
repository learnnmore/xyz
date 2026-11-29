import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Users,
  Target,
  Play,
  Pause,
  CheckCircle,
} from "lucide-react";
import axiosInstanceEmployee from "@ui/reusable/axiosInstanceEmployee";

const SprintOverview = ({ projectId, currentSprint, setCurrentSprint }) => {
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSprint, setNewSprint] = useState({
    name: "",
    startDate: "",
    endDate: "",
    goal: "",
  });

  useEffect(() => {
    fetchSprints();
  }, [projectId]);

  const fetchSprints = async () => {
    try {
      setLoading(true);
      const response = await axiosInstanceEmployee.get(
        `/sprint/project/${projectId}`
      );
      setSprints(response.data.sprints);

      // Set current sprint to active sprint if none selected
      if (!currentSprint && response.data.sprints.length > 0) {
        const activeSprint = response.data.sprints.find(
          (s) => s.status === "active"
        );
        if (activeSprint) {
          setCurrentSprint(activeSprint);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to fetch sprints");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSprint = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosInstanceEmployee.post(`/sprint/create`, {
        ...newSprint,
        projectId,
      });
      setSprints((prev) => [...prev, response.data.sprint]);
      setShowCreateModal(false);
      setNewSprint({ name: "", startDate: "", endDate: "", goal: "" });
    } catch (err) {
      setError(err.message || "Failed to create sprint");
    }
  };

  const handleSprintAction = async (sprintId, action) => {
    try {
      await axiosInstanceEmployee.put(`/sprint/${sprintId}/${action}`);
      fetchSprints(); // Refresh sprints
    } catch (err) {
      setError(err.message || `Failed to ${action} sprint`);
    }
  };

  const getSprintStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "completed":
        return "bg-blue-500";
      case "pending":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getSprintStatusIcon = (status) => {
    switch (status) {
      case "active":
        return <Play size={16} />;
      case "completed":
        return <CheckCircle size={16} />;
      case "pending":
        return <Pause size={16} />;
      default:
        return <Pause size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <Target size={20} />
          Sprint Management
        </h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          + New Sprint
        </button>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* Current Sprint Display */}
      {currentSprint && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 p-4 rounded-xl mb-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Current Sprint: {currentSprint.name}
              </h3>
              <p className="text-gray-300 text-sm mb-2">{currentSprint.goal}</p>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(
                    currentSprint.startDate
                  ).toLocaleDateString()} -{" "}
                  {new Date(currentSprint.endDate).toLocaleDateString()}
                </span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getSprintStatusColor(
                    currentSprint.status
                  )}`}
                >
                  {currentSprint.status}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              {currentSprint.status === "active" && (
                <button
                  onClick={() =>
                    handleSprintAction(currentSprint._id, "complete")
                  }
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                >
                  Complete Sprint
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Sprint List */}
      <div className="space-y-3">
        {sprints.map((sprint) => (
          <motion.div
            key={sprint._id}
            layout
            className={`p-4 rounded-lg border cursor-pointer transition-all ${
              currentSprint?._id === sprint._id
                ? "bg-blue-600/20 border-blue-500/50"
                : "bg-gray-700/50 border-gray-600/50 hover:bg-gray-700/70"
            }`}
            onClick={() => setCurrentSprint(sprint)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getSprintStatusIcon(sprint.status)}
                <div>
                  <h4 className="font-medium text-white">{sprint.name}</h4>
                  <p className="text-sm text-gray-400">{sprint.goal}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getSprintStatusColor(
                    sprint.status
                  )}`}
                >
                  {sprint.status}
                </span>
                {sprint.status === "pending" && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSprintAction(sprint._id, "start");
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs"
                  >
                    Start
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create Sprint Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white mb-4">
                Create New Sprint
              </h3>
              <form onSubmit={handleCreateSprint} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Sprint Name
                  </label>
                  <input
                    type="text"
                    value={newSprint.name}
                    onChange={(e) =>
                      setNewSprint((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Goal
                  </label>
                  <textarea
                    value={newSprint.goal}
                    onChange={(e) =>
                      setNewSprint((prev) => ({
                        ...prev,
                        goal: e.target.value,
                      }))
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                    rows="3"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={newSprint.startDate}
                      onChange={(e) =>
                        setNewSprint((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={newSprint.endDate}
                      onChange={(e) =>
                        setNewSprint((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors"
                  >
                    Create Sprint
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SprintOverview;
