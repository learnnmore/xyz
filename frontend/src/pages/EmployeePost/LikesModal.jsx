const LikesModal = ({ likes, onClose }) => {
  console.log(likes, "likee");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="bg-gray-800 w-full max-w-md rounded-lg p-4 shadow-lg overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-200">Likes</h2>
          <button onClick={onClose} className="text-gray-300 hover:text-black">
            ✕
          </button>
        </div>
        <ul className="space-y-4">
          {likes.map((like, index) => {
            const user = like.user;
            return (
              <li key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src={user?.profileImage?.url || "/default-avatar.png"}
                    alt={user?.name || "User"}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-sm text-gray-200">
                      {user?.jobInfo?.name || "Unknown"}
                    </p>
                  </div>
                </div>
                <button className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600">
                  Follow
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default LikesModal;
