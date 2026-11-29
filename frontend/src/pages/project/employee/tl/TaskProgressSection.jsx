import React, { useEffect, useState } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import { useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";
import KanbanColumn from "../components/KanbanColumn";
import TaskList from "./components/TaskList";
import TaskCreationModal from "./components/TaskCreationModal";
import { motion } from "framer-motion";
import { Plus, Filter, Search, Grid, List } from "lucide-react";

const statuses = ["To Do", "In Progress", "Done"];

const TaskProgressSection = ({ project, sprint, onSprintChange }) => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedStatus, setExpandedStatus] = useState({
    "To Do": true,
    "In Progress": true,
    "Done": true,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" or "list"

  useEffect(() => {
    if (project?._id) {
      fetchAllTasks();
    }
  }, [project?._id]);

  const fetchAllTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all tasks for the project, not just sprint tasks
      const response = await axiosInstanceEmployee.get(
        `/project/${project._id}/tasks`
      );
      
      console.log("Fetched all tasks:", response.data.tasks);
      
      const safeTasks = response.data.tasks.map((task) => ({
        ...task,
        comments: task.comments || [],
        subtasks: task.subtasks || [],
      }));
      setTasks(safeTasks);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch tasks");
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    console.log("Drag end result:", result);
    const { destination, draggableId } = result;
    if (!destination) return;

    const newStatus = destination.droppableId;
    console.log("Moving task", draggableId, "to status:", newStatus);
    
    // Optimistically update UI
    setTasks((prev) =>
      prev.map((task) =>
        task._id === draggableId
          ? { ...task, status: newStatus }
          : task
      )
    );

    try {
      // Update task status in backend
      const response = await axiosInstanceEmployee.put(
        `/project/update-task-status/${draggableId}`,
        {
          status: newStatus,
          sprintId: sprint?._id
        }
      );
      console.log("Task status updated successfully:", response.data);
      
      // Refresh tasks to ensure consistency
      fetchAllTasks();
    } catch (err) {
      console.error("Failed to update task status:", err);
      // Revert optimistic update on error
      fetchAllTasks();
    }
  };

  const handleTaskClick = (task) => {
    navigate(`/employee-project/task/${task._id}`, {
      state: { 
        task, 
        projectId: project._id, 
        sprintId: sprint?._id 
      }
    });
  };

  const handleAddTask = async (taskData) => {
    try {
      if (editingTask) {
        // Update existing task
        const response = await axiosInstanceEmployee.put(
          `/project/${project._id}/task/${editingTask._id}`,
          taskData
        );
        
        setTasks((prev) =>
          prev.map((task) =>
            task._id === editingTask._id ? response.data.task : task
          )
        );
        setEditingTask(null);
      } else {
        // Create new task
        const response = await axiosInstanceEmployee.post(
          `/project/${project._id}/add-task`,
          taskData
        );
        
        const task = {
          ...response.data.task,
          comments: [],
          subtasks: [],
        };
        
        setTasks((prev) => [...prev, task]);
      }
      
      setShowAddTaskModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add task");
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setShowAddTaskModal(true);
  };

  const toggleStatusExpand = (status) => {
    setExpandedStatus((prev) => ({
      ...prev,
      [status]: !prev[status],
    }));
  };

  // Filter tasks based on search and priority
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  // Group tasks by status for kanban view
  const tasksByStatus = statuses.reduce((acc, status) => {
    acc[status] = filteredTasks.filter(task => task.status === status);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-800 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white mb-2">
            All Project Tasks
          </h2>
          <p className="text-gray-400 text-sm">
            {tasks.length} total tasks • {filteredTasks.length} filtered
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-2 rounded-md transition-colors ${
                viewMode === "kanban" 
                  ? "bg-blue-600 text-white" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md transition-colors ${
                viewMode === "list" 
                  ? "bg-blue-600 text-white" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <List size={16} />
            </button>
          </div>
          
          <button
            onClick={() => setShowAddTaskModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Add Task
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>
        
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Task Display */}
      {viewMode === "kanban" ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {statuses.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={tasksByStatus[status] || []}
                onTaskClick={handleTaskClick}
                isExpanded={expandedStatus[status]}
                onToggleExpand={toggleStatusExpand}
              />
            ))}
          </div>
        </DragDropContext>
      ) : (
        <TaskList 
          tasks={filteredTasks}
          onEditTask={handleEditClick}
          onTaskClick={handleTaskClick}
        />
      )}

      {/* Task Creation/Edit Modal */}
      {showAddTaskModal && (
        <TaskCreationModal
          isOpen={showAddTaskModal}
          onClose={() => {
            setShowAddTaskModal(false);
            setEditingTask(null);
          }}
          onSubmit={handleAddTask}
          project={project}
          sprintId={sprint?._id}
          editingTask={editingTask}
        />
      )}
    </div>
  );
};

export default TaskProgressSection;
