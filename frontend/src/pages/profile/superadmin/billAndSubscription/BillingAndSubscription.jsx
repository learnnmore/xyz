import React, { useState } from "react";
import Filter from "./Filter.jsx";
import SubscriptionPlans from "./SubscriptionPlans.jsx";
import CompaniesBillingTable from "./CompaniesBillingTable.jsx";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin.jsx";

const BillingAndSubscription = () => {
  const [isdropdown, setDropdown] = useState(false);
  return (
    <SidebarLayoutAdmin>
      <div>
        <div className="flex justify-between p-4 bg-gray-100 border-b border-gray-300 bg-box-dark">
          <h1>Subscription and billing</h1>
          <div>
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              onClick={() => setDropdown(!isdropdown)}
            >
              Export ▼
            </button>
          </div>
        </div>

        {isdropdown && (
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
        <Filter></Filter>
        <CompaniesBillingTable></CompaniesBillingTable>
        <SubscriptionPlans></SubscriptionPlans>
      </div>
    </SidebarLayoutAdmin>
  );
};

export default BillingAndSubscription;
