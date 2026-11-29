import { useState } from "react";
import {
  HiOutlineSearch,
  HiOutlineFilter,
  HiOutlineSortAscending,
  HiOutlineSortDescending,
} from "react-icons/hi";

const CompanyFilters = ({
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  employeeSizeFilter,
  setEmployeeSizeFilter,
  advancedSearch,
  setAdvancedSearch,
  resetFilters,
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Toggle sort order
  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  return (
    <div className="bg-page p-4 rounded-lg mb-6 text-white fluffy-border">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search companies by name..."
            className="input w-full pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <HiOutlineSearch
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
        </div>

        <div className="flex gap-2">
          <div className="flex rounded-lg overflow-hidden">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-4 py-2 ${
                filterStatus === "all"
                  ? "bg-secondary text-white"
                  : "bg-primary-light text-gray-300"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus("active")}
              className={`px-4 py-2 ${
                filterStatus === "active"
                  ? "bg-secondary text-white"
                  : "bg-primary-light text-gray-300"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilterStatus("inactive")}
              className={`px-4 py-2 ${
                filterStatus === "inactive"
                  ? "bg-secondary text-white"
                  : "bg-primary-light text-gray-300"
              }`}
            >
              Inactive
            </button>
          </div>

          <button
            className="bg-page p-2 rounded-lg hover:opacity-90 text-white"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <HiOutlineFilter size={24} />
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <div className="mt-4 border-t border-gray-700 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Sort By
            </label>
            <div className="flex rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSort("name")}
                className={`px-3 py-1 text-sm flex items-center gap-1 ${
                  sortBy === "name"
                    ? "bg-secondary text-white"
                    : "bg-primary-light text-gray-300"
                }`}
              >
                Name
                {sortBy === "name" &&
                  (sortOrder === "asc" ? (
                    <HiOutlineSortAscending />
                  ) : (
                    <HiOutlineSortDescending />
                  ))}
              </button>
              <button
                onClick={() => toggleSort("date")}
                className={`px-3 py-1 text-sm flex items-center gap-1 ${
                  sortBy === "date"
                    ? "bg-secondary text-white"
                    : "bg-primary-light text-gray-300"
                }`}
              >
                Date
                {sortBy === "date" &&
                  (sortOrder === "asc" ? (
                    <HiOutlineSortAscending />
                  ) : (
                    <HiOutlineSortDescending />
                  ))}
              </button>
              <button
                onClick={() => toggleSort("employees")}
                className={`px-3 py-1 text-sm flex items-center gap-1 ${
                  sortBy === "employees"
                    ? "bg-secondary text-white"
                    : "bg-primary-light text-gray-300"
                }`}
              >
                Employees
                {sortBy === "employees" &&
                  (sortOrder === "asc" ? (
                    <HiOutlineSortAscending />
                  ) : (
                    <HiOutlineSortDescending />
                  ))}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Company Size
            </label>
            <select
              className="bg-page text-white rounded-lg p-2 w-full border border-gray-700"
              value={employeeSizeFilter}
              onChange={(e) => setEmployeeSizeFilter(e.target.value)}
            >
              <option value="all">All Sizes</option>
              <option value="small">Small (&lt;50)</option>
              <option value="medium">Medium (50-200)</option>
              <option value="large">Large (&gt;200)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              className="bg-page hover:opacity-90 text-white px-4 py-2 rounded-lg text-sm"
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </div>

          <div className="md:col-span-3 border-t border-gray-700 pt-4 mt-2">
            <h4 className="text-sm font-medium text-gray-400 mb-3">
              Advanced Search
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  className="input w-full text-sm"
                  placeholder="Filter by name..."
                  value={advancedSearch.name}
                  onChange={(e) =>
                    setAdvancedSearch((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Min Employees
                </label>
                <input
                  type="number"
                  className="input w-full text-sm"
                  placeholder="Minimum"
                  value={advancedSearch.minEmployees}
                  onChange={(e) =>
                    setAdvancedSearch((prev) => ({
                      ...prev,
                      minEmployees: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Max Employees
                </label>
                <input
                  type="number"
                  className="input w-full text-sm"
                  placeholder="Maximum"
                  value={advancedSearch.maxEmployees}
                  onChange={(e) =>
                    setAdvancedSearch((prev) => ({
                      ...prev,
                      maxEmployees: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Department Count
                </label>
                <input
                  type="number"
                  className="input w-full text-sm"
                  placeholder="Number of departments"
                  value={advancedSearch.departmentCount}
                  onChange={(e) =>
                    setAdvancedSearch((prev) => ({
                      ...prev,
                      departmentCount: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyFilters;
