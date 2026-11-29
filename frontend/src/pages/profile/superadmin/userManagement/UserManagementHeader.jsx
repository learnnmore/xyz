import React, { useState } from "react";
import Filter from "./Filter";
import SidebarLayoutAdmin from "@layout/SidebarLayoutAdmin";
import DataTable from "./DataTable";

const UserManagementHeader = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleExport = (type) => {
    setIsDropdownOpen(false);
    alert(`Exporting as ${type.toUpperCase()}`);
  };

  return (
    <SidebarLayoutAdmin>
      <div className="h-screen">
        <div className=" flex justify-between items-center p-4 bg-gray-100 border-b border-gray-300 bg-box-dark w-10/12 mx-auto ">
          <h1 className="text-2xl font-bold text-gray-200">User Management</h1>

          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              Export ▼
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 shadow-lg rounded">
                <button
                  onClick={() => handleExport("csv")}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Export as CSV
                </button>
                <button
                  onClick={() => handleExport("pdf")}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Export as PDF
                </button>
              </div>
            )}
          </div>
        </div>
        <Filter></Filter>
        <DataTable></DataTable>
      </div>
    </SidebarLayoutAdmin>
  );
};

export default UserManagementHeader;
