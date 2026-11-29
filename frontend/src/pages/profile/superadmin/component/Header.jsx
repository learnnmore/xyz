import React from "react";
import { IoAddCircleSharp } from "react-icons/io5";
import Filter from "./Filter";

import CompanyTable from "./CompanyTable";

const Header = () => {
  return (
    <div>
      <div className="my-5 flex items-center justify-between p-4 bg-white border-b border-gray-200 shadow-sm rounded-md header">
        <h1 className="text-2xl font-semibold text-gray-800 bg-red">
          Company Management
        </h1>
        <button className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400">
          <IoAddCircleSharp></IoAddCircleSharp>Add Company
        </button>
      </div>
      <Filter></Filter>
      <CompanyTable></CompanyTable>
    </div>
  );
};

export default Header;
