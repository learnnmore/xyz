import React, { useState } from "react";

const Filters = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [planSearch, setPlanSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleApplyFilters = () => {
    console.log({
      searchQuery,
      paymentStatus,
      planSearch,
      paymentMethod,
      startDate,
      endDate,
    });
  };

  return (
    <div className="p-6 bg-white shadow rounded-md max-w-5xl mx-auto space-y-4 bg-box-dark">
      {/* Search Bar */}
      <div>
        <label className="block mb-1 font-semibold">Search</label>
        <input
          type="text"
          placeholder="Search by company or invoice number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Dropdown Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 sm:grid-cols-1 gap-4">
        {/* Payment Status */}
        <div>
          <label className="block mb-1 font-semibold">Payment Status</label>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-[#2a2a2a]x"
          >
            <option>All</option>
            <option>Paid</option>
            <option>Pending</option>
            <option>Failed</option>
          </select>
        </div>

        {/* Plan Type Search */}
        <div>
          <label className="block mb-1 font-semibold">Plan Type</label>
          <input
            type="text"
            placeholder="Search Plan Type..."
            value={planSearch}
            onChange={(e) => setPlanSearch(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>

        {/* Payment Method */}
        <div>
          <label className="block mb-1 font-semibold">Payment Method</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded bg-[#2a2a2a]"
          >
            <option>All</option>
            <option>Stripe</option>
            <option>Razorpay</option>
            <option>PayPal</option>
          </select>
        </div>
      </div>

      {/* Date Range Picker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 font-semibold">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>
        <div>
          <label className="block mb-1 font-semibold">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>
      </div>

      {/* Apply Button */}
      <div className="pt-4">
        <button
          onClick={handleApplyFilters}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
};

export default Filters;
