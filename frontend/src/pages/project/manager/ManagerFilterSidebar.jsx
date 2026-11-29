import React from "react";

const ManagerFilterSidebar = () => {
  const departments = ["Design", "Development", "QA"]; // pulled from manager profile

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 p-6 space-y-6 hidden md:block">
      <div>
        <h2 className="text-lg font-semibold mb-2">Filter</h2>
        <label className="block text-sm text-gray-400 mb-1">Department</label>
        <select className="w-full p-2 bg-gray-800 border border-gray-700 rounded">
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept}>{dept}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm text-gray-400 mb-1">Status</label>
        <select className="w-full p-2 bg-gray-800 border border-gray-700 rounded">
          <option value="">All</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>On Hold</option>
        </select>
      </div>
    </aside>
  );
};

export default ManagerFilterSidebar;
