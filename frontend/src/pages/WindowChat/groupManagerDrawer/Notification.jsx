import { Bell } from "lucide-react";

const Notification = () => {
  return (
    <>
      <section>
        <h3 className="text-sm font-semibold uppercase text-gray-400 mb-3">
          <Bell size={16} className="inline mr-2" />
          Notifications
        </h3>
        <div className="bg-gray-800 p-4 rounded-lg space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-200">Mute Notifications</span>
            <input type="checkbox" className="toggle toggle-sm bg-gray-700" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-200">Receive Mentions Only</span>
            <input type="checkbox" className="toggle toggle-sm bg-gray-700" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-200">Show Popups</span>
            <input type="checkbox" className="toggle toggle-sm bg-gray-700" />
          </div>
          <button className="mt-3 w-full px-3 py-1 rounded bg-blue-600 text-sm text-white hover:bg-blue-700">
            Save Preferences
          </button>
        </div>
      </section>
    </>
  );
};

export default Notification;
