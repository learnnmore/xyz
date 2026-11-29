import React from "react";

const TaskCard = ({
  task,
  sprints,
  setSelectedTaskForAssignment,
  setShowTaskAssignmentModal,
  navigate,
  project,
}) => {
  return (
    <div
      onClick={() =>
        navigate("/manager-project/task-details", {
          state: { task, project },
        })
      }
      className="bg-gray-700 p-3 rounded mb-3 shadow-sm cursor-pointer hover:bg-gray-600 transition-all duration-200 border border-gray-600 hover:border-gray-500"
    >
      {/* Title & Status */}
      <div className="flex justify-between items-start mb-2">
        <span className="block font-medium text-white text-sm leading-tight">
          {task.title}
        </span>
        <span className="text-xs bg-gray-600 text-white px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
          {task.status}
        </span>
      </div>

      {/* Priority Badge */}
      {task.priority && (
        <div className="mb-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              task.priority === "High"
                ? "bg-red-600 text-white"
                : task.priority === "Medium"
                ? "bg-yellow-600 text-white"
                : "bg-green-600 text-white"
            }`}
          >
            {task.priority}
          </span>
        </div>
      )}

      {/* Sprint Badge */}
      {task.sprintId && (
        <div className="mb-2">
          {(() => {
            const sprint = sprints.find((s) => s._id === task.sprintId);
            return sprint ? (
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  sprint.status === "active"
                    ? "bg-purple-600 text-white"
                    : sprint.status === "completed"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-600 text-white"
                }`}
              >
                🏃 {sprint.name}
              </span>
            ) : null;
          })()}
        </div>
      )}

      {/* Assign to Sprint Button */}
      <div className="mb-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedTaskForAssignment(task);
            setShowTaskAssignmentModal(true);
          }}
          className="text-xs bg-gray-600 hover:bg-gray-500 text-white px-2 py-1 rounded"
        >
          {task.sprintId ? "Change Sprint" : "Assign to Sprint"}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
          style={{
            width: `${task.progress || 0}%`,
          }}
        ></div>
      </div>

      {/* Task Info */}
      <div className="text-xs text-gray-400 space-y-1">
        <div className="flex justify-between">
          <span>🗨️ {task.comments?.length || 0} comments</span>
          <span>
            📎{" "}
            {task.comments?.reduce(
              (acc, c) => acc + (c.attachments?.length || 0),
              0
            )}{" "}
            attachments
          </span>
        </div>
        {task.dueDate && (
          <div className="flex justify-between">
            <span>
              📅 Due: {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>
        )}
        {task.subtasks?.length > 0 && (
          <div className="flex justify-between">
            <span>
              ✅{" "}
              {task.subtasks.filter((st) => st.done).length}/{task.subtasks.length}{" "}
              subtasks
            </span>
          </div>
        )}
      </div>

      {/* Drag Handle Indicator */}
      <div className="flex justify-center mt-2">
        <div className="w-8 h-1 bg-gray-500 rounded-full opacity-50"></div>
      </div>
    </div>
  );
};

export default TaskCard; 