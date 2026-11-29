import { Shield } from "lucide-react";

const AdminControl = () => {
  return (
    <section className="bg-gradient-to-br from-gray-900/70 to-gray-800/60 backdrop-blur-md rounded-2xl shadow-xl p-6">
      <h3 className="text-sm font-semibold uppercase text-gray-400 mb-5 flex items-center gap-2">
        <Shield size={18} className="text-blue-500" />
        Admin Controls
      </h3>

      <div className="space-y-4">
        <div className="bg-gray-800/70 border border-gray-700 p-4 rounded-xl flex justify-between items-center shadow-sm hover:shadow-md transition-shadow duration-200">
          <div>
            <p className="text-gray-100 font-semibold text-sm">
              Current Admin: <span className="text-blue-400">User 1</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              You can assign or remove admin roles
            </p>
          </div>
          <button className="text-blue-400 text-sm hover:underline hover:text-blue-300 transition-colors">
            Change
          </button>
        </div>

        <div className="flex space-x-3">
          <button className="px-4 py-1.5 rounded-xl bg-blue-600 text-sm text-white font-medium shadow hover:bg-blue-700 transition">
            Assign Admin
          </button>
          <button className="px-4 py-1.5 rounded-xl bg-red-600 text-sm text-white font-medium shadow hover:bg-red-700 transition">
            Remove Admin
          </button>
        </div>
      </div>
    </section>
  );
};

export default AdminControl;
