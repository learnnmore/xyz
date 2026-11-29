import React, { useEffect, useState } from "react";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { motion } from "framer-motion";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { useNavigate } from "react-router-dom";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import { Users, UserPlus, Building, CheckCircle, X } from "lucide-react";

const CompanyProjectAssignment = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedManager, setSelectedManager] = useState(null);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // Filter employees based on selected manager
  const filteredEmployees = selectedManager
    ? employees.filter(
        (employee) => employee.managerId === selectedManager.managerId
      )
    : employees;

  const handleManagerSelect = (manager) => {
    setSelectedManager(manager);
    // Clear selected employees when manager changes
    setSelectedEmployees([]);
  };

  const handleCloseModal = () => {
    setShowAssignmentModal(false);
    setSelectedProject(null);
    setSelectedManager(null);
    setSelectedEmployees([]);
    setAssigning(false);
  };

  const testDataStructure = () => {
    console.log("=== Data Structure Test ===");
    console.log("Projects:", projects);
    console.log("Managers:", managers);
    console.log("Employees:", employees);
    console.log("Selected Project:", selectedProject);
    console.log("Selected Manager:", selectedManager);
    console.log("Selected Employees:", selectedEmployees);
    console.log("Filtered Employees:", filteredEmployees);

    if (selectedProject && selectedManager) {
      const testData = {
        projectId: selectedProject._id,
        managerId: selectedManager.id,
        teamMembers: selectedEmployees.map((emp) => emp.id),
      };
      console.log("Test assignment data:", testData);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    console.log("Current projects:", projects);
    console.log("Current managers:", managers);
    console.log("Current employees:", employees);
  }, [projects, managers, employees]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch unassigned projects
      const projectsResponse = await axiosInstance.get(
        "/project/company/unassigned",
        { withCredentials: true }
      );
      console.log("Projects response:", projectsResponse.data);
      setProjects(projectsResponse.data.projects || []);

      // Fetch managers
      const managersResponse = await axiosInstance.get("/company/managers", {
        withCredentials: true,
      });
      console.log("Managers response:", managersResponse.data);
      setManagers(managersResponse.data.data || []);

      // Fetch employees
      const employeesResponse = await axiosInstance.get("/company/employees", {
        withCredentials: true,
      });
      console.log("Employees response:", employeesResponse.data);
      setEmployees(employeesResponse.data.data || []);
    } catch (err) {
      console.error("Error fetching data:", err);
      notifyError(
        "Failed to fetch data: " + (err.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAssignProject = async (e) => {
    e.preventDefault();
    if (!selectedProject || !selectedManager) {
      notifyError("Please select a project and manager");
      return;
    }

    setAssigning(true);
    try {
      const requestData = {
        managerId: selectedManager.id,
        teamMembers: selectedEmployees.map((emp) => emp.id),
      };

      console.log("Assigning project:", {
        projectId: selectedProject._id,
        requestData,
        selectedManager,
        selectedEmployees,
      });

      const response = await axiosInstance.post(
        `/project/company/${selectedProject._id}/assign`,
        requestData,
        { withCredentials: true }
      );

      console.log("Assignment response:", response.data);

      notifySuccess("Project assigned successfully");
      setShowAssignmentModal(false);
      setSelectedProject(null);
      setSelectedManager(null);
      setSelectedEmployees([]);
      fetchData();
    } catch (error) {
      console.error("Error assigning project:", error);
      console.error("Error response:", error.response?.data);
      notifyError(
        "Failed to assign project: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleEmployeeToggle = (employee) => {
    setSelectedEmployees((prev) => {
      const isSelected = prev.find((emp) => emp.id === employee.id);
      if (isSelected) {
        return prev.filter((emp) => emp.id !== employee.id);
      } else {
        return [...prev, employee];
      }
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Planning":
        return "bg-blue-600";
      case "In Progress":
        return "bg-yellow-600";
      case "Completed":
        return "bg-green-600";
      case "On Hold":
        return "bg-red-600";
      default:
        return "bg-gray-600";
    }
  };

  if (loading) {
    return (
      <SidbarForCompany>
        <div className="min-h-screen  flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-400 mx-auto mb-4"></div>
            <p className="text-purple-200 text-lg font-medium">
              Loading assignment data...
            </p>
          </div>
        </div>
      </SidbarForCompany>
    );
  }

  return (
    <SidbarForCompany>
      <div className="min-h-screen bg-sidebar-dark text-white p-6">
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
                  <UserPlus className="text-3xl text-purple-400" />
                  Project Assignment
                </h1>
                <p className="text-slate-300 mt-2">
                  Assign projects to managers and employees in your organization
                </p>
              </div>
              <button
                onClick={() => setShowAssignmentModal(true)}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 hover:scale-105"
              >
                <UserPlus size={20} />
                Assign Project
              </button>
              <button
                onClick={async () => {
                  try {
                    const response = await axiosInstance.get(
                      "/project/company/test-assign",
                      {
                        withCredentials: true,
                      }
                    );
                    console.log("Test response:", response.data);
                    notifySuccess("API connection working!");
                  } catch (error) {
                    console.error("Test error:", error);
                    notifyError("API connection failed: " + error.message);
                  }
                }}
                className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 hover:scale-105"
              >
                Test API
              </button>
              <button
                onClick={testDataStructure}
                className="bg-yellow-600 hover:bg-yellow-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 hover:scale-105"
              >
                Test Data
              </button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 text-sm font-medium">
                    Unassigned Projects
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {projects.length}
                  </p>
                </div>
                <Building className="text-blue-400 text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm font-medium">
                    Available Managers
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {managers.length}
                  </p>
                </div>
                <Users className="text-green-400 text-2xl" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 border border-purple-500/30 p-6 rounded-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm font-medium">
                    Available Employees
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {employees.length}
                  </p>
                </div>
                <Users className="text-purple-400 text-2xl" />
              </div>
            </div>
          </motion.div>

          {/* Unassigned Projects */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              Unassigned Projects
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {projects.map((project, index) => (
                <motion.div
                  key={project._id}
                  className="bg-gradient-to-br from-slate-800/80 via-slate-700/60 to-slate-800/80 border border-slate-600/50 p-6 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-purple-500/50 hover:shadow-purple-500/20 hover:scale-[1.02]"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <h3 className="text-xl font-bold text-white mb-3">
                    {project.name}
                  </h3>
                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                    {project.description || "No description provided"}
                  </p>

                  <div className="space-y-2 mb-4">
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
                      <span className="text-slate-400 text-sm">Priority</span>
                      <span className="text-white text-sm font-medium">
                        {project.priority}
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

                  <button
                    onClick={() => {
                      setSelectedProject(project);
                      setShowAssignmentModal(true);
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-xl text-white font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <UserPlus size={16} />
                    Assign Project
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Assignment Modal */}
        {showAssignmentModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Assign Project
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAssignProject} className="space-y-6">
                {/* Project Selection */}
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-3">
                    Select Project ({projects.length} available)
                  </label>
                  {projects.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <p>No unassigned projects available</p>
                      <p className="text-sm">
                        All projects are already assigned or no projects exist
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {projects.map((project) => (
                        <div
                          key={project._id}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            selectedProject?._id === project._id
                              ? "border-purple-500 bg-purple-500/10"
                              : "border-slate-600 bg-slate-700/50 hover:border-slate-500"
                          }`}
                          onClick={() => setSelectedProject(project)}
                        >
                          <h3 className="text-white font-semibold mb-2">
                            {project.name}
                          </h3>
                          <p className="text-slate-300 text-sm mb-2 line-clamp-2">
                            {project.description || "No description"}
                          </p>
                          <div className="flex items-center justify-between">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                project.status
                              )}`}
                            >
                              {project.status}
                            </span>
                            <span className="text-slate-400 text-xs">
                              {project.priority}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Manager Selection */}
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-3">
                    Select Manager ({managers.length} available)
                  </label>
                  {managers.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <p>No managers available</p>
                      <p className="text-sm">
                        Please add managers to your company first
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {managers.map((manager) => (
                        <div
                          key={manager.id}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            selectedManager?.id === manager.id
                              ? "border-green-500 bg-green-500/10"
                              : "border-slate-600 bg-slate-700/50 hover:border-slate-500"
                          }`}
                          onClick={() => handleManagerSelect(manager)}
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={manager?.profileImage || "/photo4.png"}
                              className="w-12 h-12 rounded-full"
                              alt="Manager"
                            />
                            <div>
                              <h3 className="text-white font-semibold">
                                {manager.name}
                              </h3>
                              <p className="text-slate-400 text-sm">
                                {manager.email}
                              </p>
                              <p className="text-slate-500 text-xs">
                                {manager.department}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Employee Selection */}
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-3">
                    Select Team Members ({selectedEmployees.length} selected) -{" "}
                    {filteredEmployees.length} available
                    {selectedManager && (
                      <span className="text-blue-400 ml-2">
                        (Employees of {selectedManager.name})
                      </span>
                    )}
                  </label>
                  {!selectedManager ? (
                    <div className="text-center py-8 text-slate-400">
                      <p>Please select a manager first</p>
                      <p className="text-sm">
                        Employees will be filtered based on the selected manager
                      </p>
                    </div>
                  ) : filteredEmployees.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <p>No employees available for {selectedManager.name}</p>
                      <p className="text-sm">
                        This manager has no assigned employees
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-60 overflow-y-auto">
                      {filteredEmployees.map((employee) => {
                        const isSelected = selectedEmployees.find(
                          (emp) => emp.id === employee.id
                        );
                        return (
                          <div
                            key={employee.id}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                              isSelected
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-slate-600 bg-slate-700/50 hover:border-slate-500"
                            }`}
                            onClick={() => handleEmployeeToggle(employee)}
                          >
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <img
                                  src={employee?.profileImage || "/photo4.png"}
                                  className="w-12 h-12 rounded-full"
                                  alt="Employee"
                                />
                                {isSelected && (
                                  <div className="absolute -top-1 -right-1 bg-blue-500 rounded-full p-1">
                                    <CheckCircle
                                      size={12}
                                      className="text-white"
                                    />
                                  </div>
                                )}
                              </div>
                              <div>
                                <h3 className="text-white font-semibold">
                                  {employee.name}
                                </h3>
                                <p className="text-slate-400 text-sm">
                                  {employee.email}
                                </p>
                                <p className="text-slate-500 text-xs">
                                  {employee.department}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Assignment Summary */}
                {selectedProject && selectedManager && (
                  <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/30">
                    <h3 className="text-white font-semibold mb-3">
                      Assignment Summary
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Project:</span>
                        <span className="text-white font-medium">
                          {selectedProject.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Manager:</span>
                        <span className="text-white font-medium">
                          {selectedManager.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Team Members:</span>
                        <span className="text-white font-medium">
                          {selectedEmployees.length} selected
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-4 pt-4">
                  <button
                    type="button"
                    onClick={testDataStructure}
                    className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 rounded-xl text-white transition-colors"
                  >
                    Test Data
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-6 py-3 bg-slate-600 hover:bg-slate-700 rounded-xl text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!selectedProject || !selectedManager || assigning}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed rounded-xl text-white font-semibold transition-colors flex items-center gap-2"
                  >
                    {assigning ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Assigning...
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} />
                        Assign Project
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SidbarForCompany>
  );
};

export default CompanyProjectAssignment;
