import React from "react";

const Filters = () => {
  return (
    <div className="flex flex-col md:flex-row gap-4 m-8 p-4 bg-gray-50 max-width-container">
      <input
        type="text"
        placeholder="Search by company name"
        className="border px-4 py-2 rounded w-full md:w-64"
      />

      <select className="border px-4 py-2 rounded w-full md:w-48">
        <option value="">Plan: All</option>
        <option value="basic">Basic</option>
        <option value="premium">Premium</option>
      </select>

      <select className="border px-4 py-2 rounded w-full md:w-48">
        <option value="">Status: All</option>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="suspended">Suspended</option>
      </select>
    </div>
  );
};

export default Filters;
