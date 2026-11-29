import React, { useState } from "react";

const AddProjectModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    manager: "",
    department: "",
    startDate: "",
    endDate: "",
    status: "In Progress",
    progress: 0,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Creating project:", formData);
    onClose(); // Close after submit for now
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-xl">
        <h2 className="text-xl font-semibold mb-4">Add New Project</h2>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Project Name"
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
          />
          <input
            name="manager"
            value={formData.manager}
            onChange={handleChange}
            required
            placeholder="Manager Name"
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
          />
          <input
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
            placeholder="Department"
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
          />
          <div className="flex gap-4">
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className="w-1/2 p-2 bg-gray-800 border border-gray-700 rounded"
            />
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className="w-1/2 p-2 bg-gray-800 border border-gray-700 rounded"
            />
          </div>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
          >
            <option>In Progress</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>
          <div>
            <label className="block text-gray-400 mb-1">Progress: {formData.progress}%</label>
            <input
              type="range"
              name="progress"
              min="0"
              max="100"
              value={formData.progress}
              onChange={handleChange}
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-600 rounded hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProjectModal;
