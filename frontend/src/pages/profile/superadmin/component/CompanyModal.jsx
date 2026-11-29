import React, { useState, useEffect } from "react";

const CompanyModal = ({ company, onClose, isEdit = false, onSave }) => {
  const [formData, setFormData] = useState(company);

  useEffect(() => {
    setFormData(company);
  }, [company]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };
  if (!company) return null;

  return (
    <div>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
        <div className="bg-white rounded-lg p-6 w-[90%] max-w-md shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">
              {isEdit ? "Edit Company" : "Company Details"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-red-500"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2">
            <img src={company.logo} alt="logo" className="w-16 h-16 rounded" />
            {["name", "email", "contact", "plan", "status"].map((field) => (
              <div key={field}>
                <label className="font-semibold capitalize">{field}:</label>
                {isEdit ? (
                  <input
                    type="text"
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    className="w-full px-2 py-1 mt-1 border rounded"
                  />
                ) : (
                  <p>{company[field]}</p>
                )}
              </div>
            ))}
            <p>
              <strong>Created At:</strong> {company.createdAt}
            </p>
          </div>

          {isEdit && (
            <div className="mt-4 text-right flex gap-2">
              <button
                onClick={() => onSuspend(company.id)}
                className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
              >
                Suspend
              </button>
              <button
                onClick={() => onDelete(company.id)}
                className="bg-red-400 text-white px-3 py-1 rounded hover:bg-red-500"
              >
                Delete
              </button>
              <button
                onClick={() => onApprove(company.id)}
                className="bg-green-400 text-white px-3 py-1 rounded hover:bg-green-500"
              >
                Approve
              </button>
              <button
                onClick={handleSave}
                className="bg-blue-400 text-white px-4 py-1 rounded hover:bg-blue-600"
              >
                Save
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyModal;
