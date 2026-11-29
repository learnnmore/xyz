import React from "react";

const ProjectSummaryPanel = ({project}) => {



  return (
    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow">
      <h2 className="text-xl font-semibold mb-4">Project Summary</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
        <div><span className="font-semibold text-gray-400">Project:</span> {project?.name}</div>
        <div><span className="font-semibold text-gray-400">Company:</span> {project?.company?.name}</div>
        <div><span className="font-semibold text-gray-400">Manager:</span> {project?.manager?.name}</div>
        <div><span className="font-semibold text-gray-400">Status:</span> {project?.status}</div>
        <div><span className="font-semibold text-gray-400">Start:</span> {project?.startDate?.slice(0,10)}</div>
        <div><span className="font-semibold text-gray-400">End:</span> {project?.endDate?.slice(0,10)}</div>
      </div>
    </div>
  );
};

export default ProjectSummaryPanel;
