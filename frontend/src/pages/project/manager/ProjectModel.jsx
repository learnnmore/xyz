import React, { useState } from "react";
import EmployeeAssignmentModal from "./EmployeeAssignmentModal";
import { useEffect } from "react";

const ProjectModel = ({ closeModal }) => {
  const [showAssign, setShowAssign] = useState(false);
  const [projectData, setProjectData] = useState({
    name: "",
    department: "",
    description: "",
    startDate: "",
    endDate: "",
  });

  const handleProjectSave = () => {
    setShowAssign(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
      <div className="bg-gray-900 p-6 rounded-xl w-[90%] max-w-2xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4">Add Project</h2>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Project Name"
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
            value={projectData.name}
            onChange={(e) =>
              setProjectData({ ...projectData, name: e.target.value })
            }
          />
          <input
            type="text"
            placeholder="Department"
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
            value={projectData.department}
            onChange={(e) =>
              setProjectData({ ...projectData, department: e.target.value })
            }
          />

          <textarea
            placeholder="Project Description"
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
            rows={3}
            value={projectData.description || ""}
            onChange={(e) =>
              setProjectData({ ...projectData, description: e.target.value })
            }
          />

          <div className="flex gap-3">
            <input
              type="date"
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
              value={projectData.startDate}
              onChange={(e) =>
                setProjectData({ ...projectData, startDate: e.target.value })
              }
            />
            <input
              type="date"
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
              value={projectData.endDate}
              onChange={(e) =>
                setProjectData({ ...projectData, endDate: e.target.value })
              }
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={closeModal} className="text-gray-400">
            Cancel
          </button>
          <button
            onClick={handleProjectSave}
            className="bg-green-600 px-4 py-2 rounded hover:bg-green-700"
          >
            Save & Assign Team
          </button>
        </div>
      </div>

      {showAssign && (
        <EmployeeAssignmentModal
          projectData={projectData}
          closeModal={closeModal}
        />
      )}
    </div>
  );
};

export default ProjectModel;
