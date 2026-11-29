import React from "react";
import { motion } from "framer-motion";
import { Draggable } from "@hello-pangea/dnd";
import { Calendar, User, MessageSquare, FileText } from "lucide-react";

const TaskCard = ({
  task,
  onClick,
  showComments = true,
  showAttachments = true,
  className = "",
  index = 0,
  draggable = false,
}) => {
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "text-red-400";
      case "medium":
        return "text-yellow-400";
      case "low":
        return "text-green-400";
      default:
        return "text-gray-400";
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "to do":
        return "bg-gray-500";
      case "in progress":
        return "bg-blue-500";
      case "done":
        return "bg-green-500";
      case "completed":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const renderAssignedUsers = () => {
    // console.log("Task assignedTo data:", task.assignedTo);

    if (!task.assignedTo || task.assignedTo.length === 0) {
      return (
        <div className="flex items-center gap-2 text-gray-400">
          <User size={14} />
          <span>Unassigned</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          {task.assignedTo.slice(0, 3).map((user, idx) => {
            // console.log("User data:", user);
            return (
              <div key={idx} className="relative">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.name || user.jobInfo?.name || "User"}
                    className="w-6 h-6 rounded-full border-2 border-gray-800 object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                ) : null}
                <div
                  className={`w-6 h-6 rounded-full border-2 border-gray-800 flex items-center justify-center text-xs font-medium text-white ${
                    user.profileImage ? "hidden" : "flex"
                  }`}
                  style={{
                    backgroundColor: `hsl(${(idx * 137.5) % 360}, 70%, 50%)`,
                  }}
                >
                  {(user.name || user.jobInfo?.name || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>
              </div>
            );
          })}
          {task.assignedTo.length > 3 && (
            <div className="w-6 h-6 rounded-full border-2 border-gray-800 bg-gray-600 flex items-center justify-center text-xs text-white">
              +{task.assignedTo.length - 3}
            </div>
          )}
        </div>
        <span className="text-gray-400 text-sm">
          {task.assignedTo.length === 1
            ? task.assignedTo[0].name || task.assignedTo[0].jobInfo?.name
            : `${task.assignedTo.length} assigned`}
        </span>
      </div>
    );
  };

  const cardContent = (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${className}`}
      onClick={() => onClick?.(task)}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-white line-clamp-2">
          {task.title || task.name}
        </h3>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(
            task.status
          )}`}
        >
          {task.status}
        </span>
      </div>

      <p className="text-gray-300 text-sm mb-3 line-clamp-2">
        {task.description || "No description provided"}
      </p>

      <div className="space-y-2 text-sm">
        {task.priority && (
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${getPriorityColor(
                task.priority
              ).replace("text-", "bg-")}`}
            ></span>
            <span className={getPriorityColor(task.priority)}>
              Priority: {task.priority}
            </span>
          </div>
        )}

        {task.dueDate && (
          <div className="flex items-center gap-2 text-gray-400">
            <Calendar size={14} />
            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
          </div>
        )}

        {renderAssignedUsers()}

        {showComments && task.comments && (
          <div className="flex items-center gap-2 text-gray-400">
            <MessageSquare size={14} />
            <span>{task.comments.length} comments</span>
          </div>
        )}

        {showAttachments && task.documents && task.documents.length > 0 && (
          <div className="flex items-center gap-2 text-gray-400">
            <FileText size={14} />
            <span>{task.documents.length} attachments</span>
          </div>
        )}
      </div>

      {task.progress !== undefined && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Progress</span>
            <span>{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${task.progress}%` }}
            ></div>
          </div>
        </div>
      )}
    </motion.div>
  );

  if (draggable) {
    return (
      <Draggable draggableId={task._id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={snapshot.isDragging ? "rotate-2 shadow-2xl" : ""}
          >
            {cardContent}
          </div>
        )}
      </Draggable>
    );
  }

  return cardContent;
};

export default TaskCard;
