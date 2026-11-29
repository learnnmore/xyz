import React, { useState, useMemo } from "react";

const sampleNotifications = [
  {
    id: 1,
    project: "Payroll System",
    taskType: "Bug",
    message: "Attendance bug fixed",
    date: "2025-06-01",
    priority: "High",
    read: false,
  },
  {
    id: 2,
    project: "Shift Tracker",
    taskType: "Feature",
    message: "New night shift added",
    date: "2025-06-01",
    priority: "Medium",
    read: true,
  },
  {
    id: 3,
    project: "Payroll System",
    taskType: "Bug",
    message: "Fix in salary calculation",
    date: "2025-06-02",
    priority: "High",
    read: false,
  },
  {
    id: 4,
    project: "Payroll System",
    taskType: "Task",
    message: "Prepare monthly report",
    date: "2025-06-02",
    priority: "Low",
    read: true,
  },
  {
    id: 5,
    project: "Shift Tracker",
    taskType: "Feature",
    message: "Add reminder for shifts",
    date: "2025-06-03",
    priority: "Medium",
    read: false,
  },
];

// Helper: group notifications by date
const groupByDate = (notifications) => {
  return notifications.reduce((groups, notification) => {
    if (!groups[notification.date]) groups[notification.date] = [];
    groups[notification.date].push(notification);
    return groups;
  }, {});
};

const priorityColors = {
  High: "bg-red-600",
  Medium: "bg-yellow-600",
  Low: "bg-green-600",
};

export default function NotificationsCenter() {
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [filters, setFilters] = useState({
    project: "All",
    taskType: "All",
  });

  const uniqueProjects = ["All", ...new Set(notifications.map((n) => n.project))];
  const uniqueTaskTypes = ["All", ...new Set(notifications.map((n) => n.taskType))];

  // Filter notifications based on selected filters
  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      return (
        (filters.project === "All" || n.project === filters.project) &&
        (filters.taskType === "All" || n.taskType === filters.taskType)
      );
    });
  }, [notifications, filters]);

  // Group filtered notifications by date
  const grouped = useMemo(() => groupByDate(filteredNotifications), [filteredNotifications]);

  // Toggle read/unread status
  const toggleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read: !n.read } : n
      )
    );
  };

  return (
    <div className="bg-gray-950 text-white min-h-screen p-6">
    <div className="max-w-4xl  mx-auto p-6 bg-gray-900 text-white rounded-lg shadow-lg">
      <h1 className="text-3xl mb-6 font-bold">Notifications Center</h1>

      {/* Filters */}
      <div className="flex gap-4 mb-6 flex-wrap">
        <select
          className="bg-gray-800 p-2 rounded"
          value={filters.project}
          onChange={(e) => setFilters((f) => ({ ...f, project: e.target.value }))}
        >
          {uniqueProjects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          className="bg-gray-800 p-2 rounded"
          value={filters.taskType}
          onChange={(e) => setFilters((f) => ({ ...f, taskType: e.target.value }))}
        >
          {uniqueTaskTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Notifications grouped by date */}
      {Object.keys(grouped).length === 0 && (
        <p className="text-gray-400">No notifications found.</p>
      )}

      {Object.entries(grouped).map(([date, notifs]) => (
        <div key={date} className="mb-8">
          <h2 className="text-xl font-semibold border-b border-gray-700 pb-1 mb-4">
            {new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h2>
          <ul className="space-y-3">
            {notifs
              // Sort by priority High > Medium > Low
              .sort((a, b) => {
                const order = { High: 1, Medium: 2, Low: 3 };
                return order[a.priority] - order[b.priority];
              })
              .map((notif) => (
                <li
                  key={notif.id}
                  className={`flex justify-between items-center p-4 rounded-md cursor-pointer
                  ${notif.read ? "bg-gray-800" : "bg-gray-700 border-2 border-yellow-400"}`}
                  onClick={() => toggleRead(notif.id)}
                  title="Click to mark read/unread"
                >
                  <div>
                    <span className={`inline-block w-3 h-3 rounded-full mr-3 ${priorityColors[notif.priority]}`}></span>
                    <strong>{notif.project}</strong> - {notif.taskType}: {notif.message}
                  </div>
                  <div className="text-sm italic text-gray-400">
                    {notif.read ? "Read" : "Unread"}
                  </div>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
    </div>
  );
}
