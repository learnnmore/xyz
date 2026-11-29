import React from "react";

const SprintOverview = ({
  sprints,
  assignedTasks,
  getSprintProgress,
  getCurrentSprint,
  handleDeleteSprint,
  setShowSprintModal,
  loading,
}) => {
  return (
    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 mb-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold text-white">🏃 Sprint Overview</h3>
        <button
          onClick={() => setShowSprintModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
        >
          + New Sprint
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sprints && sprints.length > 0 ? (
          sprints.map((sprint) => (
            <div
              key={sprint._id}
              className="bg-gray-800 p-3 rounded border border-gray-600"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium text-white">{sprint.name}</h4>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    sprint.status === "active"
                      ? "bg-green-600 text-white"
                      : sprint.status === "completed"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-600 text-white"
                  }`}
                >
                  {sprint.status}
                </span>
              </div>

              <div className="text-xs text-gray-400 mb-2">
                <div>
                  {new Date(sprint.startDate).toLocaleDateString()} -{" "}
                  {new Date(sprint.endDate).toLocaleDateString()}
                </div>
              </div>

              <div className="mb-2">
                <div className="flex justify-between text-xs text-gray-300 mb-1">
                  <span>Progress</span>
                  <span>{getSprintProgress(sprint._id)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getSprintProgress(sprint._id)}%` }}
                  ></div>
                </div>
              </div>

              <div className="text-xs text-gray-400">
                {
                  assignedTasks.filter(
                    (task) => task.sprintId === sprint._id
                  ).length
                }{" "}
                tasks assigned
              </div>

              {/* Delete Sprint Button */}
              <div className="mt-2">
                <button
                  onClick={() => handleDeleteSprint(sprint._id)}
                  disabled={loading}
                  className="w-full text-xs bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white px-2 py-1 rounded transition-colors"
                >
                  {loading ? "Deleting..." : "🗑️ Delete Sprint"}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">🏃</div>
            <p className="text-sm">No sprints found</p>
            <p className="text-xs text-gray-600 mt-1">
              Create your first sprint to get started
            </p>
          </div>
        )}
      </div>

      {getCurrentSprint() && (
        <div className="mt-3 p-3 bg-green-900/20 border border-green-600/30 rounded">
          <div className="flex items-center gap-2">
            <span className="text-green-400">⚡</span>
            <span className="text-green-300 font-medium">
              Current Sprint: {getCurrentSprint().name}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SprintOverview; 