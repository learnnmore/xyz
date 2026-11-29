import React from "react";
import { Link } from "react-router-dom";

const LimitNotice = ({ type, currentCount, limit }) => {
  const isLimitReached = currentCount >= limit;
  return (
    <div>
      <button
        disabled={isLimitReached}
        className={`px-4 py-2 text-white rounded ${
          isLimitReached
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-blur-600 hover:bg-blue-700"
        }`}
      >
        Add{type}
      </button>

      {isLimitReached && (
        <div className="mt-2 text-sm text-red-600">
          Limit Reached Upgrade plan.{" "}
          <Link
            to="/upgrade"
            className="text-blue-600 underline hover:text-blue-800"
          >
            Upgrade Plan
          </Link>
        </div>
      )}
    </div>
  );
};

export default LimitNotice;
