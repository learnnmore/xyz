import React from "react";

const SearchAndFilters = ({
  searchTerm,
  setSearchTerm,
  priorityFilter,
  setPriorityFilter,
  selectedSprint,
  setSelectedSprint,
  tasksPerPage,
  setTasksPerPage,
  sprints,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none w-full sm:w-64"
        />
        <span className="absolute right-3 top-2.5 text-gray-400">🔍</span>
      </div>

      {/* Priority Filter */}
      <select
        value={priorityFilter}
        onChange={(e) => setPriorityFilter(e.target.value)}
        className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
      >
        <option value="All">All Priorities</option>
        <option value="High">High Priority</option>
        <option value="Medium">Medium Priority</option>
        <option value="Low">Low Priority</option>
      </select>

      {/* Sprint Filter */}
      <select
        value={selectedSprint}
        onChange={(e) => setSelectedSprint(e.target.value)}
        className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
      >
        <option value="All">All Sprints</option>
        {sprints.map((sprint) => (
          <option key={sprint._id} value={sprint._id}>
            {sprint.name} ({sprint.status})
          </option>
        ))}
      </select>

      {/* Tasks Per Page */}
      <select
        value={tasksPerPage}
        onChange={(e) => setTasksPerPage(Number(e.target.value))}
        className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
      >
        <option value={5}>5 per page</option>
        <option value={10}>10 per page</option>
        <option value={20}>20 per page</option>
        <option value={50}>50 per page</option>
        <option value={-1}>Show All</option>
      </select>
    </div>
  );
};

export default SearchAndFilters; 