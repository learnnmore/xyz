import React from "react";
import Filter from "../userManagement/Filter";
import InvoiceTable from "./InvoiceTable";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";

const BillingHeader = () => {
  return (
    <SidebarLayoutAdmin>
      <div className="h-screen ">
        <div className="flex flex-col md:flex-row md:items-center justify-between px-4 py-6 border-b border-gray-200 bg-sidebar-dark">
          {/* Title */}
          <h1 className="text-2xl font-semibold text-white">
            Invoices & Billing History
          </h1>

          {/* Action Buttons */}
          <div className="mt-4 md:mt-0 flex flex-col md:flex-row gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition">
              Download All Invoices
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-900 text-sm font-medium rounded hover:bg-gray-200 transition">
              Update Payment Method
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-900 text-sm font-medium rounded hover:bg-gray-200 transition">
              Billing Settings
            </button>
          </div>
        </div>
        <Filter></Filter>
        <InvoiceTable></InvoiceTable>
      </div>
    </SidebarLayoutAdmin>
  );
};

export default BillingHeader;
