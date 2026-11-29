import React from "react";

const Filter = () => {
  return (
    <div className="bg-box-dark  p-4 border border-gray-200 rounded-md shadow-sm mb-4 w-10/12 mx-auto ">
      <div className="flex flex-wrap gap-4 items-center bg-box-dark">
        <input
          type="text"
          placeholder="Serach by Email or Username"
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          name=""
          id=""
          className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64 "
        >
          <option value="">All</option>
          <option value="">Super Admin</option>
          <option value="">Company Admin</option>

          <option value="">Hr</option>
          <option value="">Employee</option>
        </select>
        <select
          name=""
          id=""
          className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64 "
        >
          <option value="">All Comapnies</option>
          <option value="">Active</option>
          <option value="00">Suspended</option>
        </select>
      </div>
    </div>
  );
};

export default Filter;
