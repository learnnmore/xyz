import React, { useEffect, useState } from "react";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { useNavigate } from "react-router-dom";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import {
  Plus,
  Users,
  Calendar,
  Target,
  BarChart3,
  Edit,
  Trash2,
  Eye,
  UserPlus,
  Building,
  Briefcase,
  X,
  CheckCircle,
} from "lucide-react";
import Select from "react-select";

const CompanyProjectManagement = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showProjectDetails, setShowProjectDetails] = useState(false);

  const [filters, setFilters] = useState({
    status: "All Statuses",
    manager: "All Managers",
  });

  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    assignedManager: null,
    assignedEmployees: [],
  });

  const [assignmentForm, setAssignmentForm] = useState({
    projectId: "",
    managerId: "",
    employeeIds: [],
  });

  useEffect(() => {
    fetchData();
  }, [currentPage]);

  useEffect(() => {
    console.log("a");
    console.log("Ca:");
    console.log("C");
  }, [projects, managers, employees]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch projects
      const projectsResponse = await axiosInstance.get(
        `/project/company/all?page=${currentPage}&limit=${pageSize}`,
        { withCredentials: true }
      );

      setProjects(projectsResponse.data.projects || []);
      setTotalPages(projectsResponse.data.pagination?.totalPages || 1);

      // Fetch managers
      const managersResponse = await axiosInstance.get("/company/managers", {
        withCredentials: true,
      });

      setManagers(managersResponse.data.data || []);

      // Fetch employees
      const employeesResponse = await axiosInstance.get("/company/employees", {
        withCredentials: true,
      });

      setEmployees(employeesResponse.data.data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch data");
      notifyError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      const projectData = {
        name: newProject.name,
        description: newProject.description,
        startDate: newProject.startDate,
        endDate: newProject.endDate,
        status: "assign",
      };

      const response = await axiosInstance.post(
        "/project/company/create",
        projectData,
        { withCredentials: true }
      );

      notifySuccess("Project created successfully");
      setShowAddProjectModal(false);
      setNewProject({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        assignedManager: null,
        assignedEmployees: [],
      });
      fetchData();
    } catch (error) {
      notifyError("Failed to create project");
    }
  };

  const handleAssignProject = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post(
        `/project/company/${assignmentForm.projectId}/assign`,
        {
          managerId: assignmentForm.managerId,
          teamMembers: assignmentForm.employeeIds,
        },
        { withCredentials: true }
      );

      notifySuccess("Project assigned successfully");
      setShowAssignModal(false);
      setAssignmentForm({
        projectId: "",
        managerId: "",
        employeeIds: [],
      });
      fetchData();
    } catch (error) {
      notifyError("Failed to assign project");
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project?"))
      return;

    try {
      await axiosInstance.delete(`/project/company/${projectId}`, {
        withCredentials: true,
      });
      notifySuccess("Project deleted successfully");
      fetchData();
    } catch (error) {
      notifyError("Failed to delete project");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "assign":
        return "bg-blue-600";
      case "In Progress":
        return "bg-yellow-600";
      case "Completed":
        return "bg-green-600";
      case "OnHold":
        return "bg-red-600";
      case "Cancelled":
        return "bg-gray-600";
      default:
        return "bg-gray-600";
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filters.status === "All Statuses" || project.status === filters.status;
    const matchesManager =
      filters.manager === "All Managers" ||
      project.manager?.name === filters.manager;

    return matchesSearch && matchesStatus && matchesManager;
  });

  if (loading) {
    return (
      <SidbarForCompany>
        <div className="min-h-screen  flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-400 mx-auto mb-4"></div>
            <p className="text-gray-200 text-lg font-medium">
              Loading projects...
            </p>
          </div>
        </div>
      </SidbarForCompany>
    );
  }

  return (
    <SidbarForCompany>
      <div className="min-h-screen  text-white p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-4xl font-bold text-white flex items-center gap-3">
                  <Building className="text-3xl text-gray-400" />
                  Project Management
                </h1>
                <p className="text-slate-300 mt-2">
                  Manage and assign projects across your organization
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddProjectModal(true)}
                  className="bg-sidebar-dark hover:bg-box-dark px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 hover:scale-105"
                >
                  <Plus size={20} />
                  Add Project
                </button>
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 hover:scale-105"
                >
                  <UserPlus size={20} />
                  Assign Project
                </button>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 text-sm font-medium">
                    Total Projects
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {projects.length}
                  </p>
                </div>
                <Briefcase className="text-blue-400 text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm font-medium">
                    Active Projects
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {projects.filter((p) => p.status === "In Progress").length}
                  </p>
                </div>
                <BarChart3 className="text-green-400 text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 text-sm font-medium">
                    Planning Projects
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {projects.filter((p) => p.status === "assign").length}
                  </p>
                </div>
                <Target className="text-blue-400 text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-800/20 border border-yellow-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-300 text-sm font-medium">
                    Completed Projects
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {projects.filter((p) => p.status === "Completed").length}
                  </p>
                </div>
                <CheckCircle className="text-yellow-400 text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 border border-purple-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Employees</p>
                  <p className="text-3xl font-bold text-white">
                    {employees.length}
                  </p>
                </div>
                <Users className="text-gray-400 text-2xl" />
              </div>
            </div>
          </motion.div>

          {/* Filters and Search */}
          <motion.div
            className="bg-slate-800/50 border border-slate-600/50 p-6 rounded-2xl mb-8 backdrop-blur-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500/50"
                />
              </div>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                className="bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
              >
                <option>All Statuses</option>
                <option>assign</option>
                <option>In Progress</option>
                <option>Completed</option>
                <option>OnHold</option>
                <option>Cancelled</option>
              </select>
            </div>
          </motion.div>

          {/* Projects Grid */}
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project._id}
                className="bg-gradient-to-br from-slate-800/80 via-slate-700/60 to-slate-800/80 border border-slate-600/50 p-6 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-purple-500/50 hover:shadow-purple-500/20 hover:scale-[1.02]"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-white">
                    {project.name}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowProjectDetails(true);
                      }}
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() =>
                        navigate(`/company-project-details/${project._id}`, {
                          state: { project },
                        })
                      }
                      className="text-yellow-400 hover:text-yellow-300 transition-colors"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteProject(project._id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                  {project.description || "No description provided"}
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Status</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Progress</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${project.progress || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-white text-sm font-medium">
                        {project.progress || 0}%
                      </span>
                    </div>
                  </div>

                  {project.manager && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-sm">Manager</span>
                      <span className="text-white text-sm font-medium">
                        {project.manager.name}
                      </span>
                    </div>
                  )}

                  {project.teamLeader && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-sm">
                        Team Leader
                      </span>
                      <span className="text-white text-sm font-medium">
                        {project.teamLeader.jobInfo?.name}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Team Size</span>
                    <span className="text-white text-sm font-medium">
                      {project.teamMembers?.length || 0} members
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Deadline</span>
                    <span className="text-white text-sm font-medium">
                      {project.endDate
                        ? new Date(project.endDate).toLocaleDateString()
                        : "Not set"}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              className="flex justify-center items-center gap-4 mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-600/50 transition-colors"
              >
                Previous
              </button>
              <span className="text-white">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-600/50 transition-colors"
              >
                Next
              </button>
            </motion.div>
          )}
        </div>

        {/* Add Project Modal */}
        <AnimatePresence>
          {showAddProjectModal && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-slate-800 border border-slate-600 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h2 className="text-2xl font-bold text-white mb-6">
                  Add New Project
                </h2>
                <form onSubmit={handleAddProject} className="space-y-4">
                  <div>
                    <label className="block text-slate-300 text-sm font-medium mb-2">
                      Project Name
                    </label>
                    <input
                      type="text"
                      value={newProject.name}
                      onChange={(e) =>
                        setNewProject({ ...newProject, name: e.target.value })
                      }
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 text-sm font-medium mb-2">
                      Description
                    </label>
                    <textarea
                      value={newProject.description}
                      onChange={(e) =>
                        setNewProject({
                          ...newProject,
                          description: e.target.value,
                        })
                      }
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                      rows="3"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 text-sm font-medium mb-2">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={newProject.startDate}
                        onChange={(e) =>
                          setNewProject({
                            ...newProject,
                            startDate: e.target.value,
                          })
                        }
                        className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 text-sm font-medium mb-2">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={newProject.endDate}
                        onChange={(e) =>
                          setNewProject({
                            ...newProject,
                            endDate: e.target.value,
                          })
                        }
                        className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAddProjectModal(false)}
                      className="px-6 py-3 bg-slate-600 hover:bg-slate-700 rounded-xl text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl text-white font-semibold transition-colors"
                    >
                      Create Project
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Assign Project Modal */}
        <AnimatePresence>
          {showAssignModal && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-slate-800 border border-slate-600 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <h2 className="text-2xl font-bold text-white mb-6">
                  Assign Project
                </h2>
                <form onSubmit={handleAssignProject} className="space-y-4">
                  <div>
                    <label className="block text-slate-300 text-sm font-medium mb-2">
                      Select Project
                    </label>
                    <select
                      value={assignmentForm.projectId}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          projectId: e.target.value,
                        })
                      }
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                      required
                    >
                      <option value="">Choose a project...</option>
                      {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 text-sm font-medium mb-2">
                      Assign Manager
                    </label>
                    <select
                      value={assignmentForm.managerId}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          managerId: e.target.value,
                        })
                      }
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                      required
                    >
                      <option value="">Choose a manager...</option>
                      {managers.map((manager) => (
                        <option key={manager._id} value={manager._id}>
                          {manager.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 text-sm font-medium mb-2">
                      Assign Employees
                    </label>
                    <select
                      multiple
                      value={assignmentForm.employeeIds}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          employeeIds: Array.from(
                            e.target.selectedOptions,
                            (option) => option.value
                          ),
                        })
                      }
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    >
                      {employees.map((employee) => (
                        <option key={employee._id} value={employee._id}>
                          {employee.jobInfo?.name || employee.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAssignModal(false)}
                      className="px-6 py-3 bg-slate-600 hover:bg-slate-700 rounded-xl text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
                    >
                      Assign Project
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Project Details Modal */}
        <AnimatePresence>
          {showProjectDetails && selectedProject && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-slate-800 border border-slate-600 rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-white">
                    {selectedProject.name}
                  </h2>
                  <button
                    onClick={() => setShowProjectDetails(false)}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        Project Details
                      </h3>
                      <p className="text-slate-300">
                        {selectedProject.description ||
                          "No description provided"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-400 text-sm">Status</span>
                        <p className="text-white font-medium">
                          {selectedProject.status}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-sm">Progress</span>
                        <p className="text-white font-medium">
                          {selectedProject.progress || 0}%
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-sm">
                          Start Date
                        </span>
                        <p className="text-white font-medium">
                          {selectedProject.startDate
                            ? new Date(
                                selectedProject.startDate
                              ).toLocaleDateString()
                            : "Not set"}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-sm">End Date</span>
                        <p className="text-white font-medium">
                          {selectedProject.endDate
                            ? new Date(
                                selectedProject.endDate
                              ).toLocaleDateString()
                            : "Not set"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        Assigned Manager
                      </h3>
                      {selectedProject.manager ? (
                        <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/30">
                          <p className="text-white font-medium">
                            {selectedProject.manager.name}
                          </p>
                          <p className="text-slate-400 text-sm">
                            {selectedProject.manager.email}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-400">No manager assigned</p>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        Team Leader
                      </h3>
                      {selectedProject.teamLeader ? (
                        <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/30">
                          <p className="text-white font-medium">
                            {selectedProject.teamLeader.jobInfo?.name}
                          </p>
                          <p className="text-slate-400 text-sm">Team Leader</p>
                        </div>
                      ) : (
                        <p className="text-slate-400">
                          No team leader assigned
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        Team Members ({selectedProject.teamMembers?.length || 0}
                        )
                      </h3>
                      <div className="space-y-2">
                        {selectedProject.teamMembers?.map((employee) => (
                          <div
                            key={employee._id}
                            className="bg-slate-700/50 p-3 rounded-xl border border-slate-600/30"
                          >
                            <p className="text-white font-medium">
                              {employee.jobInfo?.name || employee.name}
                            </p>
                            <p className="text-slate-400 text-sm">
                              {employee.jobInfo?.email || employee.email}
                            </p>
                          </div>
                        )) || (
                          <p className="text-slate-400">
                            No employees assigned
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SidbarForCompany>
  );
};

export default CompanyProjectManagement;
