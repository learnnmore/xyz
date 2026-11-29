import React, { useState } from "react";
import Select from "react-select";
import { X } from "lucide-react";
import { motion } from "framer-motion";

const TaskCreationModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  project, 
  sprintId,
  editingTask = null 
}) => {
  const [taskForm, setTaskForm] = useState({
    name: editingTask?.title || "",
    description: editingTask?.description || "",
    assignedTo: editingTask?.assignedTo || [],
    labels: editingTask?.labels || [],
    status: editingTask?.status || "To Do",
    priority: editingTask?.priority || "Medium",
    dueDate: editingTask?.dueDate || "",
  });

  const labelOptions = [
    { value: "Feature", label: "Feature" },
    { value: "Bug", label: "Bug" },
    { value: "Epic", label: "Epic" },
    { value: "Story", label: "Story" },
    { value: "Research", label: "Research" },
    { value: "Tech Task", label: "Tech Task" },
  ];

  const managerOption = {
    value: project?.manager?._id,
    label: project?.manager?.name,
    model: "Manager",
  };

  const teamMemberOptions = [
    managerOption,
    ...(project?.teamMembers?.map((member) => ({
      value: member._id,
      label: member?.jobInfo?.name,
      model: "Onboarding",
    })) || []),
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const formattedTaskForm = {
      ...taskForm,
      assignedTo: taskForm.assignedTo.map((assignee) => ({
        _id: assignee._id || assignee,
        model: assignee.model || (assignee === project?.manager?._id ? "Manager" : "Onboarding"),
      })),
      sprintId,
    };
    onSubmit(formattedTaskForm);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTaskForm((prev) => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-lg text-white shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {editingTask ? "Edit Task" : "Add New Task"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors duration-200"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Task Title
            </label>
            <input
              type="text"
              name="name"
              placeholder="Enter task title..."
              className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              value={taskForm.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              name="description"
              placeholder="Enter task description..."
              className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              rows="3"
              value={taskForm.description}
              onChange={handleInputChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Priority
              </label>
              <select
                name="priority"
                value={taskForm.priority}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <select
                name="status"
                value={taskForm.status}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option>To Do</option>
                <option>In Progress</option>
                <option>Done</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Due Date
            </label>
            <input
              type="date"
              name="dueDate"
              value={taskForm.dueDate}
              onChange={handleInputChange}
              className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Labels
            </label>
            <Select
              isMulti
              options={labelOptions}
              value={labelOptions.filter((opt) => taskForm.labels.includes(opt.value))}
              onChange={(selectedOptions) =>
                setTaskForm({
                  ...taskForm,
                  labels: selectedOptions ? selectedOptions.map((opt) => opt.value) : [],
                })
              }
              className="react-select-container"
              classNamePrefix="react-select"
              placeholder="Select labels..."
              styles={{
                control: (base) => ({
                  ...base,
                  backgroundColor: "#374151",
                  borderColor: "#4B5563",
                  borderRadius: "12px",
                  minHeight: "48px",
                  boxShadow: "none",
                  "&:hover": {
                    borderColor: "#60A5FA",
                  },
                }),
                menu: (base) => ({
                  ...base,
                  backgroundColor: "#374151",
                  border: "1px solid #4B5563",
                  borderRadius: "12px",
                  boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
                }),
                option: (base, { isFocused, isSelected }) => ({
                  ...base,
                  backgroundColor: isSelected
                    ? "#60A5FA"
                    : isFocused
                    ? "#4B5563"
                    : "#374151",
                  color: "white",
                  "&:hover": {
                    backgroundColor: isSelected ? "#60A5FA" : "#4B5563",
                  },
                }),
                multiValue: (base) => ({
                  ...base,
                  backgroundColor: "#4B5563",
                  borderRadius: "8px",
                }),
                multiValueLabel: (base) => ({
                  ...base,
                  color: "white",
                }),
                multiValueRemove: (base) => ({
                  ...base,
                  color: "#9CA3AF",
                  "&:hover": {
                    backgroundColor: "#EF4444",
                    color: "white",
                  },
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#9CA3AF",
                }),
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Assignees
            </label>
            <Select
              isMulti
              options={teamMemberOptions}
              value={taskForm.assignedTo.map((assignee) => {
                const full = teamMemberOptions.find(
                  (opt) => opt.value === assignee._id
                );
                return full ? { ...full, model: assignee.model } : null;
              })}
              onChange={(selectedOptions) =>
                setTaskForm({
                  ...taskForm,
                  assignedTo: selectedOptions.map((opt) => ({
                    _id: opt.value,
                    model: opt.model,
                  })),
                })
              }
              className="react-select-container"
              classNamePrefix="react-select"
              placeholder="Select team members..."
              styles={{
                control: (base) => ({
                  ...base,
                  backgroundColor: "#374151",
                  borderColor: "#4B5563",
                  borderRadius: "12px",
                  minHeight: "48px",
                  boxShadow: "none",
                  "&:hover": {
                    borderColor: "#60A5FA",
                  },
                }),
                menu: (base) => ({
                  ...base,
                  backgroundColor: "#374151",
                  border: "1px solid #4B5563",
                  borderRadius: "12px",
                  boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
                }),
                option: (base, { isFocused, isSelected }) => ({
                  ...base,
                  backgroundColor: isSelected
                    ? "#60A5FA"
                    : isFocused
                    ? "#4B5563"
                    : "#374151",
                  color: "white",
                  "&:hover": {
                    backgroundColor: isSelected ? "#60A5FA" : "#4B5563",
                  },
                }),
                multiValue: (base) => ({
                  ...base,
                  backgroundColor: "#4B5563",
                  borderRadius: "8px",
                }),
                multiValueLabel: (base) => ({
                  ...base,
                  color: "white",
                }),
                multiValueRemove: (base) => ({
                  ...base,
                  color: "#9CA3AF",
                  "&:hover": {
                    backgroundColor: "#EF4444",
                    color: "white",
                  },
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#9CA3AF",
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "white",
                }),
              }}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              {editingTask ? "Update Task" : "Create Task"}
            </button>
            <button
              onClick={onClose}
              type="button"
              className="px-6 py-3 rounded-xl text-gray-300 hover:text-white border border-gray-600 hover:border-gray-500 transition-all duration-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default TaskCreationModal; 