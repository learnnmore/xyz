import { useState, useEffect, useRef } from "react";

function NotificationsTab() {
  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Desktop notifications</h2>
      <div className="flex items-center justify-between mb-3">
        <span>Allow chat notifications</span>
        <input type="checkbox" checked readOnly className="accent-blue-600" />
      </div>
      <div className="text-sm text-gray-400 bg-gray-800 p-3 rounded mb-4">
        You are not getting notifications because desktop notifications are not
        enabled in your browser.
        <br />
        <a href="#" className="text-blue-400 underline">
          Enable notifications in your browser
        </a>
      </div>
      <div className="mb-4">
        <label className="block mb-1">Notification sounds</label>
        <select className="bg-gray-800 p-2 rounded w-full text-white">
          <option>Piggyback</option>
          <option>Chime</option>
          <option>Pop</option>
        </select>
      </div>
      <hr className="border-gray-700 my-4" />
      <h2 className="text-lg font-semibold mb-2">Email notifications</h2>
      <div className="flex items-center justify-between mb-3">
        <span>
          Get email notifications for unread direct messages or @mentions
        </span>
        <input type="checkbox" checked readOnly className="accent-blue-600" />
      </div>
      <h2 className="text-lg font-semibold mt-6 mb-2">Meet settings</h2>
      <button className="text-blue-400 underline text-sm">
        Manage notifications for incoming calls
      </button>
    </div>
  );
}

function MessagesTab() {
  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Message features</h2>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-medium">Smart Compose</p>
          <p className="text-sm text-gray-400">Show predictive writing suggestions</p>
        </div>
        <input type="checkbox" defaultChecked className="accent-blue-600" />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-medium">Smart Reply</p>
          <p className="text-sm text-gray-400">Show suggested replies when available</p>
        </div>
        <input type="checkbox" defaultChecked className="accent-blue-600" />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-medium">Auto-correct</p>
          <p className="text-sm text-gray-400">Enable auto-correct when composing a message</p>
        </div>
        <input type="checkbox" defaultChecked className="accent-blue-600" />
      </div>
    </div>
  );
}

function AccessTab() {
  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Access restrictions</h2>

      <div className="mb-6">
        <p className="font-medium mb-1">Who can message you?</p>
        <div className="flex flex-col gap-2 ml-2">
          <label className="inline-flex items-center">
            <input type="radio" name="messageAccess" defaultChecked className="accent-blue-600" />
            <span className="ml-2">Anyone</span>
          </label>
          <label className="inline-flex items-center">
            <input type="radio" name="messageAccess" className="accent-blue-600" />
            <span className="ml-2">Known senders only</span>
          </label>
        </div>
      </div>

      <div className="mb-6">
        <p className="font-medium mb-1">Who can invite you to a space?</p>
        <div className="flex flex-col gap-2 ml-2">
          <label className="inline-flex items-center">
            <input type="radio" name="inviteAccess" className="accent-blue-600" />
            <span className="ml-2">Anyone</span>
          </label>
          <label className="inline-flex items-center">
            <input type="radio" name="inviteAccess" defaultChecked className="accent-blue-600" />
            <span className="ml-2">Known senders only</span>
          </label>
        </div>
      </div>

      <div className="mb-4">
        <p className="font-medium mb-1">Blocked users</p>
        <button className="text-blue-500 hover:underline text-sm">Manage blocked users</button>
      </div>

      <div>
        <p className="font-medium mb-1">Blocked spaces</p>
        <button className="text-blue-500 hover:underline text-sm">Manage blocked spaces</button>
      </div>
    </div>
  );
}

function PlaceholderTab({ name }) {
  return (
    <div className="text-gray-400">
      <p>
        Settings for <strong>{name}</strong> will appear here.
      </p>
    </div>
  );
}

export default function SettingsModal({ onClose }) {
  const [selectedTab, setSelectedTab] = useState("Notifications");
  const modalRef = useRef();

  const tabs = ["Notifications", "Messages and media", "Access restrictions", "Data privacy"];

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handleClickOutside = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const tabContent = {
    Notifications: <NotificationsTab />,
    "Messages and media": <MessagesTab />,
    "Access restrictions": <AccessTab />,
    "Data privacy": <PlaceholderTab name="Data privacy" />,
  };

  return (
    <div
      className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleClickOutside}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-[#1e1f22] text-white w-[700px] h-[500px] rounded-lg shadow-lg flex relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
          aria-label="Close settings modal"
        >
          &times;
        </button>

        <div className="w-1/3 border-r border-gray-700 p-4 space-y-2" role="tablist" aria-orientation="vertical">
          {tabs.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={selectedTab === tab}
              onClick={() => setSelectedTab(tab)}
              className={`w-full text-left px-4 py-2 rounded ${
                selectedTab === tab
                  ? "bg-gray-700 text-white"
                  : "text-gray-400 hover:bg-gray-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="w-2/3 p-6 overflow-y-auto">{tabContent[selectedTab]}</div>
      </div>
    </div>
  );
}
