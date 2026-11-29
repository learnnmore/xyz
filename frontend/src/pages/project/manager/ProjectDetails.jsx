import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import Select from "react-select";
import { useLocation } from "react-router-dom";
import axiosInstanceManager from "@/components/ui/reusable/axiosInstanceManager";
import {
  BadgeCheck,
  CalendarDays,
  FileText,
  Users,
  ClipboardList,
  Plus,
  X,
  Clock,
  AlertCircle,
  CheckCircle,
  Pause,
  Play,
  Edit,
} from "lucide-react";
import SidebarLayout from "../../layout/SidebarLayout";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";

const statusColors = {
  assign: "bg-amber-500 text-amber-900",
  "In Progress": "bg-blue-500 text-blue-900",
  "On Hold": "bg-orange-500 text-orange-900",
  Completed: "bg-emerald-500 text-emerald-900",
  Cancelled: "bg-red-500 text-red-900",
};

const priorityColors = {
  Low: "bg-gray-500 text-gray-900",
  Medium: "bg-yellow-500 text-yellow-900",
  High: "bg-orange-500 text-orange-900",
  Critical: "bg-red-500 text-red-900",
};

const statusIcons = {
  "To Do": <Clock size={14} />,
  "In Progress": <Play size={14} />,
  "On Hold": <Pause size={14} />,
  Done: <CheckCircle size={14} />,
  Completed: <CheckCircle size={14} />,
};

