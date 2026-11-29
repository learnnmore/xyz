import React, { useState } from "react";
import CompanyModal from "./CompanyModal";
import { MdNavigateNext } from "react-icons/md";
import { GrFormPrevious } from "react-icons/gr";

const mockData = [
  {
    id: 1,
    name: "Acme Corp",
    email: "info@acme.com",
    contact: "John Doe",
    plan: "Premium",
    status: "Active",
    logo: "https://via.placeholder.com/60",
    createdAt: "2024-03-01",
  },
  {
    id: 2,
    name: "Beta Inc",
    email: "contact@beta.com",
    contact: "Jane Smith",
    plan: "Basic",
    status: "Pending",
    logo: "https://via.placeholder.com/60",
    createdAt: "2024-03-05",
  },
];

const CompanyTable = () => {
  const [data, setData] = useState(mockData);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const pageSize = 5;
  const totalPages = Math.ceil(data.length / pageSize);

  const paginatedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const openModal = (company, edit = false) => {
    setSelectedCompany(company);
    setIsEditMode(edit);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedCompany(null);
    setShowModal(false);
  };

  const handleSave = (updatedCompany) => {
    setData((prevData) =>
      prevData.map((company) =>
        company.id === updatedCompany.id ? updatedCompany : company
      )
    );
    closeModal();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white shadow-sm rounded-md border max-width-container">
      <table className="w-full table-auto text-sm text-left text-gray-700">
        <thead className="bg-gray-100 text-gray-800 uppercase text-xs">
          <tr>
            <th className="px-4 py-2">Company Name</th>
            <th className="px-4 py-2">Email</th>
            <th className="px-4 py-2">Contact Person</th>
            <th className="px-4 py-2">Plan</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((company) => (
            <tr key={company.id} className="border-t">
              <td className="px-4 py-2">{company.name}</td>
              <td className="px-4 py-2">{company.email}</td>
              <td className="px-4 py-2">{company.contact}</td>
              <td className="px-4 py-2">{company.plan}</td>
              <td className="px-4 py-2">{company.status}</td>
              <td className="px-4 py-2 space-x-2">
                <button
                  className="text-blue-500 hover:underline"
                  onClick={() => openModal(company, false)} // View mode
                >
                  View
                </button>
                <button
                  className="text-yellow-500 hover:underline"
                  onClick={() => openModal(company, true)} // Edit mode
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between items-center mt-4">
        <span className="text-sm text-gray-600">
          Page {currentPage} of {totalPages}
        </span>
        <div className="space-x-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50"
          >
            <GrFormPrevious />
          </button>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50"
          >
            <MdNavigateNext />
          </button>
        </div>
      </div>

      {showModal && (
        <CompanyModal
          company={selectedCompany}
          onClose={closeModal}
          isEdit={isEditMode}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default CompanyTable;
