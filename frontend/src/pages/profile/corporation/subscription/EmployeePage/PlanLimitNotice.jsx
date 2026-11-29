import { Link } from "react-router-dom";

const PlanLimitNotice = ({ type, currentCount, limit }) => {
  const isLimitReached = currentCount >= limit;

  return (
    <div className="mb-4">
      <button
        disabled={isLimitReached}
        className={`px-4 py-2 text-white rounded ${
          isLimitReached
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        Add {type}
      </button>

      {isLimitReached && (
        <div className="mt-2 text-sm text-red-600">
          Limit reached, upgrade plan.{" "}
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

export default PlanLimitNotice;
