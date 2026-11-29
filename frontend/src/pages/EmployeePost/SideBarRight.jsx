import { useState } from "react";

const SidebarRight = () => {
  const [isFollowing, setIsFollowing] = useState(false);

  const handleClick = () => {
    setIsFollowing((prev) => !prev);
  };
  return (
    <div className="bg-gray-800 text-white rounded-xl shadow p-4 w-64 ">
      <h3 className="font-bold text-sm text-center mb-2">
        Happy National PEO Week!
      </h3>
      <img
        src="https://via.placeholder.com/200x100"
        alt="Ad Banner"
        className="mx-auto mb-3 rounded-lg"
      />
      <p className="text-center text-sm mb-3">
        Rishav, explore relevant opportunities with PrismHR
      </p>
      <button
        onClick={handleClick}
        className={`w-full py-1 rounded-lg text-sm transition-colors duration-300 ${
          isFollowing ? "bg-gray-600 text-white" : "bg-blue-600 text-white"
        }`}
      >
        {isFollowing ? "Following" : "Follow"}
      </button>
    </div>
  );
};

export default SidebarRight;
