import React, { useState } from "react";

const ResetPasswordModal = ({ user, onClose }) => {
  const [autoSend, setAutoSend] = useState(true);

  const handleConfirm = () => {
    console.log(`Resetting password for ${user.name}. Auto-send: ${autoSend}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-md w-full max-w-md shadow-xl bg-box-dark">
        <h2 className="text-xl font-semibold mb-4">Reset Password</h2>
        <p className="mb-4">
          Do you want to reset the password for <strong>{user.name}</strong>?
        </p>
        <label className="flex items-center gap-2 mb-4">
          <input
            type="checkbox"
            checked={autoSend}
            onChange={() => setAutoSend(!autoSend)}
          />
          Auto-send reset email
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordModal;
