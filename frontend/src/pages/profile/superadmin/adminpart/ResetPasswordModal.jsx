import React from "react";

const ResetPasswordModal = ({ isOpen, onClose, adminEmail, onSend }) => {
  if (!isOpen) return null;

  return (
    <div>
      <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
        <div className="border p-4 rounded-2xl shadow-2xl mb-4 bg-gradient-to-br from-black via-gray-700 to-black border-gray-700 text-white p-6">
          <h2 className="text-lg font-semibold mb-4">Reset Password</h2>

          <p className="text-sm text-gray-200 mb-2">
            Are you sure you want to send a reset password link to:
          </p>

          <div className="text-blue-600 font-medium mb-4">{adminEmail}</div>

          <div className="flex justify-end space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onSend(adminEmail);
                onClose();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Send Reset Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordModal;
