import React, { useState } from "react";

// Sample data
const initialCompanies = [
  {
    id: 1,
    name: "Acme Inc.",
    plan: "Pro Plan",
    status: "Paid",
    nextBilling: "2025-06-01",
    amount: 100,
  },
  {
    id: 2,
    name: "Globex Corp.",
    plan: "Basic Plan",
    status: "Pending",
    nextBilling: "2025-05-15",
    amount: 10,
  },
  {
    id: 3,
    name: "Soylent Ltd.",
    plan: "Enterprise Plan",
    status: "Failed",
    nextBilling: "2025-05-10",
    amount: 200,
  },
];

const CompaniesBillingTable = () => {
  const [companies, setCompanies] = useState(initialCompanies);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 2;

  const [modal, setModal] = useState({ open: false, type: "", company: null });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortedData = [...companies].sort((a, b) => {
    if (!sortField) return 0;
    const valueA = a[sortField];
    const valueB = b[sortField];
    return sortOrder === "asc"
      ? valueA > valueB
        ? 1
        : -1
      : valueA < valueB
      ? 1
      : -1;
  });

  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentData = sortedData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(companies.length / rowsPerPage);

  const openModal = (type, company) => setModal({ open: true, type, company });
  const closeModal = () => setModal({ open: false, type: "", company: null });

  return (
    <div className="p-6 max-w-6xl mx-auto ">
      <h2 className="text-xl font-bold mb-4">Companies & Billing</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border rounded shadow bg-box-dark">
          <thead className="bg-gray-200 bg-box-dark">
            <tr>
              {["name", "plan", "status", "nextBilling", "amount"].map(
                (field) => (
                  <th
                    key={field}
                    onClick={() => handleSort(field)}
                    className="px-4 py-2 cursor-pointer text-left text-sm font-medium"
                  >
                    {field === "name" && "Company Name"}
                    {field === "plan" && "Assigned Plan"}
                    {field === "status" && "Payment Status"}
                    {field === "nextBilling" && "Next Billing Date"}
                    {field === "amount" && "Amount"}
                    {sortField === field
                      ? sortOrder === "asc"
                        ? " ↑"
                        : " ↓"
                      : ""}
                  </th>
                )
              )}
              <th className="px-4 py-2 text-left text-sm font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {currentData.map((company) => (
              <tr key={company.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{company.name}</td>
                <td className="px-4 py-2">{company.plan}</td>
                <td className="px-4 py-2">
                  <span
                    className={`text-sm px-2 py-1 rounded-full font-medium ${
                      company.status === "Paid"
                        ? "bg-green-100 text-green-700"
                        : company.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {company.status}
                  </span>
                </td>
                <td className="px-4 py-2">{company.nextBilling}</td>
                <td className="px-4 py-2">${company.amount}</td>
                <td className="px-4 py-2 space-x-2 text-sm">
                  <button
                    onClick={() => openModal("assign", company)}
                    className="text-blue-600 hover:underline"
                  >
                    Assign
                  </button>
                  <button
                    onClick={() => openModal("invoice", company)}
                    className="text-purple-600 hover:underline"
                  >
                    Invoice
                  </button>
                  <button
                    onClick={() => openModal("history", company)}
                    className="text-gray-600 hover:underline"
                  >
                    History
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4 text-sm">
          <div>
            Page {currentPage} of {totalPages}
          </div>
          <div className="space-x-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-4">
              {modal.type === "assign" &&
                `Assign/Change Plan for ${modal.company.name}`}
              {modal.type === "invoice" && `Invoice for ${modal.company.name}`}
              {modal.type === "history" &&
                `Payment History of ${modal.company.name}`}
            </h3>
            <p className="text-sm text-gray-600">
              This is a placeholder modal. You can implement actual form/data
              display here.
            </p>
            <div className="mt-4 flex justify-end">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompaniesBillingTable;
