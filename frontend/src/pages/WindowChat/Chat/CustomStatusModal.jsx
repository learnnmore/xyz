import React from "react";

const CustomStatusModal = ({
  showModal,
  setShowModal,
  customStatus,
  setCustomStatus,
  setActiveStatus,
}) => {
  return (
    <>
      {showModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-[#1e1f22] rounded-lg shadow-lg w-[400px] p-6 text-white relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4">Add Custom Status</h2>

            <input
              type="text"
              maxLength={60}
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              placeholder="Enter status..."
              className="w-full px-4 py-2 mb-1 rounded bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="text-right text-xs text-gray-400 mb-4">
              {customStatus.length}/60
            </div>

            <div className="space-y-2 mb-5">
              {[
                { label: "Right Back", time: "30 min" },
                { label: "Off Sick" },
                { label: "Off Holiday" },
              ].map((status, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setActiveStatus(
                      status.time ? `${status.label} (${status.time})` : status.label
                    );
                    setShowModal(false);
                  }}
                  className="flex justify-between items-center px-4 py-2 bg-gray-800 rounded cursor-pointer hover:bg-gray-700 transition-colors"
                >
                  <span>{status.label}</span>
                  {status.time && (
                    <span className="text-xs text-gray-400">{status.time}</span>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                if (customStatus.trim()) {
                  setActiveStatus(customStatus);
                  setCustomStatus("");
                  setShowModal(false);
                }
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 transition-colors px-4 py-2 text-sm font-medium rounded"
            >
              Save Custom Status
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CustomStatusModal;
