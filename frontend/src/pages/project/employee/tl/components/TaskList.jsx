import React from "react";
import { Calendar, User, Edit, Eye } from "lucide-react";

const TaskList = ({ tasks, onEditTask, onTaskClick }) => {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">No tasks found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task._id}
          className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:bg-gray-750 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 
                  className="text-white font-medium cursor-pointer hover:text-blue-400 transition-colors"
                  onClick={() => onTaskClick(task)}
                >
                  {task.title}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  task.priority === 'High' ? 'bg-red-500 text-red-900' :
                  task.priority === 'Medium' ? 'bg-yellow-500 text-yellow-900' :
                  task.priority === 'Low' ? 'bg-green-500 text-green-900' :
                  'bg-purple-500 text-purple-900'
                }`}>
                  {task.priority}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  task.status === 'To Do' ? 'bg-gray-500 text-gray-900' :
                  task.status === 'In Progress' ? 'bg-blue-500 text-blue-900' :
                  'bg-green-500 text-green-900'
                }`}>
                  {task.status}
                </span>
              </div>
              
              {task.description && (
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  {task.description}
                </p>
              )}
              
              <div className="flex items-center gap-4 text-xs text-gray-500">
                {task.dueDate && (
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                )}
                
                {task.assignedTo && task.assignedTo.length > 0 && (
                  <div className="flex items-center gap-1">
                    <User size={12} />
                    <span>
                      Assigned: {task.assignedTo.map(a => a?.jobInfo?.name || a?.name).join(', ')}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => onTaskClick(task)}
                className="p-2 text-gray-400 hover:text-blue-400 transition-colors"
                title="View Task"
              >
                <Eye size={16} />
              </button>
              <button
                onClick={() => onEditTask(task)}
                className="p-2 text-gray-400 hover:text-yellow-400 transition-colors"
                title="Edit Task"
              >
                <Edit size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskList; 