import React, { useState } from "react";
import { useSelector } from "react-redux";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";

const EmployeeAssignmentModal = ({ projectData, closeModal }) => {
  const sampleEmployees = useSelector((state) => state.manager.employees);
  console.log(sampleEmployees);
  console.log(projectData);

  const [assignments, setAssignments] = useState(
    sampleEmployees.map((emp) => ({
      ...emp,
      selected: false,
      isTeamLeader: false,
    }))
  );

  const handleSubmit = async () => {
    const selectedAssignments = assignments.filter((emp) => emp.selected);

    if (selectedAssignments.length === 0) {
      alert("Please select at least one employee.");
      return;
    }

    const teamLeader = selectedAssignments.find((emp) => emp.isTeamLeader);

    const payload = {
      name: projectData.name,
      startDate: projectData.startDate,
      endDate: projectData.endDate,
      description: projectData.description,
      teamMembers: selectedAssignments.map((emp) => ({
        _id: emp.id,
        isTeamLeader: emp.isTeamLeader,
        role: emp.role || "Member",
      })),
    };

    console.log("📦 Payload to send:", payload);

    try {
      const res = await axiosInstanceManager.post("project/create", payload, {
        withCredentials: true,
      });

      if (res.status === 201) {
        alert("✅ Project created and team assigned successfully!");
        closeModal();
      } else {
        alert(res.data.message || "❌ Failed to create project.");
      }
    } catch (error) {
      console.error("Error creating project:", error);
      alert(
        error.response?.data?.message ||
          "An unexpected error occurred. Try again."
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
      <div className="bg-gray-900 p-6 rounded-xl w-[90%] max-w-3xl border border-gray-700 space-y-4">
        <h2 className="text-xl font-bold">
          Assign Employees to: {projectData?.name}
        </h2>

        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          {assignments.map((emp, index) => (
            <div
              key={emp.id}
              className={`flex flex-col md:flex-row items-center gap-3 p-3 rounded ${
                emp.selected ? "bg-gray-800" : "bg-gray-700"
              }`}
            >
              <input
                type="checkbox"
                checked={emp.selected}
                onChange={() =>
                  setAssignments(
                    assignments.map((a, i) =>
                      i === index ? { ...a, selected: !a.selected } : a
                    )
                  )
                }
              />

              <div className="flex-1 text-sm text-white">
                <div className="font-semibold">{emp.name}</div>
                <div className="text-gray-400 text-xs">{emp.email}</div>
              </div>

              <input
                type="text"
                placeholder="Role (e.g., Developer)"
                className="bg-gray-700 border border-gray-600 rounded px-3 py-1 text-sm"
                value={emp.designation || ""}
                disabled={!emp.selected}
                onChange={(e) =>
                  setAssignments(
                    assignments.map((a, i) =>
                      i === index ? { ...a, role: e.target.value } : a
                    )
                  )
                }
              />

              <label className="flex items-center gap-2 text-sm text-gray-300">
                <input
                  type="radio"
                  name="teamLeader"
                  disabled={!emp.selected}
                  checked={emp.isTeamLeader}
                  onChange={() =>
                    setAssignments(
                      assignments.map((a, i) => ({
                        ...a,
                        isTeamLeader: i === index,
                      }))
                    )
                  }
                />
                Team Leader
              </label>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button onClick={closeModal} className="text-gray-400">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700"
          >
            Assign to Project
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeAssignmentModal;
