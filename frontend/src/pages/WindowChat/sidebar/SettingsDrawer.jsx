import React from "react";
import { useSelector } from "react-redux";

const SettingsDrawer = ({
  showSettingsDrawer,
  messageAlerts,
  setMessageAlerts,
  pushNotifications,
  setPushNotifications,
  weeklySummary,
  setWeeklySummary,
  reactionAlerts,
  setReactionAlerts,
  autoDownloadAudio,
  setAutoDownloadAudio,
  autoDownloadPhotos,
  setAutoDownloadPhotos,
  autoDownloadVideos,
  setAutoDownloadVideos,
  autoDownloadDocuments,
  setAutoDownloadDocuments,
  autoDownloadFiles,
  setAutoDownloadFiles,
  fileInputRef,
  handleAvatarClick,
  handleFileChange,
  setShowSettingsDrawer,
  setName,
}) => {
  const toggleSwitch = (state, setState) => setState(!state);

  const userProfile = useSelector((state) => state?.employee?.profile);

  const NotificationToggles = [
    {
      label: "Message Alerts",
      state: messageAlerts,
      setState: setMessageAlerts,
    },
    {
      label: "Reaction Alerts",
      state: reactionAlerts,
      setState: setReactionAlerts,
    },
    {
      label: "Push Notifications",
      state: pushNotifications,
      setState: setPushNotifications,
    },
    {
      label: "Weekly Summary",
      state: weeklySummary,
      setState: setWeeklySummary,
    },
  ];

  const AutoDownloadToggles = [
    {
      label: "Photos",
      state: autoDownloadPhotos,
      setState: setAutoDownloadPhotos,
    },
    {
      label: "Audio",
      state: autoDownloadAudio,
      setState: setAutoDownloadAudio,
    },
    {
      label: "Videos",
      state: autoDownloadVideos,
      setState: setAutoDownloadVideos,
    },
    {
      label: "Documents",
      state: autoDownloadDocuments,
      setState: setAutoDownloadDocuments,
    },
    {
      label: "Files",
      state: autoDownloadFiles,
      setState: setAutoDownloadFiles,
    },
  ];

  return (
    <>
      {showSettingsDrawer && (
        <div className="fixed inset-0 z-50 flex bg-black bg-opacity-50">
          <div className="w-full max-w-[450px] bg-gray-900 h-full shadow-xl transform transition-all duration-300 ease-in-out translate-x-0 overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center p-5 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">Settings</h2>
              <button
                onClick={() => setShowSettingsDrawer(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-8">
  
              <section>
                <h3 className="text-lg font-semibold text-gray-300 mb-4">
                  👤 Profile
                </h3>
                <div className="flex flex-col items-center space-y-6">
                  <div
                    className="relative w-32 h-32 rounded-full border-4 border-blue-600 shadow-lg overflow-hidden cursor-pointer"
                    onClick={handleAvatarClick}
                    title="Click to change avatar"
                  >
                    <img
                      src={userProfile?.profileImage}
                      alt="User Avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                  <input
                    type="text"
                    value={userProfile?.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full max-w-md p-3 rounded bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    value={userProfile?.email}
                    disabled
                    placeholder="Email Address"
                    className="w-full max-w-md p-3 rounded bg-gray-800 text-white focus:outline-none"
                  />
                </div>
              </section>

              <hr className="border-gray-700" />
              <section>
                <h3 className="text-lg font-semibold text-gray-300 mb-4">
                  🔔 Notifications
                </h3>
                <div className="space-y-3">
                  {NotificationToggles.map(({ label, state, setState }) => (
                    <div
                      key={label}
                      className="flex justify-between items-center bg-gray-800 p-3 rounded"
                    >
                      <span>{label}</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={state}
                          onChange={() => toggleSwitch(state, setState)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:bg-green-500 transition"></div>
                        <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              <hr className="border-gray-700" />

              <section>
                <h3 className="text-lg font-semibold text-gray-300 mb-4">
                  🎨 Personal Settings
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block mb-1 text-gray-400">
                      Chat Wallpaper
                    </label>
                    <select className="w-full p-3 rounded bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>Default</option>
                      <option>Light Theme</option>
                      <option>Dark Theme</option>
                      <option>Nature</option>
                      <option>Abstract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 text-gray-400">
                      Text Size
                    </label>
                    <div className="flex items-center space-x-4">
                      <button className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition">
                        A-
                      </button>
                      <span className="text-white">Medium</span>
                      <button className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition">
                        A+
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <hr className="border-gray-700" />

              <section>
                <h3 className="text-lg font-semibold text-gray-300 mb-4">
                  💾 Storage
                </h3>
                <h4 className="text-md font-medium text-gray-400 mb-2">
                  Auto Downloads
                </h4>
                <div className="space-y-3">
                  {AutoDownloadToggles.map(({ label, state, setState }) => (
                    <div
                      key={label}
                      className="flex justify-between items-center bg-gray-800 p-3 rounded"
                    >
                      <span>{label}</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={state}
                          onChange={() => toggleSwitch(state, setState)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:bg-green-500 transition"></div>
                        <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-5"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="text-lg font-semibold text-gray-300 mb-4">
                  ⌨️ Keyboard Shortcuts
                </h3>
                <div className="space-y-3">
                  {[
                    ["New Chat", "Ctrl + N"],
                    ["Close Chat", "Esc"],
                    ["New Group", "Ctrl + G"],
                    ["Search", "Ctrl + F"],
                    ["Mark as Read", "Ctrl + R"],
                    ["Mute Chat", "Ctrl + M"],
                  ].map(([action, shortcut]) => (
                    <div
                      key={action}
                      className="flex justify-between bg-gray-800 p-3 rounded"
                    >
                      <span>{action}</span>
                      <span className="bg-gray-700 px-2 py-1 rounded text-sm">
                        {shortcut}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-5 border-t border-gray-700 bg-gray-900">
              <button className="w-full py-3 bg-green-600 rounded hover:bg-green-700 transition text-lg font-semibold">
                Save Changes
              </button>
            </div>
          </div>

          <div
            className="flex-1"
            onClick={() => setShowSettingsDrawer(false)}
          ></div>
        </div>
      )}
    </>
  );
};

export default SettingsDrawer;
