import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import SidebarLayoutEmployee from "../../../layout/SidebarLayoutEmployee";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";

const TaskDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { taskId } = useParams();
  const [editingStates, setEditingStates] = useState({});
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const taskFromRoute = location.state?.task;

  const [task, setTask] = useState(taskFromRoute);
  const [newComments, setNewComments] = useState({});
  const [fileUploads, setFileUploads] = useState({});

  // Fetch full task details with comments
  useEffect(() => {
    const fetchTaskDetails = async () => {
      try {
        setLoading(true);
        const response = await axiosInstanceEmployee.get(
          `/project/work/${taskId || task?._id}`
        );

        setTask(response.data.task);
      } catch (error) {
        console.error("Failed to fetch task details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (taskId || task?._id) {
      fetchTaskDetails();
    }
  }, [taskId, task?._id]);

  if (loading) {
    return (
      <SidebarLayoutEmployee>
        <div className="max-w-4xl mx-auto p-6 text-white">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </SidebarLayoutEmployee>
    );
  }

  if (!task) {
    return (
      <SidebarLayoutEmployee>
        <div className="text-white p-6">
          <p className="text-red-400">Task data not available.</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-blue-700 rounded hover:bg-blue-800"
          >
            Go Back
          </button>
        </div>
      </SidebarLayoutEmployee>
    );
  }

  const handleCommentChange = (taskId, value) => {
    setNewComments({ ...newComments, [taskId]: value });
  };

  const handleFileChange = (taskId, files) => {
    setFileUploads({ ...fileUploads, [taskId]: files });
  };

  const handleCommentSubmit = async (taskId) => {
    const commentText = newComments[taskId]?.trim();
    const files = fileUploads[taskId];

    if (!commentText && (!files || files.length === 0)) return;

    const formData = new FormData();
    formData.append("text", commentText);
    if (files) {
      Array.from(files).forEach((file) => formData.append("files", file));
    }

    try {
      setCommentLoading(true);
      const response = await axiosInstanceEmployee.post(
        `/project/${taskId}/comment`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setTask((prev) => ({
        ...prev,
        comments: [...prev.comments, response.data.comment],
      }));

      setNewComments({ ...newComments, [taskId]: "" });
      setFileUploads({ ...fileUploads, [taskId]: null });
    } catch (error) {
      console.error("Failed to submit comment:", error);
    } finally {
      setCommentLoading(false);
    }
  };

  const startEditing = (commentId, text) => {
    setEditingStates((prev) => ({ ...prev, [commentId]: text }));
  };

  const cancelEditing = (commentId) => {
    setEditingStates((prev) => {
      const copy = { ...prev };
      delete copy[commentId];
      return copy;
    });
  };

  const handleEditChange = (commentId, newText) => {
    setEditingStates((prev) => ({ ...prev, [commentId]: newText }));
  };

  const handleSaveEditedComment = async (commentId) => {
    const updatedText = editingStates[commentId];
    if (!updatedText.trim()) return;

    try {
      setUpdateLoading(true);
      const res = await axiosInstanceEmployee.put(
        `/project/comment/${commentId}`,
        {
          text: updatedText,
          taskId: task._id,
        }
      );

      const updatedComments = task.comments.map((comment) =>
        comment._id === commentId
          ? { ...comment, text: res.data.updated.text }
          : comment
      );

      setTask({ ...task, comments: updatedComments });
      cancelEditing(commentId);
    } catch (error) {
      console.error("Failed to update comment", error);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      setDeleteLoading(true);
      await axiosInstanceEmployee.delete(`/project/comment/${commentId}`);

      const filteredComments = task.comments.filter(
        (comment) => comment._id !== commentId
      );

      setTask({ ...task, comments: filteredComments });
    } catch (error) {
      console.error("Failed to delete comment", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Check if user can edit/delete a comment
  const canEditComment = (comment) => {
    const currentUserId = task.assignedTo?._id;
    const commentAuthorId =
      comment?.byOnboarding?._id || comment?.byManager?._id;
    return currentUserId === commentAuthorId;
  };

  // Get comment author info
  const getCommentAuthor = (comment) => {
    if (comment?.byOnboarding) {
      return {
        name:
          comment.byOnboarding.jobInfo?.name ||
          comment.byOnboarding.name ||
          "Employee",
        role: "Employee",
        avatar: comment.byOnboarding.profilePicture,
      };
    } else if (comment?.byManager) {
      return {
        name: comment.byManager.name || "Manager",
        role: "Manager",
        avatar: comment.byManager.profilePicture,
      };
    }
    return { name: "Unknown", role: "Unknown", avatar: null };
  };

  return (
    <SidebarLayoutEmployee>
      <div className="max-w-4xl mx-auto p-6 text-white">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-blue-400 hover:underline text-sm mb-2"
          >
            ← Back to Tasks
          </button>
          <h2 className="text-3xl font-bold mb-2">{task.title}</h2>
          <p className="text-sm text-gray-400 mb-1">
            Status: <span className="text-yellow-400">{task.status}</span>
          </p>
          <p className="text-sm text-gray-400">
            Assigned to:{" "}
            {task.assignedTo?.length > 0
              ? task.assignedTo
                  .map(
                    (person) =>
                      person?.jobInfo?.name || person?.name || "Unknown"
                  )
                  .join(", ")
              : "Unknown"}
          </p>
        </div>

        {/* Comments Section */}
        <div className="bg-gray-900 p-5 rounded-2xl shadow-xl border border-gray-700 mb-6">
          <h3 className="text-xl font-semibold mb-4">Comments</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {task.comments?.length > 0 ? (
              task.comments.map((comment, idx) => {
                const author = getCommentAuthor(comment);
                const canEdit = canEditComment(comment);

                return (
                  <div
                    key={idx}
                    className="bg-gray-800 p-3 rounded-lg relative group"
                  >
                    {editingStates[comment._id] !== undefined ? (
                      <>
                        <textarea
                          className="w-full p-2 rounded bg-gray-700 border border-gray-600 text-sm"
                          value={editingStates[comment._id]}
                          onChange={(e) =>
                            handleEditChange(comment._id, e.target.value)
                          }
                        />
                        <div className="flex gap-2 mt-2">
                          <button
                            className="text-sm bg-green-600 hover:bg-green-700 px-3 py-1 rounded disabled:opacity-50"
                            onClick={() => handleSaveEditedComment(comment._id)}
                            disabled={updateLoading}
                          >
                            {updateLoading ? "Saving..." : "Save"}
                          </button>
                          <button
                            className="text-sm bg-gray-600 hover:bg-gray-700 px-3 py-1 rounded"
                            onClick={() => cancelEditing(comment._id)}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-start gap-3">
                          {author.avatar ? (
                            <img
                              src={author.avatar}
                              alt={author.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-semibold">
                              {author.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="text-sm">{comment.text}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-blue-400 font-medium">
                                {author.name}
                              </span>
                              <span className="text-xs text-gray-500">
                                ({author.role})
                              </span>
                              <span className="text-xs text-gray-400">
                                @ {new Date(comment.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {canEdit && (
                          <div className="absolute top-2 right-2 space-x-2 opacity-0 group-hover:opacity-100 transition">
                            <button
                              onClick={() =>
                                startEditing(comment._id, comment.text)
                              }
                              className="text-yellow-400 text-xs hover:underline"
                              disabled={updateLoading}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="text-red-400 text-xs hover:underline"
                              disabled={deleteLoading}
                            >
                              {deleteLoading ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="italic text-gray-500">No comments yet.</p>
            )}
          </div>

          {/* Add Comment Section */}
          <div className="mt-6 space-y-3">
            <input
              type="text"
              placeholder="Write your comment..."
              value={newComments[task._id] || ""}
              onChange={(e) => handleCommentChange(task._id, e.target.value)}
              className="w-full p-2 rounded bg-gray-800 border border-gray-600 focus:outline-none text-sm"
              disabled={commentLoading}
            />

            <input
              type="file"
              multiple
              accept="image/*, .pdf, .doc, .docx"
              onChange={(e) => handleFileChange(task._id, e.target.files)}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-1 file:px-4 file:rounded file:border-0 file:text-sm file:bg-gray-700 file:text-white hover:file:bg-gray-600"
              disabled={commentLoading}
            />

            {fileUploads[task._id]?.length > 0 && (
              <div className="flex flex-wrap gap-4 mt-2">
                {Array.from(fileUploads[task._id]).map((file, idx) => (
                  <div key={idx} className="bg-gray-800 p-2 rounded text-xs">
                    {file.type.startsWith("image/") ? (
                      <img
                        src={URL.createObjectURL(file)}
                        alt="preview"
                        className="h-20 w-20 object-cover rounded mb-1"
                      />
                    ) : (
                      <p className="text-white">{file.name}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => handleCommentSubmit(task._id)}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-semibold disabled:opacity-50"
              disabled={commentLoading}
            >
              {commentLoading ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </div>

        {/* Attached Files */}
        {task.files?.length > 0 && (
          <div className="bg-gray-900 p-5 rounded-2xl shadow-xl border border-gray-700">
            <h3 className="text-xl font-semibold mb-4">Attached Files</h3>
            <ul className="list-disc pl-6 text-blue-400 space-y-1">
              {task.files.map((file, idx) => (
                <li key={idx}>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {file.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SidebarLayoutEmployee>
  );
};

export default TaskDetails;
