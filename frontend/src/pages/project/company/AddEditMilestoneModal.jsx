import React, { useState, useEffect } from "react";

const AddEditMilestoneModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    project: "",
    assignee: "",
    dueDate: "",
    status: "Pending",
    priority: "Medium",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        id: null,
        name: "",
        project: "",
        assignee: "",
        dueDate: "",
        status: "Pending",
        priority: "Medium",
      });
    }
  }, [initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-900 text-white p-6 rounded-lg w-96"
      >
        <h3 className="text-xl font-semibold mb-4">
          {formData.id ? "Edit Milestone" : "Add Milestone"}
        </h3>

        <label className="block mb-2">
          Task Name
          <input
            required
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-gray-800"
          />
        </label>

        <label className="block mb-2">
          Project
          <input
            required
            type="text"
            name="project"
            value={formData.project}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-gray-800"
          />
        </label>

        <label className="block mb-2">
          Assignee
          <input
            required
            type="text"
            name="assignee"
            value={formData.assignee}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-gray-800"
          />
        </label>

        <label className="block mb-2">
          Due Date
          <input
            required
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-gray-800"
          />
        </label>

        <label className="block mb-2">
          Status
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-gray-800"
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </label>

        <label className="block mb-4">
          Priority
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-gray-800"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>

        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEditMilestoneModal;
