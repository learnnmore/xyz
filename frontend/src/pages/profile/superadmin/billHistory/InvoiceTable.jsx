import React, { useEffect, useState } from "react";
import InvoiceModel from "./InvoiceModel";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";

const InvoiceTable = () => {
  const [data, setData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [showModel, setShowModel] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const itemsPerPage = 5;

  useEffect(() => {
  async function fetchPaymentData() {
    try {
      const { data } = await axiosInstance.get("/payment/all-payment-info");
      setData(data.paymentInfos); 
    } catch (error) {
      console.error("Failed to fetch payment info:", error);
    }
  }

  fetchPaymentData();
}, []);

  const sortBy = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    const sorted = [...data].sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      if (key === "amount") {
        return direction === "asc" ? valA - valB : valB - valA;
      } else if (key === "dateIssued") {
        return direction === "asc"
          ? new Date(valA) - new Date(valB)
          : new Date(valB) - new Date(valA);
      } else {
        return direction === "asc"
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      }
    });
    setData(sorted);
  };

  const paginatedData = data.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openModel = (invoice) => {
    setSelectedInvoice(invoice);
    setShowModel(true);
  };
  const closeModel = () => {
    setShowModel(false);
    setSelectedInvoice(null);
  };
  const totalPages = Math.ceil(data.length / itemsPerPage);

  console.log(paginatedData)

  return (
    <div className="bg-box-dark text-white p-6 rounded shadow max-w-7xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Invoices</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border border-gray-200">
          <thead className="bg-gray-600">
            <tr>
              {[
                "Invoice No.",
                "Company Name",
                "Plan Name",
                "Billing Date",
                "Amount",
                "Payment Status",
                // "Payment Method",
                "Date Issued",
                "Actions",
              ].map((col, idx) => (
                <th
                  key={idx}
                  className="px-4 py-2 border-b cursor-pointer"
                  onClick={() =>
                    ["Amount", "Date Issued"].includes(col)
                      ? sortBy(col === "Amount" ? "amount" : "dateIssued")
                      : null
                  }
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((invoice, index) => (
              <tr key={index} className="border-t">
                <td className="px-4 py-2">{invoice.invoiceNumber}</td>
                <td className="px-4 py-2">{invoice.companyId.name}</td>
                <td className="px-4 py-2">{invoice.planId.planName}</td>
                <td className="px-4 py-2">{new Date(invoice.paymentDate).toLocaleDateString()}</td>
                <td className="px-4 py-2">${invoice.amount}</td>
                <td className="px-4 py-2">
                  <span
                    className="px-2 py-1 rounded text-white text-xs"
                  >
                    {invoice.status}
                  </span>
                </td>
                {/* <td className="px-4 py-2">{invoice.paymentMethod}</td> */}
                <td className="px-4 py-2">
                  {new Date(invoice.nextBillingDate).toLocaleDateString()}
                </td>
                <td className="px-4 py-2 space-x-2">
                  <button
                    onClick={() => openModel(invoice)}
                    className="text-blue-600 hover:underline"
                  >
                    View
                  </button>
                  <button className="text-gray-600 hover:underline">PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <p className="text-sm text-gray-600">
          Page {currentPage} of {totalPages}
        </p>
        <div className="space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
      <InvoiceModel
        isOpen={showModel}
        onClose={closeModel}
        invoice={selectedInvoice}
      />
    </div>
  );
};

export default InvoiceTable