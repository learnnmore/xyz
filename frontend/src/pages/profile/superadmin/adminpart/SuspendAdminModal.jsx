const SuspendAdminModal = ({ isOpen, onClose, onConfirm, adminName }) => {
  if (!isOpen) return null;

  return (
    <div className="borderrounded-2xl shadow-2xl mb-4 bg-gradient-to-br from-black via-gray-700 to-black border-gray-700 text-white p-6">
      <div className=" fixed inset-0 bg-black bg-opacity-30 background-blur-sm flex items-center justify-center ">
        <div className="  w-full max-w-sm border p-4 rounded-2xl shadow-2xl mb-4 bg-gradient-to-br from-black via-gray-700 to-black border-gray-700 text-white p-6">
          <h2 className="text-lg font-semibold mb-4">Suspend Admin</h2>
          <p className="mb-4 text-gray-200">
            Are you sure you want to suspend <strong>{adminName}</strong>? This
            action will restrict their access.
          </p>
          <div className="flex justify-end space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Confirm Suspend
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuspendAdminModal;
