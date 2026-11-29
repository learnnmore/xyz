import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import {
  FileText,
  MessageSquare,
  ArrowRight,
  Clock,
  AlertTriangle,
  Calendar,
  Users,
  Tag,
  BarChart3,
  Send,
  AtSign,
  Paperclip,
  X,
} from "lucide-react";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";

const WorkDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const task = state?.task;
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionPosition, setMentionPosition] = useState({ start: 0, end: 0 });
  const [availableMentions, setAvailableMentions] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [taskData, setTaskData] = useState(task);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyFiles, setReplyFiles] = useState([]);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  console.log(task);

  useEffect(() => {
    if (task?.assignedTo) {
      const mentions = task.assignedTo.map((member, index) => ({
        id: member._id,
        name: member.jobInfo?.name || member.name || "Unknown Member",
        type: task.assignedToModel?.[index] || "Onboarding",
        avatar:
          member.profileImage?.url ||
          member.managerProfile?.url ||
          "/photo4.png",
      }));
      setAvailableMentions(mentions);
    }
  }, [task]);

  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("text", commentText);

      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axiosInstance.post(
        `/project/${task._id}/comment`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      // console.log("Comment response:", response.data);

      // Update the task data with the new comment
      setTaskData((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), response.data.comment],
      }));

      setCommentText("");
      setSelectedFiles([]);
    } catch (error) {
      console.error("Error submitting comment:", error);
      console.error("Error details:", error.response?.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplySubmit = async (commentId) => {
    if (!replyText.trim()) return;

    setIsSubmittingReply(true);
    try {
      const formData = new FormData();
      formData.append("text", replyText);

      replyFiles.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axiosInstance.post(
        `/project/${task._id}/comment/${commentId}/reply`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      // Update the task data with the new reply
      setTaskData((prev) => ({
        ...prev,
        comments: prev.comments.map((comment) => {
          if (comment._id === commentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), response.data.reply],
            };
          }
          return comment;
        }),
      }));

      setReplyText("");
      setReplyFiles([]);
      setReplyingTo(null);
    } catch (error) {
      console.error("Error submitting reply:", error);
      console.error("Error details:", error.response?.data);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleTextChange = (e) => {
    const text = e.target.value;
    setCommentText(text);

    // Check for @ symbol to show mention dropdown
    const lastAtSymbol = text.lastIndexOf("@");
    if (lastAtSymbol !== -1) {
      const searchTerm = text.slice(lastAtSymbol + 1);
      setMentionSearch(searchTerm);
      setMentionPosition({
        start: lastAtSymbol,
        end: e.target.selectionStart,
      });
      setShowMentionDropdown(true);
    } else {
      setShowMentionDropdown(false);
    }
  };

  const handleMentionSelect = (mention) => {
    const beforeMention = commentText.slice(0, mentionPosition.start);
    const afterMention = commentText.slice(mentionPosition.end);
    const newText = `${beforeMention}@${mention.name} ${afterMention}`;
    setCommentText(newText);
    setShowMentionDropdown(false);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleReplyFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setReplyFiles((prev) => [...prev, ...files]);
  };

  const removeReplyFile = (index) => {
    setReplyFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const startReply = (commentId) => {
    setReplyingTo(commentId);
    setReplyText("");
    setReplyFiles([]);
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyText("");
    setReplyFiles([]);
  };

  const filteredMentions = availableMentions.filter((mention) =>
    mention.name.toLowerCase().includes(mentionSearch.toLowerCase())
  );

  const handleCommentClick = (comment) => {
    navigate("/manager-project/comment-details", { state: { comment } });
  };

  const handleDocumentClick = (document) => {
    if (document?.fileUrl) {
      window.open(document.fileUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleBackClick = () => {
    navigate(-1);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    const statusColors = {
      "To Do": "text-gray-400",
      "In Progress": "text-blue-400",
      "On Hold": "text-orange-400",
      Done: "text-green-400",
      Completed: "text-green-400",
    };
    return statusColors[status] || "text-gray-400";
  };

  const getPriorityColor = (priority) => {
    const priorityColors = {
      Low: "text-gray-400",
      Medium: "text-yellow-400",
      High: "text-orange-400",
      Critical: "text-red-400",
    };
    return priorityColors[priority] || "text-gray-400";
  };

  if (!taskData) {
    return (
      <div className="text-white bg-gray-900 p-6 rounded-lg mt-4 shadow-lg">
        No task data found.
        <button
          className="block mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <SidebarLayout>
      <div className="p-6 max-w-4xl mx-auto bg-box-dark text-white">
        <h1 className="text-2xl font-bold mb-4">{taskData.title}</h1>

        <div className="mb-4 space-y-1">
          <p>
            Status: <span className="text-gray-300">{taskData.status}</span>
          </p>
          <p>
            Due Date: <span className="text-gray-300">{taskData.dueDate}</span>
          </p>
          <p>
            Assigned To:{" "}
            <span className="text-gray-300">
              {taskData.assignedTo?.map((a) => a?.jobInfo?.name).join(", ") ||
                "Unassigned"}
            </span>
          </p>
        </div>
        {/* 📊 Task Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <Clock className="text-blue-400" size={20} />
              <div>
                <p className="text-gray-400 text-sm">Status</p>
                <p
                  className={`font-semibold ${getStatusColor(taskData.status)}`}
                >
                  {taskData.status}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-800/20 border border-yellow-500/30 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-yellow-400" size={20} />
              <div>
                <p className="text-gray-400 text-sm">Priority</p>
                <p
                  className={`font-semibold ${getPriorityColor(
                    taskData.priority
                  )}`}
                >
                  {taskData.priority}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 border border-purple-500/30 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <Calendar className="text-purple-400" size={20} />
              <div>
                <p className="text-gray-400 text-sm">Due Date</p>
                <p className="text-white font-semibold">
                  {taskData.dueDate
                    ? new Date(taskData.dueDate).toLocaleDateString()
                    : "Not set"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <Users className="text-green-400" size={20} />
              <div>
                <p className="text-gray-400 text-sm">Assignees</p>
                <p className="text-white font-semibold">
                  {taskData.assignedTo?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 👥 Assigned Team Members */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Users size={20} /> Assigned Team Members
          </h2>
          {taskData?.assignedTo?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {taskData.assignedTo.map((assignee, index) => (
                <div
                  key={index}
                  className="bg-gray-800/50 border border-gray-700 p-4 rounded-xl hover:bg-gray-700/50 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        assignee?.profileImage?.url ||
                        assignee?.managerProfile?.url ||
                        "/photo4.png"
                      }
                      className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center/"
                    />

                    <div className="flex-1">
                      <p className="text-white font-medium">
                        {assignee?.jobInfo?.name ||
                          assignee?.name ||
                          "Unknown Member"}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {taskData?.assignedToModel[index] == "Onboarding"
                          ? "Team Member"
                          : "Strategist"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-800/30 rounded-xl border border-gray-700">
              <Users size={48} className="mx-auto mb-4 text-gray-500" />
              <p className="text-gray-400">
                No team members assigned to this task.
              </p>
            </div>
          )}
        </div>

        {/* 🏷️ Task Labels */}
        {taskData.labels?.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <Tag size={20} /> Labels
            </h2>
            <div className="flex flex-wrap gap-2">
              {taskData.labels.map((label, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-blue-300 rounded-full text-sm font-medium"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 📝 Task Description */}
        {taskData.description && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <FileText size={20} /> Description
            </h2>
            <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-xl">
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {taskData.description}
              </p>
            </div>
          </div>
        )}

        {/* 📈 Task Progress */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <BarChart3 size={20} /> Progress Overview
          </h2>
          <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Task Completion</span>
                <span className="text-white font-semibold">
                  {taskData.status === "Done" || taskData.status === "Completed"
                    ? "100%"
                    : taskData.status === "In Progress"
                    ? "50%"
                    : taskData.status === "On Hold"
                    ? "25%"
                    : "0%"}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    taskData.status === "Done" ||
                    taskData.status === "Completed"
                      ? "bg-green-500 w-full"
                      : taskData.status === "In Progress"
                      ? "bg-blue-500 w-1/2"
                      : taskData.status === "On Hold"
                      ? "bg-yellow-500 w-1/4"
                      : "bg-gray-600 w-0"
                  }`}
                ></div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock size={14} />
                <span>
                  Last updated:{" "}
                  {taskData.updatedAt
                    ? new Date(taskData.updatedAt).toLocaleString()
                    : "Unknown"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 📄 Task Documents */}
        {/* <div className="mt-8">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-3">
            <FileText size={18} /> Documents
          </h2>
          {taskData.documents?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {taskData.documents.map((doc, i) => (
                <a
                  key={i}
                  href={doc?.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-800 hover:bg-gray-700 transition p-4 rounded-lg shadow flex items-center justify-between group"
                >
                  <div className="text-gray-100 font-medium">
                    {doc?.fileName || `Document ${i + 1}`}
                  </div>
                  <ArrowRight
                    className="text-gray-400 group-hover:text-white"
                    size={18}
                  />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No documents available.</p>
          )}
        </div> */}

        {/* 💬 Add Comment Section */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <MessageSquare size={20} /> Add Comment
          </h2>
          <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-xl">
            <div className="space-y-4">
              {/* Comment Text Area */}
              <div className="relative">
                <textarea
                  value={commentText}
                  onChange={handleTextChange}
                  placeholder="Type your comment here... Use @ to mention team members"
                  className="w-full bg-gray-700/50 border border-gray-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50 resize-none"
                  rows="4"
                />

                {/* Mention Dropdown */}
                {showMentionDropdown && (
                  <div className="absolute bottom-full left-0 mb-2 bg-gray-800 border border-gray-600 rounded-lg shadow-lg max-h-48 overflow-y-auto z-10 min-w-64">
                    {filteredMentions.length > 0 ? (
                      filteredMentions.map((mention) => (
                        <button
                          key={mention.id}
                          onClick={() => handleMentionSelect(mention)}
                          className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-700 text-left"
                        >
                          <img
                            src={mention.avatar}
                            className="w-8 h-8 rounded-full"
                            alt={mention.name}
                          />
                          <div>
                            <p className="text-white font-medium">
                              {mention.name}
                            </p>
                            <p className="text-gray-400 text-sm">
                              {mention.type}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-gray-400">
                        No members found
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* File Attachments */}
              <div>
                <label className="flex items-center gap-2 text-gray-300 cursor-pointer hover:text-white transition-colors">
                  <Paperclip size={16} />
                  <span>Attach files</span>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>

                {selectedFiles.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 bg-gray-700/50 p-2 rounded-lg"
                      >
                        <FileText size={16} className="text-gray-400" />
                        <span className="text-gray-300 text-sm flex-1">
                          {file.name}
                        </span>
                        <button
                          onClick={() => removeFile(index)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleCommentSubmit}
                  disabled={!commentText.trim() || isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-2 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
                >
                  <Send size={16} />
                  {isSubmitting ? "Posting..." : "Post Comment"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 💬 Task Comments */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-3">
            <MessageSquare size={18} /> Comments (
            {taskData.comments?.length || 0})
          </h2>

          {taskData.comments?.length > 0 ? (
            <div className="space-y-4">
              {taskData.comments?.map((c, i) => (
                <div
                  key={i}
                  className="bg-gray-800 p-4 rounded-xl shadow-lg hover:bg-gray-700 transition"
                >
                  {/* Author and Date */}
                  <div className="flex items-center justify-between mb-2 text-sm text-gray-400">
                    <span>
                      By:{" "}
                      <span className="font-medium text-white">
                        {c.authorName ||
                          c?.byOnboarding?.jobInfo?.name ||
                          c?.byManager?.name ||
                          ""}
                      </span>
                      <span
                        className={`ml-1 ${
                          c.authorType === "Team Member" || c?.byOnboarding
                            ? "text-blue-400"
                            : "text-purple-400"
                        }`}
                      >
                        (
                        {c.authorType ||
                          (c?.byOnboarding ? "Team Member" : "Strategist")}
                        )
                      </span>
                    </span>
                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                  </div>

                  {/* Comment Text */}
                  <p className="text-gray-300 mb-3">{c.text}</p>

                  {/* Attached Documents */}
                  {c?.attachments?.length > 0 && (
                    <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 mt-2">
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
                        <Paperclip size={16} /> Attachments
                      </h4>
                      <ul className="space-y-1 text-sm text-blue-400 underline">
                        {c?.attachments?.map((doc, j) => (
                          <li key={j}>
                            <a
                              href={doc?.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {doc?.fileName || `Document ${j + 1}`}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Reply Button */}
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <button
                      onClick={() => startReply(c._id)}
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                    >
                      Reply
                    </button>
                  </div>

                  {/* Reply Form */}
                  {replyingTo === c._id && (
                    <div className="mt-4 p-4 bg-gray-900 rounded-lg border border-gray-700">
                      <div className="space-y-3">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write your reply..."
                          className="w-full bg-gray-700/50 border border-gray-600/50 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-500/50 resize-none"
                          rows="3"
                        />

                        {/* Reply File Attachments */}
                        <div>
                          <label className="flex items-center gap-2 text-gray-300 cursor-pointer hover:text-white transition-colors text-sm">
                            <Paperclip size={14} />
                            <span>Attach files</span>
                            <input
                              type="file"
                              multiple
                              onChange={handleReplyFileSelect}
                              className="hidden"
                            />
                          </label>

                          {replyFiles.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {replyFiles.map((file, index) => (
                                <div
                                  key={index}
                                  className="flex items-center gap-2 bg-gray-700/50 p-2 rounded-lg"
                                >
                                  <FileText
                                    size={14}
                                    className="text-gray-400"
                                  />
                                  <span className="text-gray-300 text-xs flex-1">
                                    {file.name}
                                  </span>
                                  <button
                                    onClick={() => removeReplyFile(index)}
                                    className="text-red-400 hover:text-red-300"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Reply Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReplySubmit(c._id)}
                            disabled={!replyText.trim() || isSubmittingReply}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center gap-2"
                          >
                            <Send size={14} />
                            {isSubmittingReply ? "Posting..." : "Post Reply"}
                          </button>
                          <button
                            onClick={cancelReply}
                            className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Replies Display */}
                  {c.replies && c.replies.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <h4 className="text-sm font-semibold text-gray-400">
                        Replies:
                      </h4>
                      {c.replies.map((reply, replyIndex) => (
                        <div
                          key={replyIndex}
                          className="ml-6 p-3 bg-gray-900 rounded-lg border border-gray-700"
                        >
                          <div className="flex items-center justify-between mb-2 text-xs text-gray-400">
                            <span>
                              By:{" you"}
                              <span className="font-medium text-white">
                                {reply.authorName ||
                                  reply?.byOnboarding?.jobInfo?.name ||
                                  reply?.byManager?.name ||
                                  ""}
                              </span>
                              <span
                                className={`ml-1 ${
                                  reply.authorType === "Team Member" ||
                                  reply?.byOnboarding
                                    ? "text-blue-400"
                                    : "text-purple-400"
                                }`}
                              >
                                (
                                {reply.authorType ||
                                  (reply?.byOnboarding
                                    ? "Team Member"
                                    : "Strategist")}
                                )
                              </span>
                            </span>
                            <span>
                              {new Date(reply.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-gray-300 text-sm">{reply.text}</p>

                          {/* Reply Attachments */}
                          {reply?.attachments?.length > 0 && (
                            <div className="mt-2 p-2 bg-gray-800 rounded border border-gray-600">
                              <h5 className="flex items-center gap-1 text-xs font-semibold text-white mb-1">
                                <Paperclip size={12} /> Attachments
                              </h5>
                              <ul className="space-y-1 text-xs text-blue-400 underline">
                                {reply.attachments.map((doc, j) => (
                                  <li key={j}>
                                    <a
                                      href={doc?.fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {doc?.fileName || `Document ${j + 1}`}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-800/30 rounded-xl border border-gray-700">
              <MessageSquare size={48} className="mx-auto mb-4 text-gray-500" />
              <p className="text-gray-400">
                No comments yet. Be the first to comment!
              </p>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default WorkDetails;
