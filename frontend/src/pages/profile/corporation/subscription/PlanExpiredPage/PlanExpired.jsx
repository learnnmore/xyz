import { Link } from "react-router-dom";

const PlanExpired = () => {
  const isPlanExpired = true;

  return (
    <div className="h-screen bg-gray-50 bg-gradient-to-br from-black via-gray-900 to-black text-white p-6">
      {isPlanExpired && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 text-center">
          <p className="font-semibold">
            ⚠️ Subscription expired, renew now.
            <Link
              to="/plan"
              className="ml-3 inline-block text-blue-600 underline hover:text-blue-800"
            >
              Renew Now
            </Link>
          </p>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

        {/* 🔘 Add Employee Button */}
        <button
          disabled={isPlanExpired}
          className={`mb-4 px-5 py-2 rounded text-white ${
            isPlanExpired
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          Add Employee
        </button>

        {/* 🔘 Mark Attendance Button */}
        <button
          disabled={isPlanExpired}
          className={`mb-4 ml-4 px-5 py-2 rounded text-white ${
            isPlanExpired
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          Mark Attendance
        </button>
      </div>
    </div>
  );
};

export default PlanExpired;
