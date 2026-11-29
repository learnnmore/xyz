import { useState, useRef, useEffect } from "react";
import CommentItem from "./CommentItem";
import CommentModal from "./CommentModal";
import axios from "axios";
import DeleteModal from "./DeleteModal";
import LikesModal from "./LikesModal";
import EditPostModal from "./EditPostModal";

const PostCard = ({ post, onDelete }) => {
  if (!post) return null;

  const [likes, setLikes] = useState(post.likes);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [newComment, setNewComment] = useState("");
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // sendPostModal

  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const inputRef = useRef(null);

  const loadMore = () => {
    setVisibleCount((prev) => prev + 3);
  };

  const hasMore = visibleCount < comments.length;

  const handleLike = async () => {
    try {
      const response = await axios.patch(
        `http://localhost:9000/api/v1/likes/${post._id}/like`,
        {},
        { withCredentials: true }
      );

      const updatedLike = response.data.like;

      const isLiked = response.data.message === "Post liked";

      if (isLiked) {
        setLikes((prevLikes) => [...prevLikes, updatedLike]);
      } else {
        setLikes((prevLikes) =>
          prevLikes.filter((like) => like.user._id !== updatedLike.user._id)
        );
      }
    } catch (error) {
      console.error(
        "Failed to toggle like:",
        error.response?.data || error.message
      );
    }
  };

  useEffect(() => {
    const fetchLikes = async () => {
      try {
        const response = await axios.get(
          `http://localhost:9000/api/v1/likes/${post._id}/likes`,
          { withCredentials: true }
        );
        console.log(response);

        setLikes(response.data.likes || []);
      } catch (error) {
        console.error(
          "Failed to fetch likes:",
          error.response?.data || error.message
        );
      }
    };

    fetchLikes();
  }, [post._id]);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await axios.get(
          "http://localhost:9000/api/v1/comments",
          {
            withCredentials: true,
          }
        );
        const postComments = response.data.comments.filter(
          (comment) => comment.post === post._id
        );
        setComments(postComments);
      } catch (error) {
        console.error("Failed to fetch comments:", error);
      }
    };

    fetchComments();
  }, [post._id]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await axios.post(
        "http://localhost:9000/api/v1/comments",
        {
          post: post._id,
          text: newComment.trim(),
        },
        { withCredentials: true }
      );

      setComments((prev) => [response.data.comment, ...prev]);
      setNewComment("");
    } catch (error) {
      console.error("Failed to add comment:", error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`http://localhost:9000/api/v1/comments/${commentId}`, {
        withCredentials: true,
      });

      setComments((prev) =>
        prev.filter((comment) => comment._id !== commentId)
      );
    } catch (error) {
      console.error(
        "Failed to delete comment:",
        error.response?.data || error.message
      );
    }
  };

  const toggleCommentInput = () => {
    setShowCommentInput((prev) => !prev);
  };

  useEffect(() => {
    if (showCommentInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showCommentInput]);

  const handleConfirmDelete = async () => {
    try {
      await axios.delete(`http://localhost:9000/api/v1/posts/${post._id}`, {
        withCredentials: true,
      });

      if (typeof onDelete === "function") {
        onDelete(post._id);
      }
      setShowDeleteModal(false);
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleEditComment = async (commentId, newText) => {
    try {
      const response = await axios.put(
        `http://localhost:9000/api/v1/comments/${commentId}`,
        { text: newText },
        { withCredentials: true }
      );

      const updatedCommentFromServer = response.data.comment;

      const updatedComment = {
        ...updatedCommentFromServer,
        user: {
          ...updatedCommentFromServer.user,
          jobInfo: updatedCommentFromServer.user.jobInfo || {},
          profileImage: updatedCommentFromServer.user.profileImage || {},
        },
      };

      setComments((prevComments) =>
        prevComments.map((c) => (c._id === commentId ? updatedComment : c))
      );
    } catch (error) {
      console.error(
        "Failed to edit comment:",
        error.response?.data || error.message
      );
    }
  };

  return (
    <div className="bg-gray-800 text-white rounded-lg p-4 shadow mb-2 max-w-full sm:max-w-xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center mb-4 gap-3">
        <img
          src={post.author?.id?.profileImage?.url}
          alt={post.author?.id?.jobInfo?.name || "User"}
          className="w-10 h-10 rounded-full sm:w-12 sm:h-12"
        />
        <div className="ml-0 sm:ml-3 flex-1">
          <h3 className="font-semibold text-sm sm:text-base">
            {post.author?.id?.jobInfo?.name || "Unknown"}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500">
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
          </p>
        </div>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="ml-auto text-red-500 text-xs sm:text-sm hover:text-red-700"
        >
          Delete
        </button>
        <button
          onClick={() => setShowEditModal(true)}
          className="ml-2 text-yellow-400 text-xs sm:text-sm hover:text-yellow-600"
        >
          Edit
        </button>
      </div>

      <p className="text-sm sm:text-base mb-2 whitespace-pre-line break-words">
        {post.description}
      </p>

      {post.image && (
        <img
          src={post.image?.url}
          alt="Post"
          className="rounded-lg mb-3 w-full max-h-80 object-cover"
        />
      )}

      <div className="flex justify-between text-xs sm:text-sm text-gray-200 mb-2">
        <p
          onClick={() => setShowLikesModal(true)}
          className="cursor-pointer hover:underline"
        >
          👍 {likes?.length || 0}
        </p>

        <div className="flex gap-2 items-center">
          {comments?.length > 0 && (
            <button
              className="text-blue-400 hover:underline text-xs sm:text-sm"
              onClick={() => setShowModal(true)}
            >
              View all comments
            </button>
          )}
          <p>👁️ {post?.views}</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-around mt-2 text-blue-400 text-sm font-semibold gap-2">
        <button
          onClick={handleLike}
          className="flex-1 min-w-[80px] text-center"
        >
          {liked ? "Liked 👍" : "Like"}
        </button>
        <button
          onClick={toggleCommentInput}
          className="flex-1 min-w-[80px] text-center"
        >
          Comment
        </button>
        <button className="flex-1 min-w-[80px] text-center">Repost</button>
        <button
          onClick={() => setIsSendModalOpen(true)}
          className="flex-1 min-w-[80px] text-center"
        >
          Send
        </button>
      </div>

      {showCommentInput && (
        <div className="mt-4">
          <input
            ref={inputRef}
            type="text"
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full p-2 border rounded-md mb-2 text-sm sm:text-base"
          />
          <button
            onClick={handleAddComment}
            className="bg-blue-500 text-white text-sm sm:text-base px-4 py-1 rounded hover:bg-blue-600"
          >
            Post
          </button>

          {comments.length > 0 && (
            <div className="mt-4 bg-gray-900 max-h-96 overflow-auto p-2 rounded">
              <h4 className="text-sm sm:text-base font-semibold mb-2">
                Comments
              </h4>
              <ul className="space-y-4">
                {comments
                  .filter(
                    (comment) => comment.text && comment.text.trim() !== ""
                  )
                  .slice(0, visibleCount)
                  .map((comment) => (
                    <CommentItem
                      key={comment._id}
                      comment={comment}
                      onDelete={() => handleDeleteComment(comment._id)}
                      onEdit={handleEditComment}
                    />
                  ))}
              </ul>
              {hasMore && (
                <button
                  onClick={loadMore}
                  className="text-blue-500 hover:underline text-sm mt-2"
                >
                  Load more comments
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <CommentModal
          comments={comments}
          onClose={() => setShowModal(false)}
          onAddComment={(comment) => setComments((prev) => [...prev, comment])}
        />
      )}

      {showDeleteModal && (
        <DeleteModal
          isOpen={showDeleteModal}
          onConfirm={handleConfirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
      {showLikesModal && (
        <LikesModal likes={likes} onClose={() => setShowLikesModal(false)} />
      )}
      {showEditModal && (
        <EditPostModal
          post={post}
          onClose={() => setShowEditModal(false)}
          onUpdate={(updatedPost) => {
            Object.assign(post, updatedPost);
          }}
        />
      )}
      {/* {isSendModalOpen && (
        // <SendModal onClose={() => setIsSendModalOpen(false)} />
      )} */}
    </div>
  );
};

export default PostCard;
