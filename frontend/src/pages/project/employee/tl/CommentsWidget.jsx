import React, { useState, useEffect } from "react";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, User, Clock, Edit, Trash2 } from "lucide-react";

const CommentsWidget = ({ projectId, sprintId, project }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    if (sprintId) {
      fetchComments();
    }
  }, [sprintId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axiosInstanceEmployee.get(
        `/project/sprint/${sprintId}/comments`
      );
      setComments(response.data.comments || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch comments");
      console.error("Error fetching comments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await axiosInstanceEmployee.post(
        `/project/sprint/${sprintId}/comment`,
        {
          text: newComment.trim(),
          projectId
        }
      );
      
      setComments(prev => [response.data.comment, ...prev]);
      setNewComment("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add comment");
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) return;

    try {
      const response = await axiosInstanceEmployee.put(
        `/project/comment/${commentId}`,
        {
          text: editText.trim(),
          projectId
        }
      );
      
      setComments(prev => 
        prev.map(comment => 
          comment._id === commentId 
            ? { ...comment, text: response.data.updated.text }
            : comment
        )
      );
      setEditingComment(null);
      setEditText("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;

    try {
      await axiosInstanceEmployee.delete(`/project/comment/${commentId}`);
      setComments(prev => prev.filter(comment => comment._id !== commentId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete comment");
    }
  };

  const startEditing = (comment) => {
    setEditingComment(comment._id);
    setEditText(comment.text);
  };

  const cancelEditing = () => {
    setEditingComment(null);
    setEditText("");
  };

  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare size={20} className="text-blue-400" />
        <h2 className="text-xl font-semibold text-white">Sprint Comments</h2>
        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
          {comments.length}
        </span>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* Add Comment Form */}
      <form onSubmit={handleSubmitComment} className="mb-6">
        <div className="flex gap-3">
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
              rows="3"
            />
          </div>
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg transition-colors flex items-center gap-2 self-end"
          >
            <Send size={16} />
            Post
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {comments.map((comment) => (
            <motion.div
              key={comment._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-gray-700 p-4 rounded-lg border border-gray-600"
            >
              {editingComment === comment._id ? (
                <div className="space-y-3">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full bg-gray-600 border border-gray-500 rounded-lg px-3 py-2 text-white resize-none"
                    rows="3"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditComment(comment._id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <User size={16} className="text-white" />
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm">
                          {comment.byOnboarding?.jobInfo?.name || 
                           comment.byManager?.name || 
                           "Unknown User"}
                        </p>
                        <div className="flex items-center gap-2 text-gray-400 text-xs">
                          <Clock size={12} />
                          {new Date(comment.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    
                    {/* Edit/Delete buttons - only show for comment owner */}
                    {(comment.byOnboarding?._id === project?.teamLeader?._id || 
                      comment.byManager?._id === project?.manager?._id) && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditing(comment)}
                          className="text-gray-400 hover:text-blue-400 transition-colors p-1"
                          title="Edit comment"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="text-gray-400 hover:text-red-400 transition-colors p-1"
                          title="Delete comment"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {comment.text}
                  </p>
                  
                  {comment.attachments && comment.attachments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-600">
                      <p className="text-gray-400 text-xs mb-2">Attachments:</p>
                      <div className="flex flex-wrap gap-2">
                        {comment.attachments.map((attachment, index) => (
                          <a
                            key={index}
                            href={attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 text-xs underline"
                          >
                            {attachment.fileName || `File ${index + 1}`}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {comments.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
            <p>No comments yet. Be the first to add one!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentsWidget;
