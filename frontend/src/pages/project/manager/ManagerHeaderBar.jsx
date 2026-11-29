import React from "react";
import { Search } from "lucide-react";

const ManagerHeaderBar = ({ onAddProject }) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-2xl font-bold">My Team's Projects</h1>
      <div className="flex gap-4 items-center">
        <div className="relative">
          <input
            type="text"
            placeholder="Search projects..."
            className="bg-gray-800 pl-10 pr-4 py-2 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400 h-5 w-5" />
        </div>
        <button
          onClick={onAddProject}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition"
        >
          Add Project
        </button>
      </div>
    </div>
  );
};

export default ManagerHeaderBar;
