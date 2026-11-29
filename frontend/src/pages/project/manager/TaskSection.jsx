import React, { useEffect, useState } from "react";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import EditTask from "./EditTask";
import { useNavigate } from "react-router-dom";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import { Pencil, Trash, Trash2, X } from "lucide-react";
import Select from "react-select";

const TaskSection = () => {
  const navigate = useNavigate();
  const [initialTasks, setInitialTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    projectName: "All Projects",
    assignee: "All Employees",
    status: "All Statuses",
    priority: "All Priorities",
  });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // New state for edit task modal
  const [showEditTask, setShowEditTask] = useState(false);
  const [taskForm, setTaskForm] = useState({
    name: "",
    assignedTo: [],
    labels: [],
    status: "To Do",
    priority: "Medium",
    dueDate: "",
  });

  useEffect(() => {
    fetchTasks();
  }, [currentPage]);

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstanceManager.get(
        `/project/get-all-tasks?page=${currentPage}&limit=${pageSize}`
      );
      setInitialTasks(response.data.tasks || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      await axiosInstanceManager.put(`/project/update-task-status/${taskId}`, {
        status: newStatus,
      });
      setInitialTasks((prev) =>
        prev.map((task) =>
          task._id === taskId ? { ...task, status: newStatus } : task
        )
      );

      notifySuccess("task status updated");
    } catch (error) {
      notifyError("Failed to update status");
    }
  };

  const confirmDeleteTask = (task) => {
    setSelectedTask(task);
    setDeleteModalOpen(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await axiosInstanceManager.delete(`/project/delete-task/${taskId}`);
      setInitialTasks((prev) => prev.filter((task) => task._id !== taskId));
    } catch {
      notifyError("Failed to delete task");
    }
  };

  // New functions for edit task modal
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTaskForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      name: task.title,
      assignedTo: task.assignedTo || [],
      labels: task.labels || [],
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      projectId: task.project?._id || task.projectId,
    });
    setShowEditTask(true);
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    try {
      const formattedTaskForm = {
        ...taskForm,
        assignedTo: taskForm.assignedTo.map((assignee) => ({
          _id: assignee._id || assignee,
          model: assignee.model || "Onboarding",
        })),
      };

      await axiosInstanceManager.put(
        `/project/${taskForm.projectId}/task/${editingTask._id}`,
        formattedTaskForm,
        { withCredentials: true }
      );

      await fetchTasks(); // ✅ Force page to re-render with updated data
      notifySuccess("Task updated successfully");

      setShowEditTask(false);
      setEditingTask(null);
      setTaskForm({
        name: "",
        assignedTo: [],
        status: "To Do",
        priority: "Medium",
        dueDate: "",
        labels: [],
      });
    } catch (error) {
      notifyError("Failed to update task");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "To Do":
        return "bg-yellow-600";
      case "In Progress":
        return "bg-blue-600";
      case "Done":
        return "bg-green-600";
      default:
        return "bg-gray-600";
    }
  };

  const handlePriorityUpdate = async (taskId, newPriority) => {
    try {
      await axiosInstanceManager.put(
        `/project/update-task-priority/${taskId}`,
        {
          priority: newPriority,
        }
      );
      setInitialTasks((prev) =>
        prev.map((task) =>
          task._id === taskId ? { ...task, priority: newPriority } : task
        )
      );
      notifySuccess("Task priority updated");
    } catch (error) {
      notifyError("Failed to update priority");
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Critical":
        return "bg-red-600";
      case "High":
        return "bg-purple-600";
      case "Medium":
        return "bg-orange-600";
      case "Low":
        return "bg-green-700";
      default:
        return "bg-gray-600";
    }
  };

  const uniqueValues = (key) => {
    if (key === "assignee") {
      return [
        "All Employees",
        ...new Set(
          initialTasks.flatMap((task) =>
            task.assignedTo?.map((a) => a.name?.trim())
          )
        ),
      ];
    }
    return [
      "All Projects",
      ...new Set(initialTasks.map((task) => task[key]?.trim()).filter(Boolean)),
    ];
  };

  const filteredTasks = initialTasks.filter((task) => {
    const matchesSearch =
      task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedTo?.some((a) =>
        a.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );

    return (
      matchesSearch &&
      (filters.projectName === "All Projects" ||
        task.projectName === filters.projectName) &&
      (filters.assignee === "All Employees" ||
        task.assignedTo?.some((a) => a.name === filters.assignee)) &&
      (filters.status === "All Statuses" || task.status === filters.status) &&
      (filters.priority === "All Priorities" ||
        task.priority === filters.priority)
    );
  });

  const clearFilters = () => {
    setFilters({
      projectName: "All Projects",
      assignee: "All Employees",
      status: "All Statuses",
      priority: "All Priorities",
    });
    setSearchTerm("");
  };

  // Options for the edit modal
  const labelOptions = [
    { value: "Feature", label: "Feature" },
    { value: "Bug", label: "Bug" },
    { value: "Epic", label: "Epic" },
    { value: "Story", label: "Story" },
    { value: "Research", label: "Research" },
    { value: "Tech Task", label: "Tech Task" },
  ];

  // Get unique assignees from all tasks for the edit modal
  const allAssignees = initialTasks.flatMap(
    (task) =>
      task.assignedTo?.map((assignee) => ({
        value: assignee._id,
        label: assignee.name,
        model: assignee.model || "Onboarding",
      })) || []
  );

  const uniqueAssignees = allAssignees.filter(
    (assignee, index, self) =>
      index === self.findIndex((a) => a.value === assignee.value)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-12 w-12 border-b-2 border-blue-600 rounded-full" />
      </div>
    );
  }

  return (
    <section>
      {/* Filters and Search */}
      {/* Table and Pagination similar to your original code */}
      <section className="mt-12">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold">Team Tasks</h2>
            {error && (
              <div className="bg-red-600 text-white px-3 py-1 rounded text-sm">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            {/* Search Bar */}
            <div className="relative flex-1 min-w-64">
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-800 text-white p-2 pl-8 rounded text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <svg
                className="absolute left-2 top-2.5 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <select
                className="bg-gray-800 text-white p-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-32"
                value={filters.projectName}
                onChange={(e) =>
                  setFilters({ ...filters, projectName: e.target.value })
                }
              >
                {uniqueValues("projectName").map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <select
                className="bg-gray-800 text-white p-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-32"
                value={filters.assignee}
                onChange={(e) =>
                  setFilters({ ...filters, assignee: e.target.value })
                }
              >
                {uniqueValues("assignee").map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <select
                className="bg-gray-800 text-white p-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-32"
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
              >
                {uniqueValues("status").map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                className="bg-gray-800 text-white p-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-32"
                value={filters.priority}
                onChange={(e) =>
                  setFilters({ ...filters, priority: e.target.value })
                }
              >
                {uniqueValues("priority").map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <button
                onClick={clearFilters}
                className="bg-gray-700 text-white px-3 py-2 rounded text-sm hover:bg-gray-600 transition-colors duration-200 whitespace-nowrap"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Task Count */}
          <div className="text-sm text-gray-400">
            Showing {filteredTasks.length} of {initialTasks.length} tasks
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg shadow-lg">
          <table className="w-full bg-gray-900 text-white">
            <thead className="bg-gray-800 text-sm uppercase text-gray-300">
              <tr>
                <th className="p-3 text-left w-1/4">Task Name</th>
                <th className="p-3 text-left w-1/6">Project</th>
                <th className="p-3 text-left w-1/6">Assignee</th>
                <th className="p-3 text-left w-1/6">Due Date</th>
                <th className="p-3 text-left w-1/6">Status</th>
                <th className="p-3 text-left w-1/6">Priority</th>
                <th className="p-3 text-left w-1/6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length ? (
                filteredTasks.map((task) => (
                  <tr
                    key={task._id}
                    className="border-t border-gray-800 hover:bg-gray-800 transition-colors duration-200 "
                  >
                    <td
                      className="p-3 font-medium truncate "
                      // onClick={() =>
                      //   // navigate("/manager/task-details", { state: { task } })
                      // }
                    >
                      {task?.title}
                    </td>
                    <td className="p-3 truncate">{task?.projectName}</td>
                    <td className="p-3">
                      <div className="flex items-center">
                        {task.assignedTo.slice(0, 3).map((assignee, index) => (
                          <div
                            key={assignee._id}
                            className="relative w-8 h-8 rounded-full border-2 border-white dark:border-gray-900 -ml-2 first:ml-0"
                            title={assignee.name}
                            style={{ zIndex: 40 - index }}
                          >
                            <img
                              src={assignee.profileImage || "/photo4.png"}
                              alt={assignee.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          </div>
                        ))}

                        {task.assignedTo.length > 3 && (
                          <div
                            className="w-8 h-8 rounded-full bg-gray-700 text-white text-xs flex items-center justify-center font-semibold -ml-2"
                            title={task.assignedTo
                              .slice(3)
                              .map((a) => a.name)
                              .join(", ")}
                          >
                            +{task.assignedTo.length - 3}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                          new Date(task.dueDate) < new Date() &&
                          task.status !== "Completed"
                            ? "bg-red-600"
                            : "bg-gray-700"
                        }`}
                      >
                        {task.dueDate || "Not Declared"}
                      </span>
                    </td>
                    <td className="p-3">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleStatusUpdate(task._id, e.target.value)
                        }
                        className={`px-2 py-1 rounded-full text-xs text-white border-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(
                          task.status
                        )}`}
                      >
                        <option className="bg-gray-500" value="To Do">
                          To Do
                        </option>
                        <option className="bg-gray-500" value="In Progress">
                          In Progress
                        </option>

                        <option className="bg-gray-500" value="Done">
                          Done
                        </option>
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        value={task.priority}
                        onChange={(e) =>
                          handlePriorityUpdate(task._id, e.target.value)
                        }
                        className={`px-2 py-1 rounded-full text-xs text-white border-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        <option className="bg-gray-500" value="Critical">
                          Critical
                        </option>
                        <option className="bg-gray-500" value="High">
                          High
                        </option>
                        <option className="bg-gray-500" value="Medium">
                          Medium
                        </option>
                        <option className="bg-gray-500" value="Low">
                          Low
                        </option>
                      </select>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          className="text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors duration-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTask(task);
                          }}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDeleteTask(task);
                          }}
                          className="text-sm text-red-400 hover:text-red-300 hover:underline transition-colors duration-200"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center p-8 text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        className="w-12 h-12 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                        />
                      </svg>
                      <p className="text-lg font-medium">No tasks found</p>
                      <p className="text-sm">
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="bg-gray-700 px-3 py-1 rounded text-white disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-white text-sm justify-center m-2">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="bg-gray-700 px-3 py-1 rounded text-white disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>

      {/* Edit Task Modal */}
      {showEditTask && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-lg text-white shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Edit Task
              </h3>
              <button
                onClick={() => {
                  setShowEditTask(false);
                  setEditingTask(null);
                }}
                className="text-gray-400 hover:text-white transition-colors duration-200"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Task Title
                </label>
                <input
                  type="text"
                  placeholder="Enter task title..."
                  className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  value={taskForm.name}
                  onChange={handleInputChange}
                  name="name"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Priority
                  </label>
                  <select
                    value={taskForm.priority}
                    onChange={handleInputChange}
                    name="priority"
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
                    value={taskForm.status}
                    onChange={handleInputChange}
                    name="status"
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
                  value={taskForm.dueDate}
                  onChange={handleInputChange}
                  name="dueDate"
                  className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              {/* Labels Multiselect */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Labels
                </label>
                <Select
                  isMulti={true} // ✅ Enable multiselect
                  options={labelOptions}
                  value={taskForm.labels.map((label) => ({
                    value: label,
                    label: label,
                  }))}
                  onChange={(selectedOptions) =>
                    setTaskForm({
                      ...taskForm,
                      labels: selectedOptions
                        ? selectedOptions.map((opt) => opt.value)
                        : [],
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

              {/* Assignee Multiselect */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Assignees
                </label>
                <Select
                  isMulti
                  options={uniqueAssignees}
                  value={taskForm.assignedTo.map((assignee) => {
                    const full = uniqueAssignees.find(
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
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-6 py-3 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  Update Task
                </button>
                <button
                  onClick={() => {
                    setShowEditTask(false);
                    setEditingTask(null);
                  }}
                  type="button"
                  className="px-6 py-3 rounded-xl text-gray-300 hover:text-white border border-gray-600 hover:border-gray-500 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* delete task model  */}
      {deleteModalOpen && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center">
          <div className="bg-gray-800 p-6 rounded-xl text-white w-full max-w-md shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Delete Task</h2>
            <p className="mb-6">
              Are you sure you want to delete{" "}
              <strong>{selectedTask.title}</strong>?
            </p>
            <div className="flex justify-end gap-4">
              <button
                className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded"
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
                onClick={async () => {
                  try {
                    await axiosInstanceManager.delete(
                      `/project/delete-task/${selectedTask._id}`
                    );
                    setInitialTasks((prev) =>
                      prev.filter((task) => task._id !== selectedTask._id)
                    );
                    notifySuccess("Task deleted successfully");
                  } catch {
                    notifyError("Failed to delete task");
                  } finally {
                    setDeleteModalOpen(false);
                    setSelectedTask(null);
                  }
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default TaskSection;
