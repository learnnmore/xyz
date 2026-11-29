import React, { useState } from "react";

const AdminModal = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Support");
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required.";
    if (!email.trim()) {
      newErrors.email = "Email is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const newAdmin = {
      name,
      email,
      role,
      status: "Active",
    };
    onSave(newAdmin);
    onClose();

    setName("");
    setEmail("");
    setRole("Support");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="border p-4 w-full max-w-md rounded-2xl shadow-2xl mb-4 bg-gradient-to-br from-black via-gray-700 to-black border-gray-700 text-white p-6">
        <h2 className="text-xl font-semibold mb-4">Add Admin</h2>

        <label className="block mb-2 text-sm font-medium text-gray-200">
          Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full mb-4 p-2 border border-gray-300 rounded"
        />

        <label className="block mb-2 text-sm font-medium text-gray-200">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 p-2 border border-gray-300 rounded"
        />

        <label className="block mb-2 text-sm font-medium text-gray-200">
          Role
        </label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full mb-4 p-2 border border-gray-200 rounded"
        >
          <option>Super Admin</option>
          <option>Support</option>
          <option>Billing</option>
        </select>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Add Admin
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminModal;
