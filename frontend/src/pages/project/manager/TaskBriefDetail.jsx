// src/pages/manager/TaskDetails.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  Tag,
  FileText,
  MessageSquare,
} from "lucide-react";

const TaskBriefDetail = () => {
  const { state } = useLocation();
  const task = state?.task;
  const navigate = useNavigate();

  if (!task) {
    return <div className="text-white p-6">No task data found.</div>;
  }

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case "in progress":
        return <ClockIcon className="w-5 h-5 text-blue-400" />;
      case "pending":
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default:
        return <XCircle className="w-5 h-5 text-red-400" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "text-red-400 bg-red-400/10 border-red-400/20";
      case "medium":
        return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
      case "low":
        return "text-green-400 bg-green-400/10 border-green-400/20";
      default:
        return "text-gray-400 bg-gray-400/10 border-gray-400/20";
    }
  };

  return (
    <SidebarLayout>
      <div className="min-h-screen bg-gray-950 text-white p-6">
        {/* Header */}
        <div className="mb-8">
          <button
            className="mb-4 flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors duration-200"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tasks
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{task.title}</h1>
              <p className="text-gray-400 text-lg">{task.projectName}</p>
            </div>
            <div className="flex items-center gap-3">
              {getStatusIcon(task.status)}
              <span className="text-lg font-medium">{task.status}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Details Card */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                Task Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Due Date</p>
                      <p className="font-medium">{task.dueDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Created</p>
                      <p className="font-medium">{task.createdAt || "N/A"}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Tag className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Priority</p>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Assigned To</p>
                      <p className="font-medium">
                        {task.assignedTo.length} people
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4">Description</h2>
              <p className="text-gray-300 leading-relaxed">
                {task.description || "No description provided for this task."}
              </p>
            </div>

            {/* Comments Section */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-400" />
                Comments
              </h2>
              <div className="text-gray-400 text-center py-8">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                <p>No comments yet</p>
                <p className="text-sm">Be the first to add a comment</p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Assignees Card */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" />
                Team Members
              </h2>
              <div className="space-y-4">
                {task.assignedTo.map((assignee) => (
                  <div
                    key={assignee._id}
                    className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg"
                  >
                    <img
                      src={assignee.profileImage || "/photo4.png"}
                      alt={assignee.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-gray-700"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {assignee.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {assignee.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200">
                  Edit Task
                </button>
                <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200">
                  Mark Complete
                </button>
                <button className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors duration-200">
                  Add Comment
                </button>
              </div>
            </div>

            {/* Task Stats */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4">Task Stats</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Progress</span>
                  <span className="font-medium">75%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: "75%" }}
                  ></div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Time Spent</span>
                  <span className="font-medium">12h 30m</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Subtasks</span>
                  <span className="font-medium">3/5 completed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
};

export default TaskBriefDetail;
