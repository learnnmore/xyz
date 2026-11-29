import React, { useState } from "react";

const Filter = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [planType, setPlanType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const applyFilters = () => {
    const filters = {
      searchTerm,
      paymentStatus,
      planType,
      startDate,
      endDate,
    };
    console.log("Applied Filters:", filters);
  };

  return (
    <div className="  flex justify-center flex-wrap items-center items-center p-6 mx-auto bg-white shadow-md rounded-md gap-8 bg-box-dark">
      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search by company name or email"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="  p-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300"
      />

      {/* Payment Status */}
      <div className="mb-4">
        <label className="block mb-1 font-medium">Payment Status</label>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className=" p-2 border border-gray-300 rounded-md bg-[#2a2a2a]  "
        >
          <option value="All">All</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      {/* Plan Type */}
      <div className="mb-4">
        <label className="block mb-1 font-medium">Plan Type</label>
        <select
          value={planType}
          onChange={(e) => setPlanType(e.target.value)}
          className=" p-2 border border-gray-300 rounded-md bg-[#2a2a2a]"
        >
          <option value="all">All Plans</option>
          <option value="basic">Basic</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </div>

      {/* Date Range */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 font-medium">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className=" p-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">End Date</label>
          <input
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            className=" p-2 border border-gray-300 rounded-md"
          />
        </div>
      </div>

      {/* Apply Button */}
      <button
        onClick={applyFilters}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
      >
        Apply Filters
      </button>
    </div>
  );
};

export default Filter;
