import React, { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";

const COLORS = [
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884d8",
  "#FF6699",
  "#00BFFF",
];

const AssigneeProfile = () => {
  const { state } = useLocation();
  const { assignee, project, tasks = [] } = state || {};
  const navigate = useNavigate();

  const statusList = ["To Do", "In Progress", "Done"];

  if (!assignee || !project)
    return <div className="text-white p-6">No assignee data.</div>;

  // ✅ Use useMemo so it doesn't re-trigger useEffect unnecessarily
  const assignedTasks = useMemo(() => {
    return tasks.filter((task) =>
      task.assignedTo?.some((t) => t._id === assignee._id)
    );
  }, [tasks, assignee._id]);

  const [kanbanTasks, setKanbanTasks] = useState({
    "To Do": [],
    "In Progress": [],
    Done: [],
  });

  // Add expandable state for each status column
  const [expandedStatus, setExpandedStatus] = useState({
    "To Do": true,
    "In Progress": true,
    Done: true,
  });

  // Add search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [tasksPerPage, setTasksPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState({
    "To Do": 1,
    "In Progress": 1,
    Done: 1,
  });

  // Sprint functionality states
  const [sprints, setSprints] = useState([]);
  const [selectedSprint, setSelectedSprint] = useState("All");
  const [showSprintModal, setShowSprintModal] = useState(false);
  const [newSprint, setNewSprint] = useState({
    name: "",
    startDate: "",
    endDate: "",
    status: "planned",
  });

  // Task assignment modal states
  const [showTaskAssignmentModal, setShowTaskAssignmentModal] = useState(false);
  const [selectedTaskForAssignment, setSelectedTaskForAssignment] =
    useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch sprints from backend
  useEffect(() => {
    const fetchSprints = async () => {
      try {
        setLoading(true);
        console.log("Fetching sprints for project:", project._id);
        const response = await axiosInstanceManager.get(
          `/sprint/project/${project._id}`
        );
        console.log("Sprint response:", response.data);
        console.log("Sprints array:", response.data.sprints);
        console.log("Sprints length:", response.data.sprints?.length);
        
        if (response.data.sprints && Array.isArray(response.data.sprints)) {
          setSprints(response.data.sprints);
          console.log("Sprints set successfully:", response.data.sprints.length);
        } else {
          console.warn("No sprints array in response or invalid format");
          setSprints([]);
        }
      } catch (error) {
        console.error("Error fetching sprints:", error);
        console.error("Error details:", error.response?.data || error.message);
        setSprints([]);
      } finally {
        setLoading(false);
      }
    };

    if (project?._id) {
      fetchSprints();
    }
  }, [project?._id]);

  // Monitor sprints state changes
  useEffect(() => {
    console.log("Sprints state updated:", sprints);
    console.log("Sprints length in state:", sprints?.length);
  }, [sprints]);

  useEffect(() => {
    const grouped = {
      "To Do": [],
      "In Progress": [],
      Done: [],
    };
    assignedTasks.forEach((task) => {
      if (grouped[task.status]) grouped[task.status].push(task);
    });
    setKanbanTasks(grouped);
  }, [assignedTasks]);

  // Filter tasks based on search, priority, and sprint
  const filteredTasks = useMemo(() => {
    const filtered = {};
    statusList.forEach((status) => {
      filtered[status] =
        kanbanTasks[status]?.filter((task) => {
          const matchesSearch =
            searchTerm === "" ||
            task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchTerm.toLowerCase());

          const matchesPriority =
            priorityFilter === "All" || task.priority === priorityFilter;

          const matchesSprint =
            selectedSprint === "All" || task.sprintId === selectedSprint;

          return matchesSearch && matchesPriority && matchesSprint;
        }) || [];
    });
    return filtered;
  }, [kanbanTasks, searchTerm, priorityFilter, selectedSprint]);

  // Paginate tasks for each status
  const paginatedTasks = useMemo(() => {
    const paginated = {};
    statusList.forEach((status) => {
      if (tasksPerPage === -1) {
        // Show all tasks
        paginated[status] = filteredTasks[status] || [];
      } else {
        const startIndex = (currentPage[status] - 1) * tasksPerPage;
        const endIndex = startIndex + tasksPerPage;
        paginated[status] =
          filteredTasks[status]?.slice(startIndex, endIndex) || [];
      }
    });
    return paginated;
  }, [filteredTasks, currentPage, tasksPerPage]);

  // Calculate total pages for each status
  const totalPages = useMemo(() => {
    const pages = {};
    statusList.forEach((status) => {
      if (tasksPerPage === -1) {
        pages[status] = 1; // Only one page when showing all
      } else {
        pages[status] = Math.ceil(
          (filteredTasks[status]?.length || 0) / tasksPerPage
        );
      }
    });
    return pages;
  }, [filteredTasks, tasksPerPage]);

  // Sprint management functions
  const handleCreateSprint = async () => {
    if (!newSprint.name || !newSprint.startDate || !newSprint.endDate) {
      alert("Please fill in all required fields");
      return;
    }

    console.log(newSprint, project._id);
    try {
      setLoading(true);
      const response = await axiosInstanceManager.post(
        "/sprint/create",
        {
          name: newSprint.name,
          projectId: project._id,
          startDate: newSprint.startDate,
          endDate: newSprint.endDate,
          description: newSprint.description,
          status: newSprint.status,
        },
        { withCredentials: true }
      );
      console.log(response);

      setSprints((prev) => [...prev, response.data.sprint]);
      setNewSprint({ name: "", startDate: "", endDate: "", status: "planned" });
      setShowSprintModal(false);
    } catch (error) {
      console.error("Error creating sprint:", error);
      alert("Failed to create sprint");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSprint = async (sprintId) => {
    if (!window.confirm("Are you sure you want to delete this sprint? This action cannot be undone.")) {
      return;
    }

    try {
      setLoading(true);
      await axiosInstanceManager.delete(`/sprint/${sprintId}`);
      
      // Remove sprint from local state
      setSprints((prev) => prev.filter((sprint) => sprint._id !== sprintId));
      
      // Update tasks that were assigned to this sprint
      const updatedTasks = assignedTasks.map((task) =>
        task.sprintId === sprintId ? { ...task, sprintId: null } : task
      );

      const grouped = {
        "To Do": [],
        "In Progress": [],
        Done: [],
      };
      updatedTasks.forEach((task) => {
        if (grouped[task.status]) grouped[task.status].push(task);
      });
      setKanbanTasks(grouped);

      alert("Sprint deleted successfully!");
    } catch (error) {
      console.error("Error deleting sprint:", error);
      alert("Failed to delete sprint");
    } finally {
      setLoading(false);
    }
  };

  const getCurrentSprint = () => {
    const today = new Date();
    return sprints.find((sprint) => {
      const start = new Date(sprint.startDate);
      const end = new Date(sprint.endDate);
      return today >= start && today <= end && sprint.status === "active";
    });
  };

  const getSprintProgress = (sprintId) => {
    const sprintTasks = assignedTasks.filter(
      (task) => task.sprintId === sprintId
    );
    if (sprintTasks.length === 0) return 0;

    const completedTasks = sprintTasks.filter((task) => task.status === "Done");
    return Math.round((completedTasks.length / sprintTasks.length) * 100);
  };

  // Task assignment function
  const handleAssignTaskToSprint = async (taskId, sprintId) => {
    try {
      setLoading(true);

      if (sprintId) {
        // Assign task to sprint
        await axiosInstanceManager.post("/sprint/assign-work", {
          workId: taskId,
          sprintId: sprintId,
        });
      } else {
        // Remove task from sprint
        await axiosInstanceManager.post("/sprint/remove-work", {
          workId: taskId,
          sprintId: selectedTaskForAssignment.sprintId,
        });
      }

      // Update local state
      const updatedTasks = assignedTasks.map((task) =>
        task._id === taskId ? { ...task, sprintId: sprintId || null } : task
      );

      const grouped = {
        "To Do": [],
        "In Progress": [],
        Done: [],
      };
      updatedTasks.forEach((task) => {
        if (grouped[task.status]) grouped[task.status].push(task);
      });
      setKanbanTasks(grouped);

      setShowTaskAssignmentModal(false);
      setSelectedTaskForAssignment(null);
    } catch (error) {
      console.error("Error assigning task to sprint:", error);
      alert("Failed to assign task to sprint");
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    console.log("Drag and drop event:", {
      draggableId,
      source: source.droppableId,
      destination: destination.droppableId,
    });

    // Optimistically update the UI
    const sourceList = Array.from(kanbanTasks[source.droppableId]);
    const [movedTask] = sourceList.splice(source.index, 1);
    movedTask.status = destination.droppableId;
    const destList = Array.from(kanbanTasks[destination.droppableId]);
    destList.splice(destination.index, 0, movedTask);

    setKanbanTasks((prev) => ({
      ...prev,
      [source.droppableId]: sourceList,
      [destination.droppableId]: destList,
    }));

    // Update the assignedTasks array as well
    const updatedAssignedTasks = assignedTasks.map((task) =>
      task._id === draggableId
        ? { ...task, status: destination.droppableId }
        : task
    );

    // Make API call to persist the change using the correct endpoint
    try {
      console.log("Making API call to update task status:", {
        url: `/project/update-task-status/${draggableId}`,
        data: { status: destination.droppableId },
      });

      const response = await axiosInstanceManager.put(
        `/project/update-task-status/${draggableId}`,
        {
          status: destination.droppableId,
        }
      );

      console.log("API response:", response.data);
      console.log("Task status updated successfully!");
    } catch (err) {
      console.error("Failed to update task status:", err);
      console.error("Error response:", err.response?.data);
      console.error("Error status:", err.response?.status);
      
      // Revert the optimistic update on error
      const revertedSourceList = Array.from(kanbanTasks[destination.droppableId]);
      const [revertedTask] = revertedSourceList.splice(destination.index, 1);
      revertedTask.status = source.droppableId;
      const revertedDestList = Array.from(kanbanTasks[source.droppableId]);
      revertedDestList.splice(source.index, 0, revertedTask);

      setKanbanTasks((prev) => ({
        ...prev,
        [source.droppableId]: revertedDestList,
        [destination.droppableId]: revertedSourceList,
      }));

      // Show user-friendly error message
      alert(`Failed to update task status: ${err.response?.data?.message || err.message}`);
    }
  };

  // Toggle expand/collapse for status columns
  const toggleStatusExpand = (status) => {
    setExpandedStatus((prev) => ({
      ...prev,
      [status]: !prev[status],
    }));
  };

  // Handle page change
  const handlePageChange = (status, page) => {
    setCurrentPage((prev) => ({
      ...prev,
      [status]: page,
    }));
  };

  // Reset pagination when search/filter changes
  useEffect(() => {
    setCurrentPage({
      "To Do": 1,
      "In Progress": 1,
      Done: 1,
    });
  }, [searchTerm, priorityFilter]);

  const completedTasks = assignedTasks.filter((t) => t.status === "Done");
  const inProgressTasks = assignedTasks.filter(
    (t) => t.status === "In Progress"
  );

  const labelCount = {};
  assignedTasks.forEach((task) => {
    task.labels?.forEach((label) => {
      labelCount[label] = (labelCount[label] || 0) + 1;
    });
  });

  const labelChartData = Object.entries(labelCount).map(([label, count]) => ({
    name: label,
    value: count,
  }));

  const recentComments = assignedTasks
    .flatMap(
      (task) =>
        task.comments?.filter((c) => c.byOnboarding?._id === assignee._id) || []
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <SidebarLayout>
      <div className="p-6 text-white max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-6 bg-gray-800 p-6 rounded-xl shadow-lg mb-6">
          <img
            src={assignee?.profileImage?.url || "/placeholder-profile.jpg"}
            alt="Profile"
            className="w-24 h-24 rounded-full object-cover border-4 border-gray-700"
          />
          <div>
            <h1 className="text-3xl font-bold mb-1">
              {assignee?.jobInfo?.name || "Unnamed"}
            </h1>
            <p className="text-gray-400">
              Role: {assignee?.jobInfo?.designation || "Team Member"}
            </p>
            <p className="text-gray-400">
              Email: {assignee?.jobInfo?.email || "Not available"}
            </p>
          </div>
        </div>

        {/* Task Summary */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <SummaryCard title="Total Tasks" value={assignedTasks.length} />
          <SummaryCard
            title="Completed"
            value={completedTasks.length}
            color="text-green-400"
          />
          <SummaryCard
            title="In Progress"
            value={inProgressTasks.length}
            color="text-yellow-400"
          />
        </div>

        {/* Label Chart */}
        {labelChartData.length > 0 && (
          <div className="bg-gray-800 p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold mb-4">
              🏷️ Task Label Breakdown
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={labelChartData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {labelChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Kanban View */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-md mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <h2 className="text-xl font-semibold">
              📋 Assigned Tasks (Kanban View)
            </h2>

            {/* Search and Filter Controls */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              {/* Search Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none w-full sm:w-64"
                />
                <span className="absolute right-3 top-2.5 text-gray-400">
                  🔍
                </span>
              </div>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              {/* Sprint Filter */}
              <select
                value={selectedSprint}
                onChange={(e) => setSelectedSprint(e.target.value)}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Sprints</option>
                {sprints.map((sprint) => (
                  <option key={sprint._id} value={sprint._id}>
                    {sprint.name} ({sprint.status})
                  </option>
                ))}
              </select>

              {/* Tasks Per Page */}
              <select
                value={tasksPerPage}
                onChange={(e) => setTasksPerPage(Number(e.target.value))}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
                <option value={-1}>Show All</option>
              </select>
            </div>
          </div>

          {/* Sprint Overview */}
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-white">
                🏃 Sprint Overview
              </h3>
              <button
                onClick={() => setShowSprintModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
              >
                + New Sprint
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {console.log("Rendering sprints:", sprints)}
              {sprints && sprints.length > 0 ? (
                sprints.map((sprint) => {
                  console.log("Rendering sprint:", sprint);
                  return (
                    <div
                      key={sprint._id}
                      className="bg-gray-800 p-3 rounded border border-gray-600"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-white">{sprint.name}</h4>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            sprint.status === "active"
                              ? "bg-green-600 text-white"
                              : sprint.status === "completed"
                              ? "bg-blue-600 text-white"
                              : "bg-gray-600 text-white"
                          }`}
                        >
                          {sprint.status}
                        </span>
                      </div>

                      <div className="text-xs text-gray-400 mb-2">
                        <div>
                          {new Date(sprint.startDate).toLocaleDateString()} -{" "}
                          {new Date(sprint.endDate).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="mb-2">
                        <div className="flex justify-between text-xs text-gray-300 mb-1">
                          <span>Progress</span>
                          <span>{getSprintProgress(sprint._id)}%</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${getSprintProgress(sprint._id)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="text-xs text-gray-400">
                        {
                          assignedTasks.filter(
                            (task) => task.sprintId === sprint._id
                          ).length
                        }{" "}
                        tasks assigned
                      </div>

                      {/* Delete Sprint Button */}
                      <div className="mt-2">
                        <button
                          onClick={() => handleDeleteSprint(sprint._id)}
                          disabled={loading}
                          className="w-full text-xs bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white px-2 py-1 rounded transition-colors"
                        >
                          {loading ? "Deleting..." : "🗑️ Delete Sprint"}
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">🏃</div>
                  <p className="text-sm">No sprints found</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Create your first sprint to get started
                  </p>
                </div>
              )}
            </div>

            {getCurrentSprint() && (
              <div className="mt-3 p-3 bg-green-900/20 border border-green-600/30 rounded">
                <div className="flex items-center gap-2">
                  <span className="text-green-400">⚡</span>
                  <span className="text-green-300 font-medium">
                    Current Sprint: {getCurrentSprint().name}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Task Count Summary */}
          <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-300">
            {statusList.map((status) => (
              <div key={status} className="flex items-center gap-2">
                <span className="font-medium">{status}:</span>
                <span className="bg-gray-700 px-2 py-1 rounded">
                  {filteredTasks[status]?.length || 0} tasks
                </span>
                {totalPages[status] > 1 && (
                  <span className="text-gray-400">
                    (Page {currentPage[status]} of {totalPages[status]})
                  </span>
                )}
              </div>
            ))}
          </div>

          <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {statusList.map((status) => (
                <Droppable droppableId={status} key={status}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="bg-gray-900 rounded-lg p-4 min-h-[200px] border border-gray-700 transition-all duration-300"
                    >
                      {/* Header with Toggle Button */}
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-white">
                          {status}
                        </h3>
                        <button
                          onClick={() => toggleStatusExpand(status)}
                          className="text-sm text-gray-300 hover:text-white transition-colors"
                        >
                          {expandedStatus[status] ? "−" : "+"}
                        </button>
                      </div>

                      {/* Tasks List (conditionally rendered) */}
                      {expandedStatus[status] && (
                        <>
                          {paginatedTasks[status]?.map((task, index) => (
                            <Draggable
                              key={task._id}
                              draggableId={task._id}
                              index={index}
                            >
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  onClick={() =>
                                    navigate("/manager-project/task-details", {
                                      state: { task, project },
                                    })
                                  }
                                  className="bg-gray-700 p-3 rounded mb-3 shadow-sm cursor-pointer hover:bg-gray-600 transition-all duration-200 border border-gray-600 hover:border-gray-500"
                                >
                                  {/* Title & Status */}
                                  <div className="flex justify-between items-start mb-2">
                                    <span className="block font-medium text-white text-sm leading-tight">
                                      {task.title}
                                    </span>
                                    <span className="text-xs bg-gray-600 text-white px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                                      {task.status}
                                    </span>
                                  </div>

                                  {/* Priority Badge */}
                                  {task.priority && (
                                    <div className="mb-2">
                                      <span
                                        className={`text-xs px-2 py-0.5 rounded-full ${
                                          task.priority === "High"
                                            ? "bg-red-600 text-white"
                                            : task.priority === "Medium"
                                            ? "bg-yellow-600 text-white"
                                            : "bg-green-600 text-white"
                                        }`}
                                      >
                                        {task.priority}
                                      </span>
                                    </div>
                                  )}

                                  {/* Sprint Badge */}
                                  {task.sprintId && (
                                    <div className="mb-2">
                                      {(() => {
                                        const sprint = sprints.find(
                                          (s) => s._id === task.sprintId
                                        );
                                        return sprint ? (
                                          <span
                                            className={`text-xs px-2 py-0.5 rounded-full ${
                                              sprint.status === "active"
                                                ? "bg-purple-600 text-white"
                                                : sprint.status === "completed"
                                                ? "bg-blue-600 text-white"
                                                : "bg-gray-600 text-white"
                                            }`}
                                          >
                                            🏃 {sprint.name}
                                          </span>
                                        ) : null;
                                      })()}
                                    </div>
                                  )}

                                  {/* Assign to Sprint Button */}
                                  <div className="mb-2">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedTaskForAssignment(task);
                                        setShowTaskAssignmentModal(true);
                                      }}
                                      className="text-xs bg-gray-600 hover:bg-gray-500 text-white px-2 py-1 rounded"
                                    >
                                      {task.sprintId
                                        ? "Change Sprint"
                                        : "Assign to Sprint"}
                                    </button>
                                  </div>

                                  {/* Progress Bar */}
                                  <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
                                    <div
                                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                                      style={{
                                        width: `${task.progress || 0}%`,
                                      }}
                                    ></div>
                                  </div>

                                  {/* Task Info */}
                                  <div className="text-xs text-gray-400 space-y-1">
                                    <div className="flex justify-between">
                                      <span>
                                        🗨️ {task.comments?.length || 0} comments
                                      </span>
                                      <span>
                                        📎{" "}
                                        {task.comments?.reduce(
                                          (acc, c) =>
                                            acc + (c.attachments?.length || 0),
                                          0
                                        )}{" "}
                                        attachments
                                      </span>
                                    </div>
                                    {task.dueDate && (
                                      <div className="flex justify-between">
                                        <span>
                                          📅 Due:{" "}
                                          {new Date(
                                            task.dueDate
                                          ).toLocaleDateString()}
                                        </span>
                                      </div>
                                    )}
                                    {task.subtasks?.length > 0 && (
                                      <div className="flex justify-between">
                                        <span>
                                          ✅{" "}
                                          {
                                            task.subtasks.filter(
                                              (st) => st.done
                                            ).length
                                          }
                                          /{task.subtasks.length} subtasks
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  {/* Drag Handle Indicator */}
                                  <div className="flex justify-center mt-2">
                                    <div className="w-8 h-1 bg-gray-500 rounded-full opacity-50"></div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </>
                      )}

                      {/* Empty State */}
                      {expandedStatus[status] &&
                        paginatedTasks[status]?.length === 0 && (
                          <div className="text-center py-8 text-gray-500">
                            <div className="text-4xl mb-2">📭</div>
                            <p className="text-sm">No tasks in {status}</p>
                          </div>
                        )}

                      {/* Pagination Controls */}
                      {expandedStatus[status] && totalPages[status] > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t border-gray-700">
                          <button
                            onClick={() =>
                              handlePageChange(status, currentPage[status] - 1)
                            }
                            disabled={currentPage[status] === 1}
                            className="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            ←
                          </button>

                          <div className="flex gap-1">
                            {Array.from(
                              { length: Math.min(5, totalPages[status]) },
                              (_, i) => {
                                let pageNum;
                                if (totalPages[status] <= 5) {
                                  pageNum = i + 1;
                                } else if (currentPage[status] <= 3) {
                                  pageNum = i + 1;
                                } else if (
                                  currentPage[status] >=
                                  totalPages[status] - 2
                                ) {
                                  pageNum = totalPages[status] - 4 + i;
                                } else {
                                  pageNum = currentPage[status] - 2 + i;
                                }

                                return (
                                  <button
                                    key={pageNum}
                                    onClick={() =>
                                      handlePageChange(status, pageNum)
                                    }
                                    className={`px-3 py-1 text-sm rounded ${
                                      currentPage[status] === pageNum
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-700 text-white hover:bg-gray-600"
                                    }`}
                                  >
                                    {pageNum}
                                  </button>
                                );
                              }
                            )}
                          </div>

                          <button
                            onClick={() =>
                              handlePageChange(status, currentPage[status] + 1)
                            }
                            disabled={
                              currentPage[status] === totalPages[status]
                            }
                            className="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              ))}
            </div>
          </DragDropContext>
        </div>

        {/* Comments */}
        <div className="bg-gray-900 p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">🕒 Recent Comments</h2>
          {recentComments.length > 0 ? (
            <ul className="space-y-3">
              {recentComments.map((comment, index) => {
                // Local state for each comment's reply input, attachment, and mention
                const [reply, setReply] = React.useState("");
                const [showReplyBox, setShowReplyBox] = React.useState(false);
                const [attachments, setAttachments] = React.useState([]);
                const [showMentionDropdown, setShowMentionDropdown] =
                  React.useState(false);
                const [mentionFilter, setMentionFilter] = React.useState("");
                // Assume comment.task contains the task object for this comment
                const taskMembers = project?.teamMembers || [];

                // Handler for submitting a reply (replace with your actual logic)
                const handleReplySubmit = (e) => {
                  e.preventDefault();
                  // TODO: Replace with actual API call or logic to add comment reply
                  alert(
                    `Reply to comment: ${reply}\nAttachments: ${attachments.length}`
                  );
                  setReply("");
                  setShowReplyBox(false);
                  setAttachments([]);
                  setShowMentionDropdown(false);
                  setMentionFilter("");
                };

                const handleAttachmentChange = (e) => {
                  setAttachments(Array.from(e.target.files));
                };

                const handleReplyChange = (e) => {
                  const value = e.target.value;
                  setReply(value);

                  const lastAtSymbol = value.lastIndexOf("@");

                  if (lastAtSymbol !== -1) {
                    const afterAt = value.slice(lastAtSymbol + 1);
                    const spaceIndex = afterAt.indexOf(" ");

                    if (spaceIndex !== -1) {
                      // There's a space after @ — cancel dropdown
                      setShowMentionDropdown(false);
                      setMentionFilter("");
                    } else {
                      // Show dropdown, even if afterAt is empty
                      setShowMentionDropdown(true);
                      setMentionFilter(afterAt); // Can be an empty string
                    }
                  } else {
                    setShowMentionDropdown(false);
                    setMentionFilter("");
                  }
                };

                const handleMentionSelect = (member) => {
                  const lastAtSymbol = reply.lastIndexOf("@");
                  const beforeAt = reply.slice(0, lastAtSymbol);
                  const afterMention = reply.slice(
                    lastAtSymbol + mentionFilter.length + 1
                  );
                  const newReply = `${beforeAt}@${
                    member.jobInfo.name || member.email
                  } ${afterMention}`;

                  setReply(newReply);
                  setShowMentionDropdown(false);
                  setMentionFilter("");
                };

                const filteredMembers = mentionFilter
                  ? taskMembers.filter((member) =>
                      (member.jobInfo?.name || member.email || "")
                        .toLowerCase()
                        .includes(mentionFilter.toLowerCase())
                    )
                  : taskMembers;

                return (
                  <li
                    key={index}
                    className="bg-sidebar-dark border border-gray-600 p-3 rounded-lg"
                  >
                    <p className="text-sm text-gray-300">
                      {new Date(comment.createdAt).toLocaleString()}
                    </p>
                    <p className="text-white mt-1">{comment.text}</p>
                    {comment.attachments?.length > 0 && (
                      <button
                        onClick={() =>
                          navigate("/view-documents", {
                            state: {
                              title: "Comment Attachment",
                              files: comment.attachments,
                            },
                          })
                        }
                        className="text-sm text-blue-400 hover:text-blue-300 mt-2"
                      >
                        📎 {comment.attachments.length} Attachment
                        {comment.attachments.length > 1 ? "s" : ""}
                      </button>
                    )}
                    <div className="mt-2">
                      <button
                        className="text-xs text-blue-300 hover:text-blue-400 border-blue-200 hover:cursor-pointer border px-2 py-1 rounded-md"
                        onClick={() => setShowReplyBox((prev) => !prev)}
                      >
                        💬 Comment
                      </button>
                      {showReplyBox && (
                        <form
                          className="mt-2 flex flex-col gap-2"
                          onSubmit={handleReplySubmit}
                        >
                          <div className="relative">
                            <textarea
                              className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600"
                              rows={2}
                              placeholder="Write a comment... (use @ to mention someone)"
                              value={reply}
                              onChange={handleReplyChange}
                              required
                            />
                            {showMentionDropdown && taskMembers.length > 0 && (
                              <div className="absolute top-full left-0 right-0 bg-gray-800 border border-gray-600 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                                {filteredMembers.length > 0 ? (
                                  filteredMembers.map((member) => (
                                    <button
                                      key={member._id}
                                      type="button"
                                      className="w-full text-left px-3 py-2 hover:bg-gray-700 text-white text-sm flex items-center gap-2"
                                      onClick={() =>
                                        handleMentionSelect(member)
                                      }
                                    >
                                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs">
                                        {(member.jobInfo.name ||
                                          member.email ||
                                          "?")[0].toUpperCase()}
                                      </div>
                                      <span>
                                        {member.jobInfo.name || member.email}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-3 py-2 text-gray-400 text-sm">
                                    No members found
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          {/* Attachment input */}
                          <input
                            type="file"
                            multiple
                            className="w-full text-xs text-gray-300"
                            onChange={handleAttachmentChange}
                          />
                          {attachments.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-1">
                              {attachments.map((file, i) => (
                                <span
                                  key={i}
                                  className="bg-gray-700 text-xs px-2 py-1 rounded text-blue-200"
                                >
                                  {file.name}
                                </span>
                              ))}
                              {/* If user typed '@all', show a visual indicator that all members will be mentioned */}
                              {reply.trim().endsWith("@all") && (
                                <span className="bg-green-700 text-xs px-2 py-1 rounded text-green-200 ml-2">
                                  All members will be mentioned
                                </span>
                              )}
                            </div>
                          )}
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                            >
                              Post
                            </button>
                            <button
                              type="button"
                              className="text-xs text-gray-400 border p-2 rounded-md hover:border-gray-300"
                              onClick={() => {
                                setShowReplyBox(false);
                                setShowMentionDropdown(false);
                                setMentionFilter("");
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-400">
              No recent comments by this assignee.
            </p>
          )}
        </div>
      </div>

      {/* Sprint Creation Modal */}
      {showSprintModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-white">
              Create New Sprint
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCreateSprint();
              }}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Sprint Name *
                  </label>
                  <input
                    type="text"
                    value={newSprint.name}
                    onChange={(e) =>
                      setNewSprint((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600 focus:border-blue-500 focus:outline-none"
                    placeholder="e.g., Sprint 3 - User Authentication"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={newSprint.startDate}
                    onChange={(e) =>
                      setNewSprint((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600 focus:border-blue-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={newSprint.endDate}
                    onChange={(e) =>
                      setNewSprint((prev) => ({
                        ...prev,
                        endDate: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600 focus:border-blue-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Status
                  </label>
                  <select
                    value={newSprint.status}
                    onChange={(e) =>
                      setNewSprint((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="planned">Planned</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
                >
                  Create Sprint
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSprintModal(false);
                    setNewSprint({
                      name: "",
                      startDate: "",
                      endDate: "",
                      status: "planned",
                    });
                  }}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Assignment Modal */}
      {showTaskAssignmentModal && selectedTaskForAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-white">
              Assign Task to Sprint
            </h3>

            <div className="mb-4">
              <p className="text-gray-300 mb-2">
                <strong>Task:</strong> {selectedTaskForAssignment.title}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Sprint
                </label>
                <select
                  onChange={(e) =>
                    handleAssignTaskToSprint(
                      selectedTaskForAssignment._id,
                      e.target.value
                    )
                  }
                  className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">No Sprint</option>
                  {sprints.map((sprint) => (
                    <option key={sprint._id} value={sprint._id}>
                      {sprint.name} ({sprint.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowTaskAssignmentModal(false);
                  setSelectedTaskForAssignment(null);
                }}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
};

const SummaryCard = ({ title, value, color = "text-white" }) => (
  <div className="bg-gray-700 p-4 rounded text-center">
    <h3 className="text-sm text-gray-300">{title}</h3>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
  </div>
);

export default AssigneeProfile;
