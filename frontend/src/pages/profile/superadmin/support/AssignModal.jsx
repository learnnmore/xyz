import { useState } from "react";

const mockAgents = [
  {
    id: 1,
    name: "Alice Johnson",
    workload: 3,
    avatar: "https://i.pravatar.cc/40?img=1",
  },
  {
    id: 2,
    name: "Bob Lee",
    workload: 1,
    avatar: "https://i.pravatar.cc/40?img=2",
  },
  {
    id: 3,
    name: "Cindy Wu",
    workload: 5,
    avatar: "https://i.pravatar.cc/40?img=3",
  },
];

export default function AssignModal({ isOpen, onClose, onAssign }) {
  const [selectedAgentId, setSelectedAgentId] = useState("");

  const handleAssign = () => {
    const selectedAgent = mockAgents.find(
      (a) => a.id === parseInt(selectedAgentId)
    );
    if (selectedAgent) {
      onAssign(selectedAgent);
      setSelectedAgentId("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className=" rounded-sm shadow-md w-full max-w-md bg-gradient-to-br from-black via-gray-600 to-black border-gray-700 text-white p-6">
        <h2 className="text-lg font-semibold mb-4">Assign Support Request</h2>

        <div className="mb-4 ">
          <label className="block text-sm font-medium text-gray-200 mb-1">
            Assign to:
          </label>
          <select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 "
          >
            <option value="">Select an agent</option>
            {mockAgents.map((agent) => (
              <option c key={agent.id} value={agent.id}>
                {agent.name} - ({agent.workload} tickets)
              </option>
            ))}
          </select>
        </div>

        {/* Preview Selected Agent */}
        {selectedAgentId && (
          <div className="flex items-center gap-3 bg-gradient-to-br from-black via-gray-600 to-black border-gray-700 text-white p-6 rounded mb-4 border">
            <div>
              <div className="font-medium">
                {
                  mockAgents.find((a) => a.id === parseInt(selectedAgentId))
                    .name
                }
              </div>
              <div className="text-sm text-gray-200">
                Workload:{" "}
                {
                  mockAgents.find((a) => a.id === parseInt(selectedAgentId))
                    .workload
                }
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-red-500 rounded hover:bg-red-300 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            disabled={!selectedAgentId}
          >
            Assign
          </button>
        </div>
      </div>
    </div>
  );
}
