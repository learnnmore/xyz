import axiosInstance from "../../../../../components/ui/reusable/axiosInstance";
import { notifySuccess } from "../../../../../components/ui/reusable/toast";

const SuspendModal = ({ user, onClose }) => {
  const handleConfirm = async () => {
    try {
      const { data } = await axiosInstance.put(
        `/company/suspend/${user._id}`,
        {},
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        notifySuccess(data.message);
      }

      onClose();
    } catch (error) {
      console.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-md w-full max-w-md shadow-xl bg-box-dark">
        <h2 className="text-xl font-semibold mb-4">Suspend User</h2>
        <p className="mb-2">
          Are you sure you want to suspend <strong>{user.name}</strong>?
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuspendModal;
