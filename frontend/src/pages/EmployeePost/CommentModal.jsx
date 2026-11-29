import CommentItem from "./CommentItem";

const CommentModal = ({ comments, onClose, onAddComment }) => {
  const [newComment, setNewComment] = useState("");
  const [isVisible, setIsVisible] = useState(3);

  const handleMore = () => {
    setIsVisible((prev) => prev + 3);
  };
  const hasMore = isVisible < comments.length;

  const handleSubmit = () => {
    if (!newComment.trim()) return;
    onAddComment(newComment.trim());
    setNewComment("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-gray-900 text-white rounded-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-white text-lg"
        >
          ✕
        </button>

        <h3 className="text-xl font-semibold mb-4">All Comments</h3>

        <ul className="space-y-4 mb-4">
          {comments.slice(0, isVisible).map((comment, index) => (
            <CommentItem key={index} comment={comment} index={index} />
          ))}
        </ul>
        <div>
          {hasMore && (
            <button
              onClick={handleMore}
              className="text-blue-500 hover:underline"
            >
              Load More
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 p-2 text-sm rounded bg-gray-800 border border-gray-700"
          />
          <button
            onClick={handleSubmit}
            className="bg-blue-600 px-4 py-1 text-sm rounded hover:bg-blue-700"
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommentModal;
