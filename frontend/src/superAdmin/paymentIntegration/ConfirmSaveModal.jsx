export default function ConfirmSaveModal({ onClose }) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-gray-800 p-6 rounded-lg text-white space-y-4 w-full max-w-md">
          <h2 className="text-lg font-semibold">Confirm Settings Update</h2>
          <p>Are you sure you want to update payment settings?</p>
          <div className="flex justify-end space-x-2">
            <button onClick={onClose} className="px-3 py-1 bg-gray-600 rounded">Cancel</button>
            <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded">Confirm & Save</button>
          </div>
        </div>
      </div>
    );
  }
  