const ProjectDetails = () => {
  const { state } = useLocation();
  const project = state?.project;

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [allProjectDocuments, setAllProjectDocuments] = useState([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);

  const [showAddTask, setShowAddTask] = useState(false);
  const [showEditTask, setShowEditTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    name: "",
    assignedTo: [],
    labels: [],
    status: "To Do",
    priority: "Medium",
    dueDate: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTaskForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLabelsChange = (e) => {
    const selectedLabels = Array.from(
      e.target.selectedOptions,
      (opt) => opt.value
    );
    setTaskForm((prev) => ({ ...prev, labels: selectedLabels }));
  };

  const handleAssignedToChange = (e) => {
    const selectedMembers = Array.from(
      e.target.selectedOptions,
      (opt) => opt.value
    );
    setTaskForm((prev) => ({ ...prev, assignedTo: selectedMembers }));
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
    });
    setShowEditTask(true);
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    try {
      // Ensure assignedTo has the correct structure
      const formattedTaskForm = {
        ...taskForm,
        assignedTo: taskForm.assignedTo.map((assignee) => ({
          _id: assignee._id || assignee,
          model:
            assignee.model ||
            (assignee === project.manager._id ? "Manager" : "Onboarding"),
        })),
      };

      const res = await axiosInstanceManager.put(
        `/project/${project._id}/task/${editingTask._id}`,
        formattedTaskForm,
        { withCredentials: true }
      );

      setTasks((prev) =>
        prev.map((task) =>
          task._id === editingTask._id ? res.data.task : task
        )
      );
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

  const labelOptions = [
    { value: "Feature", label: "Feature" },
    { value: "Bug", label: "Bug" },
    { value: "Epic", label: "Epic" },
    { value: "Story", label: "Story" },
    { value: "Research", label: "Research" },
    { value: "Tech Task", label: "Tech Task" },
  ];

  const managerOption = {
    value: project.manager._id,
    label: project.manager.name,
    model: "Manager",
  };

  const teamMemberOptions = [
    managerOption,
    ...(project.teamMembers?.map((member) => ({
      value: member._id,
      label: member?.jobInfo?.name,
      model: "Onboarding",
    })) || []),
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Ensure assignedTo has the correct structure
      const formattedTaskForm = {
        ...taskForm,
        assignedTo: taskForm.assignedTo.map((assignee) => ({
          _id: assignee._id || assignee,
          model:
            assignee.model ||
            (assignee === project.manager._id ? "Manager" : "Onboarding"),
        })),
      };

      console.log(formattedTaskForm);
      const res = await axiosInstanceManager.post(
        `/project/${project._id}/add-task`,
        formattedTaskForm,
        { withCredentials: true }
      );

      setTasks((prev) => [...prev, res.data.task]); //backend response
      notifySuccess("task created successfully");

      setShowAddTask(false);
      setTaskForm({
        name: "",
        assignedTo: [],
        status: "To Do",
        priority: "Medium",
        dueDate: "",
        labels: [],
      });
    } catch (error) {
      notifyError("Failed to add task:");
    }
  };

  useEffect(() => {
    const fetchTasks = async () => {
      if (!project?.works?.length) return setLoadingTasks(false);

      try {
        const res = await axiosInstanceManager.post(
          "/project/works/bulk",
          {
            workIds: project.works,
          },
          { withCredentials: true }
        );

        setTasks(res.data.works);
      } catch (error) {
        console.error("Error fetching tasks in bulk:", error);
      } finally {
        setLoadingTasks(false);
      }
    };

    const fetchAllProjectDocuments = async () => {
      if (!project?.works?.length) return setLoadingDocuments(false);

      setLoadingDocuments(true);
      try {
        // Fetch all documents from all tasks
        const allDocs = [];

        for (const task of project.works) {
          try {
            const res = await axiosInstanceManager.get(
              `/project/work/${task}`,
              { withCredentials: true }
            );

            if (res.data.work?.documents?.length > 0) {
              // Add task information to each document
              const docsWithTaskInfo = res.data.work.documents.map((doc) => ({
                ...doc,
                taskTitle: res.data.work.title,
                taskId: res.data.work._id,
                uploadedBy: res.data.work.uploadedBy || res.data.work.createdBy,
              }));
              allDocs.push(...docsWithTaskInfo);
            }
          } catch (error) {
            console.error(`Error fetching documents for task ${task}:`, error);
          }
        }

        setAllProjectDocuments(allDocs);
      } catch (error) {
        console.error("Error fetching project documents:", error);
      } finally {
        setLoadingDocuments(false);
      }
    };

    fetchTasks();
    fetchAllProjectDocuments();
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-8 rounded-2xl shadow-2xl text-white text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-red-400" />
          <h2 className="text-xl font-semibold mb-2">No Project Data Found</h2>
          <p className="text-gray-400">
            Please navigate back to select a project.
          </p>
        </div>
      </div>
    );
  }

  return (
    <SidebarLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-800/80 to-gray-900/80 backdrop-blur-sm border border-gray-700/50 p-8 rounded-2xl shadow-2xl mb-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <Link
                  to="/manager-project/project-analytics"
                  state={{ project, tasks }}
                >
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent hover:from-blue-400 hover:to-purple-400 transition-all duration-300 cursor-pointer">
                    {project.name}
                  </h1>
                </Link>
                <p className="text-gray-300 mt-3 text-lg leading-relaxed">
                  {project.description ||
                    "No description provided for this project."}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-4 py-2 rounded-full text-sm font-bold shadow-lg ${
                    statusColors[project.status]
                  }`}
                >
                  {project.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <Users size={20} className="text-blue-400" />
                  <span className="text-gray-400 font-medium">Strategist</span>
                </div>
                <p className="text-white font-semibold">
                  {project.manager?.name}
                </p>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <BadgeCheck size={20} className="text-green-400" />
                  <span className="text-gray-400 font-medium">
                    Associate Strategist
                  </span>
                </div>
                <p className="text-white font-semibold">
                  {project.teamLeader?.jobInfo?.name || "No Team Leader"}
                </p>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 p-4 rounded-xl">
                <div className="flex items-center gap-3 mb-2">
                  <CalendarDays size={20} className="text-purple-400" />
                  <span className="text-gray-400 font-medium">Timeline</span>
                </div>
                <p className="text-white font-semibold">
                  {project.startDate?.slice(0, 10) || "Not Declared"} -{" "}
                  {project.endDate?.slice(0, 10) || "Not Declared"}
                </p>
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 p-6 rounded-2xl shadow-xl mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-3 text-white">
              <Users size={24} className="text-blue-400" />
              Team Members
            </h2>
            <div className="bg-gray-900/50 border border-gray-700/50 p-6 rounded-xl">
              {project.teamMembers?.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {project.teamMembers.map((member, i) => (
                    <Link
                      key={i}
                      to="/manager-project/assignee-profile"
                      state={{
                        assignee: member,
                        project,
                        tasks: tasks.filter((task) =>
                          task.assignedTo.some(
                            (assignee) => assignee._id === member._id
                          )
                        ),
                      }}
                      className="bg-gradient-to-br from-gray-700 to-gray-800 border border-gray-600 p-4 rounded-xl hover:from-gray-600 hover:to-gray-700 hover:border-gray-500 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      <div className="text-center">
                        <img
                          src={member?.profileImage?.url || "/photo4.png"}
                          className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                        />
                        <p className="text-white font-medium text-sm truncate">
                          {member?.jobInfo?.name}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users size={48} className="mx-auto mb-4 text-gray-500" />
                  <p className="text-gray-400 text-lg">
                    No team members assigned yet.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Documents */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 p-6 rounded-2xl shadow-xl mb-8">
            <Link
              to="/manager-project/project-documents"
              state={{ project, allProjectDocuments }}
            >
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-3 text-white hover:text-blue-400 transition-colors duration-300 cursor-pointer">
                <FileText size={24} className="text-green-400" />
                Documents ({allProjectDocuments.length})
              </h2>
            </Link>
            <div className="bg-gray-900/50 border border-gray-700/50 p-6 rounded-xl">
              {loadingDocuments ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-400 mx-auto mb-4"></div>
                  <p className="text-gray-400 text-lg">Loading documents...</p>
                </div>
              ) : allProjectDocuments.length > 0 ? (
                <div className="grid gap-3">
                  {allProjectDocuments.slice(0, 5).map((doc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-gray-800/50 p-3 rounded-lg border border-gray-700/50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText
                          size={16}
                          className="text-green-400 flex-shrink-0"
                        />
                        <div>
                          <span className="text-gray-300 font-medium">
                            {doc?.name || `Document ${i + 1}`}
                          </span>
                          <p className="text-gray-500 text-sm">
                            From: {doc.taskTitle}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-400 text-xs">
                          {doc.uploadedBy?.name || "Unknown"}
                        </p>
                      </div>
                    </div>
                  ))}
                  {allProjectDocuments.length > 5 && (
                    <div className="text-center pt-4">
                      <p className="text-gray-400 text-sm">
                        +{allProjectDocuments.length - 5} more documents
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText size={48} className="mx-auto mb-4 text-gray-500" />
                  <p className="text-gray-400 text-lg">
                    No documents uploaded yet.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Tasks */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 p-6 rounded-2xl shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
                <ClipboardList size={24} className="text-purple-400" />
                Tasks
              </h2>
              <button
                onClick={() => setShowAddTask(true)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <Plus size={18} />
                Add Task
              </button>
            </div>

            {loadingTasks ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p className="text-gray-400 text-lg">Loading tasks...</p>
              </div>
            ) : tasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tasks.map((task, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-br from-gray-700 to-gray-800 border border-gray-600 p-6 rounded-xl hover:from-gray-600 hover:to-gray-700 hover:border-gray-500 transition-all duration-300 transform hover:scale-105 shadow-lg group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <Link
                        to="/manager-project/task-details"
                        state={{ task }}
                        className="flex-1"
                      >
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors duration-300 line-clamp-2">
                          {task.title}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleEditTask(task);
                          }}
                          className="p-1 text-gray-400 hover:text-blue-400 transition-colors duration-200"
                        >
                          <Edit size={16} />
                        </button>
                        {statusIcons[task.status]}
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${
                            priorityColors[task.priority] ||
                            priorityColors.Medium
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                    </div>

                    <Link
                      to="/manager-project/task-details"
                      state={{ task }}
                      className="block"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">Status:</span>
                          <span className="text-white font-medium">
                            {task.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <CalendarDays size={14} className="text-gray-400" />
                          <span className="text-gray-400">Due:</span>
                          <span className="text-white font-medium">
                            {task.dueDate}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <Users size={14} className="text-gray-400" />
                          <span className="text-gray-400">Assigned:</span>
                          <span className="text-white font-medium truncate">
                            {task.assignedTo
                              ?.map((a) => a?.jobInfo?.name)
                              .join(", ") || "Unassigned"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ClipboardList
                  size={48}
                  className="mx-auto mb-4 text-gray-500"
                />
                <p className="text-gray-400 text-lg mb-4">
                  No tasks assigned yet.
                </p>
                <button
                  onClick={() => setShowAddTask(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2 mx-auto shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Plus size={18} />
                  Create First Task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4 py-0">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-lg text-white shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Add New Task
              </h3>
              <button
                onClick={() => setShowAddTask(false)}
                className="text-gray-400 hover:text-white transition-colors duration-200 hover:cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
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
                  <label className="block text-sm font-medium text-gray-300 mb-1">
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
                  <label className="block text-sm font-medium text-gray-300 mb-1">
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
                <label className="block text-sm font-medium text-gray-300 mb-1">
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
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Labels
                </label>
                <Select
                  isMulti={true}
                  options={labelOptions}
                  value={labelOptions.filter((opt) =>
                    taskForm.labels.includes(opt.value)
                  )}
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
                <label className="block text-sm font-medium text-gray-300 mb-1">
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
                  className="react-select-container "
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
                      maxHeight: "100px",
                      overflowY: "auto",
                      zIndex: 1000,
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

              <div className="flex gap-4 ">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  Create Task
                </button>
                <button
                  onClick={() => setShowAddTask(false)}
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
                  isMulti={true}
                  options={labelOptions}
                  value={labelOptions.filter((opt) =>
                    taskForm.labels.includes(opt.value)
                  )}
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
    </SidebarLayout>
  );
};

export default ProjectDetails;
