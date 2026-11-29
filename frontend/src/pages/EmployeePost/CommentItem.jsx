import { useState } from "react";
import axios from "axios";

const CommentItem = ({ comment, index, onDelete, onEdit }) => {
  if (!comment) return null;

  const [showReplyInput, setShowReplyInput] = useState(false);
  const [reply, setReply] = useState("");
  const [replies, setReplies] = useState([]);
  const [showReplies, setShowReplies] = useState(false);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [repliesError, setRepliesError] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(comment.text);
  const [editingReplyId, setEditingReplyId] = useState(null);
  const [editedReplyText, setEditedReplyText] = useState("");

  // Fetch replies
  const fetchReplies = async () => {
    try {
      setLoadingReplies(true);
      setRepliesError(null);
      const response = await axios.get(
        `http://localhost:9000/api/v1/comments/${comment._id}/replies`,
        { withCredentials: true }
      );
      setReplies(response.data.replies || []);
    } catch (error) {
      setRepliesError("Failed to load replies.");
      console.error("Fetch replies error:", error);
    } finally {
      setLoadingReplies(false);
    }
  };

  const handleToggleReplies = () => {
    if (!showReplies) fetchReplies();
    setShowReplies((prev) => !prev);
  };

  const handleAddReply = async () => {
    if (!reply.trim()) return;
    try {
      const response = await axios.post(
        `http://localhost:9000/api/v1/comments/${comment._id}/replies`,
        { replyText: reply.trim() },
        { withCredentials: true }
      );
      setReplies((prev) => [...prev, response.data.reply]);
      setReply("");
      setShowReplyInput(false);
    } catch (error) {
      console.error("Failed to add reply:", error);
    }
  };

  const editReply = async (replyId, newText, commentId) => {
    try {
      const response = await axios.put(
        `http://localhost:9000/api/v1/comments/${replyId}/replies`,
        { text: newText, commentId },
        { withCredentials: true }
      );
      console.log(response, "replyy");

      return response.data.updatedReply;
    } catch (error) {
      console.error(
        "Error updating reply:",
        error.response?.data || error.message
      );
      throw error;
    }
  };

  const handleSaveReplyEdit = async (replyId) => {
    if (!editedReplyText.trim()) return;
    try {
      const updatedReply = await editReply(
        replyId,
        editedReplyText.trim(),
        comment._id
      );
      setReplies((prev) =>
        prev.map((r) => (r._id === replyId ? updatedReply : r))
      );
      setEditingReplyId(null);
      setEditedReplyText("");
    } catch (error) {
      console.error("Failed to update reply:", error);
    }
  };

  const handleDeleteReply = async (replyId) => {
    try {
      await axios.delete(
        `http://localhost:9000/api/v1/comments/${replyId}/replies`,
        { withCredentials: true }
      );
      setReplies((prev) =>
        prev.filter((r) => r._id !== replyId && r.id !== replyId)
      );
    } catch (error) {
      console.error("Failed to delete reply:", error);
    }
  };

  const handleSaveEdit = () => {
    if (!editedText.trim()) return;
    onEdit(comment._id, editedText, {});
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedText(comment.text);
    setIsEditing(false);
  };

  const visibleReplies = showReplies ? replies : replies.slice(0, 2);

  return (
    <li className="flex items-start space-x-3 mr-2">
      <div>
        <img
          className="w-9 h-9 rounded-full bg-gray-300"
          src={comment.user?.profileImage?.url}
          alt=""
        />
      </div>

      <div className="bg-gray-800 text-white p-3 rounded-xl w-full">
        <div className="flex justify-between items-center">
          <p className="font-medium text-sm">
            {comment.user?.jobInfo?.name || `User ${index + 1}`}
          </p>
          <span className="text-xs text-gray-400">1w ago</span>
        </div>

        <div className="flex justify-between">
          {isEditing ? (
            <textarea
              className="w-full p-1 rounded text-gray-200"
              rows={2}
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
            />
          ) : (
            <p className="text-sm mt-1 whitespace-pre-wrap">{comment.text}</p>
          )}

          {!isEditing && (
            <button
              onClick={onDelete}
              className="text-red-500 hover:text-red-700 text-xs"
              title="Delete comment"
            >
              Delete
            </button>
          )}
        </div>

        {comment.editedBy && !isEditing && (
          <div className="flex items-center mt-1 space-x-2 text-xs text-gray-400">
            <img
              src={comment.editedBy.profileImage?.url}
              alt={comment.editedBy.name}
              className="w-4 h-4 rounded-full"
            />
            <span>Edited by {comment.editedBy.name}</span>
          </div>
        )}

        <div className="text-xs text-gray-200 mt-2 flex space-x-4">
          {isEditing ? (
            <>
              <button
                onClick={handleSaveEdit}
                className="hover:underline text-green-400"
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="hover:underline text-red-400"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="hover:underline"
              >
                Edit
              </button>
              <button
                onClick={() => setShowReplyInput(!showReplyInput)}
                className="hover:underline"
              >
                {showReplyInput ? "Cancel" : "Reply"}
              </button>
              <button onClick={handleToggleReplies} className="hover:underline">
                {showReplies
                  ? "Hide Replies"
                  : `View Replies (${replies.length})`}
              </button>
            </>
          )}
        </div>

        {showReplyInput && (
          <div className="mt-2 w-full flex flex-col">
            <input
              type="text"
              placeholder="Write a reply"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              className="w-full p-2 border border-gray-600 rounded-full text-black text-gray-200"
            />
            <button
              onClick={handleAddReply}
              className="mt-1 text-blue-400 text-xs hover:underline self-start"
            >
              Send
            </button>
          </div>
        )}

        {loadingReplies && (
          <p className="text-xs text-gray-400 mt-2">Loading replies...</p>
        )}
        {repliesError && (
          <p className="text-xs text-red-400 mt-2">{repliesError}</p>
        )}

        {replies.length > 0 && (
          <ul className="mt-3 space-y-2 ml-4 border-l border-gray-600 pl-4 text-xs">
            {visibleReplies.map((r) => {
              if (!r || !r._id) return null;
              const isEditingThis = editingReplyId === r._id;

              return (
                <li key={r._id} className="flex space-x-2 items-start">
                  <img
                    src={r.user?.profileImage?.url || "/default-profile.png"}
                    alt={r.user?.name || "User"}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-white">
                      {r.user?.jobInfo?.name}
                    </p>

                    {isEditingThis ? (
                      <>
                        <textarea
                          value={editedReplyText}
                          onChange={(e) => setEditedReplyText(e.target.value)}
                          className="w-full p-1 rounded text-gray-200"
                        />
                      </>
                    ) : (
                      <p className="text-white">{r.text}</p>
                    )}

                    <p className="text-gray-400 text-[10px]">
                      {new Date(r.createdAt || r.time).toLocaleString()}
                    </p>

                    <div className="space-x-2 mt-1">
                      {isEditingThis ? (
                        <>
                          <button
                            onClick={() => handleSaveReplyEdit(r._id)}
                            className="text-green-400 hover:underline text-xs"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingReplyId(null)}
                            className="text-red-400 hover:underline text-xs"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingReplyId(r._id);
                              setEditedReplyText(r.text);
                            }}
                            className="text-blue-400 hover:underline text-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteReply(r._id)}
                            className="text-red-500 hover:text-red-700 text-xs"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </li>
  );
};

export default CommentItem;
