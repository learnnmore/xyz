import React, { useState } from "react";

const TreeNode = ({ node }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="ml-4 mt-2">
      <div
        className="cursor-pointer flex items-center space-x-2"
        onClick={() => setExpanded(!expanded)}
      >
        {node.children.length > 0 && (
          <span className="text-xs text-gray-400">
            {expanded ? "▼" : "▶"}
          </span>
        )}
        <div className="bg-gray-800 p-2 rounded-lg shadow w-fit">
          <p className="text-sm font-semibold">{node.role}</p>
          <p className="text-xs text-gray-400">{node.name}</p>
        </div>
      </div>

      {expanded && node.children.length > 0 && (
        <div className="ml-6 border-l border-gray-700 pl-4 mt-2">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};

const RoleTreeView = ({ data }) => {
  return (
    <div className="p-4 bg-gray-950 text-white rounded-xl max-w-full overflow-x-auto">
      <h2 className="text-xl font-bold mb-4">Company Role Hierarchy</h2>
      <TreeNode node={data} />
    </div>
  );
};

export default RoleTreeView;
