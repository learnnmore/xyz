import { useState } from "react";
import { motion } from "framer-motion";
import SidbarForCompany from "../../layout/SidbarForCompany";

export default function CompanyNotification() {
  const announcements = [
    {
      id: 1,
      title: "Holiday Schedule Updated",
      time: "2025-04-10 09:15 AM",
      description: "Please note updated holidays for the next quarter.",
      status: "Unread",
    },
    {
      id: 2,
      title: "Monthly Meeting Reminder",
      time: "2025-04-08 04:00 PM",
      description: "Don't forget the all-hands meeting on Friday.",
      status: "Read",
    },
  ];

  const [currentPage, setCurrentPage] = useState(1);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const pageSize = 5;
  const totalPages = 5;

  const getBadge = (status) => {
    const base = "text-xs font-semibold px-3 py-1 rounded-full";
    if (status === "Unread")
      return <span className={`${base} bg-green-600/20 text-green-400`}>Unread</span>;
    return <span className={`${base} bg-gray-500/20 text-gray-300`}>Read</span>;
  };

  return (
    <SidbarForCompany>
      <div className="h-full bg-gradient-to-br from-[#050505] to-[#222730] p-6 text-white">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-6"
        >
          <h2 className="text-3xl font-bold tracking-tight">📢 Announcements</h2>

          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-lg text-sm transition"
          >
            + <span className="hidden sm:inline">Create Announcement</span>
          </button>
        </motion.div>

        {/* Conditionally Rendered Notify Form */}
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-8 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-md space-y-4"
          >
            <h3 className="text-xl font-semibold">📨 New Announcement</h3>
            <input
              type="text"
              placeholder="Title"
              className="w-full px-4 py-2 rounded-xl bg-gray-800 text-white border border-gray-600 placeholder-gray-400"
            />
            <textarea
              rows={4}
              placeholder="Description"
              className="w-full px-4 py-2 rounded-xl bg-gray-800 text-white border border-gray-600 placeholder-gray-400"
            />
            <h4 className="text-md font-semibold mt-2">🔔 Notify Options</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition">
                Notify All Members
              </button>
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition">
                Notify All Managers
              </button>
              <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-xl transition">
                Notify All Employees
              </button>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <input
                  type="text"
                  placeholder="Search Manager or Team"
                  className="w-full px-4 py-2 rounded-xl bg-gray-800 text-white border border-gray-600 placeholder-gray-400"
                />
                <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl transition">
                  Notify
                </button>
              </div>
            </div>
            <div className="text-right">
              {/* <button className="mt-4 bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 rounded-xl transition">
                Publish Announcement
              </button> */}
            </div>
          </motion.div>
        )}

        {/* List of Announcements */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1 },
            },
          }}
          className="space-y-4"
        >
          {announcements.map((a) => (
            <motion.div
              key={a.id}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-md flex justify-between items-start"
            >
              <div>
                <h3 className="text-lg font-semibold text-white">{a.title}</h3>
                <p className="text-xs text-gray-400">{a.time}</p>
                <p className="text-sm text-gray-300 mt-1">{a.description}</p>
              </div>
              <div>{getBadge(a.status)}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Pagination */}
        <div className="mt-8 flex justify-center">
          <nav className="flex items-center space-x-2">
            <button
              className="w-8 h-8 rounded-full border border-gray-600 text-gray-300 hover:bg-gray-700 transition"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            >
              &lt;
            </button>
            {[1, 2, 3, 4, 5].map((p) => (
              <button
                key={p}
                className={`w-8 h-8 rounded-full border transition ${
                  p === currentPage
                    ? "bg-blue-600 text-white"
                    : "border-gray-600 text-gray-300 hover:bg-gray-700"
                }`}
                onClick={() => setCurrentPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              className="w-8 h-8 rounded-full border border-gray-600 text-gray-300 hover:bg-gray-700 transition"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            >
              &gt;
            </button>
          </nav>
        </div>
      </div>
    </SidbarForCompany>
  );
}
