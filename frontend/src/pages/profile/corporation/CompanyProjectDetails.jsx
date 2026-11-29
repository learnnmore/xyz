import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import SidbarForCompany from "../../layout/SidbarForCompany";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { notifyError, notifySuccess } from "../../../components/ui/reusable/toast";
import { ArrowLeft, Save, Users, Calendar, Target } from "lucide-react";

const CompanyProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [project, setProject] = useState(location.state?.project || null);
  const [managers, setManagers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(!project);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: project?.name || "",
    description: project?.description || "",
    startDate: project?.startDate ? new Date(project.startDate).toISOString().split('T')[0] : "",
    endDate: project?.endDate ? new Date(project.endDate).toISOString().split('T')[0] : "",
    status: project?.status || "assign",
    managerId: project?.manager?._id || "",
    teamMembers: project?.teamMembers?.map(member => member._id) || [],
  });

  useEffect(() => {
    if (!project) {
      fetchProject();
    }
    fetchManagersAndEmployees();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await axiosInstance.get(`/project/${projectId}`, {
        withCredentials: true,
      });
      setProject(response.data.project);
      setFormData({
        name: response.data.project.name,
        description: response.data.project.description,
        startDate: response.data.project.startDate ? new Date(response.data.project.startDate).toISOString().split('T')[0] : "",
        endDate: response.data.project.endDate ? new Date(response.data.project.endDate).toISOString().split('T')[0] : "",
        status: response.data.project.status,
        managerId: response.data.project.manager?._id || "",
        teamMembers: response.data.project.teamMembers?.map(member => member._id) || [],
      });
    } catch (error) {
      notifyError("Failed to fetch project details");
      navigate("/company-project-management");
    } finally {
      setLoading(false);
    }
  };

  const fetchManagersAndEmployees = async () => {
    try {
      const [managersResponse, employeesResponse] = await Promise.all([
        axiosInstance.get("/company/managers", { withCredentials: true }),
        axiosInstance.get("/company/employees", { withCredentials: true }),
      ]);
      setManagers(managersResponse.data.managers || []);
      setEmployees(employeesResponse.data.employees || []);
    } catch (error) {
      notifyError("Failed to fetch managers and employees");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Update project details using company route
      await axiosInstance.put(`/project/company/edit/${projectId}`, {
        name: formData.name,
        description: formData.description,
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status,
        teamMembers: formData.teamMembers,
      }, { withCredentials: true });

      // Update assignments if changed
      if (formData.managerId !== project?.manager?._id || 
          JSON.stringify(formData.teamMembers) !== JSON.stringify(project?.teamMembers?.map(m => m._id))) {
        await axiosInstance.post(`/project/company/${projectId}/assign`, {
          managerId: formData.managerId,
          teamMembers: formData.teamMembers,
        }, { withCredentials: true });
      }

      notifySuccess("Project updated successfully");
      navigate("/company-project-management");
    } catch (error) {
      notifyError("Failed to update project");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SidbarForCompany>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-400 mx-auto mb-4"></div>
            <p className="text-gray-200 text-lg font-medium">Loading project...</p>
          </div>
        </div>
      </SidbarForCompany>
    );
  }

  return (
    <SidbarForCompany>
      <div className="min-h-screen text-white p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/company-project-management")}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-white">Edit Project</h1>
                <p className="text-slate-300">Update project details and assignments</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={20} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          {/* Project Form */}
          <div className="bg-slate-800/50 border border-slate-600/50 rounded-2xl p-6 backdrop-blur-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Target size={20} />
                  Project Details
                </h3>
                
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 text-sm font-medium mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                  >
                    <option value="assign">Assign</option>
                    <option value="In Progress">In Progress</option>
                    <option value="OnHold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Assignments */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Users size={20} />
                  Assignments
                </h3>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Project Manager
                  </label>
                  <select
                    value={formData.managerId}
                    onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                  >
                    <option value="">Select Manager</option>
                    {managers.map((manager) => (
                      <option key={manager._id} value={manager._id}>
                        {manager.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Team Members
                  </label>
                  <select
                    multiple
                    value={formData.teamMembers}
                    onChange={(e) => setFormData({
                      ...formData,
                      teamMembers: Array.from(e.target.selectedOptions, option => option.value)
                    })}
                    className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50 min-h-[120px]"
                  >
                    {employees.map((employee) => (
                      <option key={employee._id} value={employee._id}>
                        {employee.jobInfo?.name || employee.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-slate-400 text-xs mt-1">
                    Hold Ctrl (or Cmd) to select multiple employees
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidbarForCompany>
  );
};

export default CompanyProjectDetails; 