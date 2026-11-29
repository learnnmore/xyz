import React from "react";

const FilterSidebar = () => {
  return (
    <aside className="w-64 bg-gray-900 p-4 border-r border-gray-800 hidden md:block">
      <h2 className="text-xl font-semibold mb-4">Filters</h2>
      <div className="space-y-4">
        <div>
          <label className="block mb-1 text-gray-400">Status</label>
          <select className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm">
            <option>All</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 text-gray-400">Manager</label>
          <input type="text" className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm" />
        </div>
        <div>
          <label className="block mb-1 text-gray-400">Department</label>
          <input type="text" className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm" />
        </div>
        <div>
          <label className="block mb-1 text-gray-400">Date Range</label>
          <input type="date" className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm mb-1" />
          <input type="date" className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm" />
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
