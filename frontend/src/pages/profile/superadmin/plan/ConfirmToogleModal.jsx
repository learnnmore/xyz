import React from "react";

const ConfirmToggleModal = ({ isOpen, onClose, onConfirm, plan }) => {
  if (!isOpen || !plan) return null;

  const isDeactivating = plan.status === "Active";

  return (
    <div className="fixed inset-0 bg-opacity-30 flex items-center backdrop-blur-sm justify-center z-50">
      <div className="bg-box-dark rounded-md shadow-lg w-full max-w-md p-6">
        <h2 className="text-lg font-semibold mb-4">
          {isDeactivating ? "Deactivate Plan" : "Activate Plan"}
        </h2>
        <p className="mb-4 text-gray-200">
          {isDeactivating
            ? "Are you sure you want to deactivate this plan? "
            : "Are you sure you want to reactivate this plan?"}
        </p>
        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm(plan.id);
              onClose();
            }}
            className={`px-4 py-2 text-sm text-white rounded ${
              isDeactivating
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {isDeactivating ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmToggleModal;
