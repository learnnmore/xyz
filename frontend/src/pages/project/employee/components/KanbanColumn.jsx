import React from "react";
import { Droppable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import TaskCard from "./TaskCard";

const KanbanColumn = ({ 
  status, 
  tasks, 
  onTaskClick, 
  isExpanded = true,
  onToggleExpand,
  className = "" 
}) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "to do": return "bg-gray-500";
      case "in progress": return "bg-blue-500";
      case "done": return "bg-green-500";
      case "completed": return "bg-green-500";
      case "pending": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "to do": return "📋";
      case "in progress": return "⚡";
      case "done": return "✅";
      case "completed": return "✅";
      case "pending": return "⏳";
      default: return "📋";
    }
  };

  return (
    <div className={`bg-gray-800 rounded-lg p-4 min-h-[100px] transition-all duration-300 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">{getStatusIcon(status)}</span>
          <h3 className="text-lg font-semibold text-white">{status}</h3>
          <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(status)}`}>
            {tasks.length}
          </span>
        </div>
        {onToggleExpand && (
          <button
            onClick={() => onToggleExpand(status)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {isExpanded ? "−" : "+"}
          </button>
        )}
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-[200px] transition-all duration-300 ${
              snapshot.isDraggingOver ? "bg-gray-700/50 rounded-lg" : ""
            }`}
          >
            <motion.div
              initial={false}
              animate={{ height: isExpanded ? "auto" : 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-3">
                {tasks.map((task, index) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onClick={() => onTaskClick?.(task)}
                    index={index}
                    draggable={true}
                  />
                ))}
              </div>
            </motion.div>
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default KanbanColumn; 