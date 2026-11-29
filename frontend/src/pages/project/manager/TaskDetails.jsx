import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import {
  Calendar,
  User,
  Flag,
  MessageSquare,
  Paperclip,
  CheckCircle,
  Clock,
  ArrowLeft,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";

const TaskDetails = () => {
  const { state } = useLocation();
  const { task: initialTask, project } = state || {};
  const navigate = useNavigate();

  const [task, setTask] = useState(initialTask);
  const [loading, setLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    title: initialTask?.title || "",
    description: initialTask?.description || "",
    priority: initialTask?.priority || "Medium",
    status: initialTask?.status || "To Do",
    dueDate: initialTask?.dueDate ? new Date(initialTask.dueDate).toISOString().split('T')[0] : "",
  });

  // Check if current user can edit/delete this task
  const canEditTask = task?.createdBy === localStorage.getItem('userId') || 
                     task?.uploadedBy === localStorage.getItem('userId') ||
                     task?.assignedTo?.some(assignee => assignee._id === localStorage.getItem('userId'));

  useEffect(() => {
    if (task?._id) {
      fetchTaskDetails();
    }
  }, [task?._id]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const response = await axiosInstanceManager.get(
        `/project/work/${task._id}`,
        { withCredentials: true }
      );
      
      const updatedTask = response.data.work;
      setTask(updatedTask);
      setComments(updatedTask.comments || []);
      
      // Update edit form with fresh data
      setEditForm({
        title: updatedTask.title || "",
        description: updatedTask.description || "",
        priority: updatedTask.priority || "Medium",
        status: updatedTask.status || "To Do",
        dueDate: updatedTask.dueDate ? new Date(updatedTask.dueDate).toISOString().split('T')[0] : "",
      });
    } catch (error) {
      console.error("Error fetching task details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!task) {
    return (
      <SidebarLayout>
        <div className="p-6 text-white">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Task Not Found</h1>
            <p className="text-gray-400 mb-4">The task you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate(-1)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            >
              Go Back
            </button>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "bg-red-600 text-white";
      case "Medium":
        return "bg-yellow-600 text-white";
      case "Low":
        return "bg-green-600 text-white";
      default:
        return "bg-gray-600 text-white";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Done":
        return "bg-green-600 text-white";
      case "In Progress":
        return "bg-blue-600 text-white";
      case "To Do":
        return "bg-yellow-600 text-white";
      default:
        return "bg-gray-600 text-white";
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setCommentLoading(true);
      const response = await axiosInstanceManager.post(
        `/project/${task._id}/comment`,
        { text: newComment },
        { withCredentials: true }
      );

      setComments(prev => [...prev, response.data.comment]);
      setNewComment("");
    } catch (error) {
      console.error("Error submitting comment:", error);
      alert("Failed to submit comment");
    } finally {
      setCommentLoading(false);
    }
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    try {
      setUpdateLoading(true);
      const response = await axiosInstanceManager.put(
        `/project/${project._id}/task/${task._id}`,
        editForm,
        { withCredentials: true }
      );
      
      setTask(response.data.task);
      setComments(response.data.task.comments || []);
      setShowEditModal(false);
    } catch (error) {
      console.error("Error updating task:", error);
      alert("Failed to update task");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      setDeleteLoading(true);
      await axiosInstanceManager.delete(`/project/delete-task/${task._id}`);
      navigate(-1);
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Failed to delete task");
    } finally {
      setDeleteLoading(false);
    }
  };

  const getCommentAuthor = (comment) => {
    if (comment.byManager) {
      return {
        name: comment.byManager.name,
        role: "Manager",
        avatar: comment.byManager.managerProfile?.url
      };
    } else if (comment.byOnboarding) {
      return {
        name: comment.byOnboarding.jobInfo?.name || comment.byOnboarding.name,
        role: "Employee",
        avatar: comment.byOnboarding.profileImage?.url
      };
    }
    return {
      name: "Unknown User",
      role: "Unknown",
      avatar: null
    };
  };

  if (loading) {
    return (
      <SidebarLayout>
        <div className="p-6 text-white max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-3">
              <Loader2 className="animate-spin" size={24} />
              <span>Loading task details...</span>
            </div>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout>
      <div className="p-6 text-white max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-3xl font-bold">{task.title}</h1>
              <p className="text-gray-400">Project: {project?.name}</p>
            </div>
          </div>
          {canEditTask && (
            <div className="flex gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                disabled={updateLoading}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-4 py-2 rounded transition-colors"
              >
                {updateLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Edit size={16} />
                )}
                Edit
              </button>
              <button
                onClick={handleDeleteTask}
                disabled={deleteLoading}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-4 py-2 rounded transition-colors"
              >
                {deleteLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Task Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Flag size={16} />
              <span className="text-sm text-gray-400">Priority</span>
            </div>
            <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
          </div>

          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle size={16} />
              <span className="text-sm text-gray-400">Status</span>
            </div>
            <span className={`px-2 py-1 rounded text-xs ${getStatusColor(task.status)}`}>
              {task.status}
            </span>
          </div>

          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} />
              <span className="text-sm text-gray-400">Due Date</span>
            </div>
            <span className="text-sm">
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
            </span>
          </div>

          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} />
              <span className="text-sm text-gray-400">Progress</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mb-1">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${task.progress || 0}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-400">{task.progress || 0}%</span>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <div className="bg-gray-800 p-6 rounded-lg mb-6">
            <h2 className="text-xl font-semibold mb-4">Description</h2>
            <p className="text-gray-300 leading-relaxed">{task.description}</p>
          </div>
        )}

        {/* Assigned To */}
        <div className="bg-gray-800 p-6 rounded-lg mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <User size={20} />
            Assigned To
          </h2>
          <div className="flex flex-wrap gap-3">
            {task.assignedTo?.map((assignee, index) => (
              <div key={index} className="flex items-center gap-2 bg-gray-700 px-3 py-2 rounded">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-sm font-medium">
                  {assignee.name?.[0] || assignee.email?.[0] || "?"}
                </div>
                <span className="text-sm">{assignee.name || assignee.email}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Labels */}
        {task.labels && task.labels.length > 0 && (
          <div className="bg-gray-800 p-6 rounded-lg mb-6">
            <h2 className="text-xl font-semibold mb-4">Labels</h2>
            <div className="flex flex-wrap gap-2">
              {task.labels.map((label, index) => (
                <span
                  key={index}
                  className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Subtasks */}
        {task.subtasks && task.subtasks.length > 0 && (
          <div className="bg-gray-800 p-6 rounded-lg mb-6">
            <h2 className="text-xl font-semibold mb-4">Subtasks</h2>
            <div className="space-y-2">
              {task.subtasks.map((subtask, index) => (
                <div key={index} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={subtask.done}
                    readOnly
                    className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                  />
                  <span className={subtask.done ? "line-through text-gray-500" : "text-gray-300"}>
                    {subtask.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="bg-gray-800 p-6 rounded-lg mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <MessageSquare size={20} />
            Comments ({comments.length})
          </h2>

          {/* Add Comment Form */}
          <form onSubmit={handleSubmitComment} className="mb-6">
            <div className="flex gap-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                disabled={commentLoading}
                className="flex-1 bg-gray-700 text-white p-3 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none resize-none disabled:opacity-50"
                rows={3}
              />
              <button
                type="submit"
                disabled={commentLoading || !newComment.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded self-end flex items-center gap-2 transition-colors"
              >
                {commentLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Posting...
                  </>
                ) : (
                  "Post"
                )}
              </button>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-gray-400 text-center py-4">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((comment, index) => {
                const author = getCommentAuthor(comment);
                return (
                  <div key={index} className="border-b border-gray-700 pb-4 last:border-b-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs">
                        {author.name[0]}
                      </div>
                      <span className="text-sm font-medium">{author.name}</span>
                      <span className="text-xs text-gray-500">({author.role})</span>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-300 ml-8">{comment.text}</p>
                    {comment.attachments && comment.attachments.length > 0 && (
                      <div className="ml-8 mt-2">
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Paperclip size={14} />
                          {comment.attachments.length} attachment(s)
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Edit Task Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-6 rounded-lg w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Edit Task</h2>
              <form onSubmit={handleUpdateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Priority</label>
                    <select
                      value={editForm.priority}
                      onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                      className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editForm.dueDate}
                    onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                    className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-2 rounded flex items-center justify-center gap-2 transition-colors"
                  >
                    {updateLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Updating...
                      </>
                    ) : (
                      "Update Task"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    disabled={updateLoading}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-500 text-white py-2 rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default TaskDetails; 