import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axiosInstanceManager from "@/components/ui/reusable/axiosInstanceManager";
import { notifySuccess, notifyError } from "@/components/ui/reusable/toast";
import SidebarLayout from "../../layout/SidebarLayout";
import Select from "react-select";
import { customSelectClassNames } from "@/utils/reactSelectStyles";

const EditProject = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const project = state?.project;

  const allEmployees = useSelector((state) => state?.manager?.employees || []);

  const [form, setForm] = useState({
    name: project?.name?.trim() || "",
    status: project?.status || "assign",
    description: project?.description || "",
    startDate: project?.startDate?.slice(0, 10),
    endDate: project?.endDate?.slice(0, 10),
    teamLeader: project?.teamLeader?._id || "",
    teamMembers: project?.teamMembers?.map((m) => m._id) || [],
    progress: project?.progress || 0,
  });

  const teamLeaderOptions = allEmployees.map((emp) => ({
    label: emp.name,
    value: emp.id,
  }));

  const teamMemberOptions = allEmployees.map((emp) => ({
    label: emp.name,
    value: emp.id,
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTeamLeaderChange = (selectedOption) => {
    setForm((prev) => ({ ...prev, teamLeader: selectedOption?.value || "" }));
  };

  const handleTeamMembersChange = (selectedOptions) => {
    setForm((prev) => ({
      ...prev,
      teamMembers: selectedOptions.map((opt) => opt.value),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.endDate < form.startDate) {
      notifyError("End date cannot be before start date");
      return;
    }

    try {
      await axiosInstanceManager.put(
        `/project/edit-project/${project._id}`,
        form,
        { withCredentials: true }
      );
      notifySuccess("Project updated successfully");
      navigate("/manager-project/");
    } catch (err) {
      console.error(err);
      notifyError("Failed to update project");
    }
  };

  return (
    <SidebarLayout>
      <div className="max-w-3xl mx-auto mt-10 p-6 bg-gray-900 text-white rounded-2xl shadow-xl border border-gray-700 space-y-6">
        <h2 className="text-2xl font-bold">Edit Project</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Project Name */}
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Project Name"
            className="w-full px-4 py-2 rounded bg-gray-900 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-slate-700"
          />

          {/* Description */}
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Project Description"
            rows={3}
            className="w-full px-4 py-2 rounded bg-gray-900 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-slate-500"
          />

          {/* Status */}
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded bg-gray-900 border border-gray-600"
          >
            <option value="assign">Assign</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          {/* Dates */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm text-gray-300">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded bg-gray-900 border border-gray-600"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm text-gray-300">End Date</label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded bg-gray-900 border border-gray-600"
                min={form.startDate}
              />
            </div>
          </div>

          {/* Progress */}
          <input
            type="number"
            name="progress"
            value={form.progress}
            onChange={handleChange}
            min={0}
            max={100}
            className="w-full px-4 py-2 rounded bg-gray-900 border border-gray-600"
            placeholder="Progress (%)"
          />

          {/* Team Leader */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Team Leader
            </label>
            <Select
              options={teamLeaderOptions}
              value={teamLeaderOptions.find(
                (opt) => opt.value === form.teamLeader
              )}
              onChange={handleTeamLeaderChange}
              placeholder="Select Team Leader"
              isClearable
              classNames={customSelectClassNames}
              styles={{
                control: () => ({}),
                menu: () => ({}),
                option: () => ({}),
                multiValue: () => ({}),
                multiValueLabel: () => ({}),
                multiValueRemove: () => ({}),
                input: (base) => ({ ...base, color: "white" }),
                placeholder: (base) => ({ ...base, color: "#9ca3af" }),
                singleValue: (base) => ({ ...base, color: "white" }),
              }}
            />
          </div>

          {/* Team Members */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Team Members
            </label>
            <Select
              options={teamMemberOptions}
              value={teamMemberOptions.filter((opt) =>
                form.teamMembers.includes(opt.value)
              )}
              onChange={handleTeamMembersChange}
              isMulti
              placeholder="Select Team Members"
              classNames={customSelectClassNames}
              styles={{
                control: (base) => ({
                  ...base,
                  backgroundColor: '#111827',
                  borderColor: '#4B5563',
                  '&:hover': {
                    borderColor: '#6B7280'
                  },
                  '&:focus-within': {
                    borderColor: '#3B82F6',
                    boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.2)'
                  }
                }),
                menu: (base) => ({
                  ...base,
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151'
                }),
                option: (base, state) => ({
                  ...base,
                  backgroundColor: state.isFocused ? '#374151' : 'transparent',
                  color: state.isSelected ? '#FFFFFF' : '#D1D5DB',
                  '&:hover': {
                    backgroundColor: '#4B5563'
                  }
                }),
                multiValue: (base) => ({
                  ...base,
                  backgroundColor: '#3B82F6',
                  borderRadius: '6px'
                }),
                multiValueLabel: (base) => ({
                  ...base,
                  color: '#FFFFFF',
                  fontWeight: '500'
                }),
                multiValueRemove: (base) => ({
                  ...base,
                  color: '#FFFFFF',
                  '&:hover': {
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF'
                  }
                }),
                input: (base) => ({ ...base, color: "white" }),
                placeholder: (base) => ({ ...base, color: "#9ca3af" }),
                singleValue: (base) => ({ ...base, color: "white" }),
                valueContainer: (base) => ({
                  ...base,
                  padding: '2px 8px'
                }),
                indicatorsContainer: (base) => ({
                  ...base,
                  '& svg': {
                    color: '#9CA3AF'
                  }
                })
              }}
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold shadow-md transition"
            >
              Update Project
            </button>
          </div>
        </form>
      </div>
    </SidebarLayout>
  );
};

export default EditProject;
