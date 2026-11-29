import SidebarLayout from "../../layout/SidebarLayout";
import { useState } from "react";
import { motion } from "framer-motion";

export default function NotificationPage() {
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
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");
  const [recipient, setRecipient] = useState("all");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [replyModalOpen, setReplyModalOpen] = useState(false);
const [replyMessage, setReplyMessage] = useState("");
const [replyToNotification, setReplyToNotification] = useState(null);


  // Mock employee list (you'll fetch from API)
  const employees = ["emp001@bgt.com", "emp002@bgt.com", "emp003@bgt.com"];

  const handleSend = () => {
    const target = recipient === "all" ? "All Employees" : selectedEmployee;
    console.log("Message sent to:", target);
    console.log("Message:", message);
    // Here you'll call your backend API with the payload
    setShowModal(false);
    setMessage("");
    setSelectedEmployee("");
  };

  const pageSize = 5;
  const totalPages = 5;

  const getBadge = (status) => {
    const base = "text-xs font-semibold px-3 py-1 rounded-full";
    if (status === "Unread")
      return <span className={`${base} bg-green-600/20 text-green-400`}>Unread</span>;
    return <span className={`${base} bg-gray-500/20 text-gray-300`}>Read</span>;
  };

  return (
    <SidebarLayout role="manager">
      <div className="h-fit bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-6 text-white">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-6"
        >
          <h2 className="text-3xl font-bold tracking-tight">📢 Announcements</h2>
          <div className="space-x-3">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-lg text-sm transition"
              onClick={() => setShowModal(true)}
            >
              ✉️ <span className="hidden sm:inline">Send Message</span>
            </button>
          </div>
        </motion.div>

        {/* Announcements */}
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
                <button
  onClick={() => {
    setReplyToNotification(a);
    setReplyModalOpen(true);
  }}
  className="mt-2 text-sm text-blue-400 hover:underline"
>
  Reply
</button>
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

        {/* Message Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#1e293b] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-xl space-y-4">
              <h3 className="text-xl font-semibold text-white">Send Message</h3>
              <div className="space-y-2">
                <label className="text-sm bg-[#1e293b] text-gray-300">Send to:</label>
                <select
                  className="w-full bg-[#2e3c53] text-white p-2 rounded-md"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                >
                  <option value="all">All Employees</option>
                  <option value="individual">Specific Employee</option>
                </select>
                {recipient === "individual" && (
                  <select
                    className="w-full bg-[#2e3c53] text-white p-2 rounded-md mt-1"
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                  >
                    <option value="">Select Employee</option>
                    {employees.map((emp) => (
                      <option key={emp} value={emp}>
                        {emp}
                      </option>
                    ))}
                  </select>
                )}
                <textarea
                  className="w-full bg-white/10 text-white p-2 rounded-md mt-2"
                  rows={4}
                  placeholder="Enter your message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                ></textarea>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-md text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSend}
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}


{replyModalOpen && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-[#1e293b] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-xl space-y-4">
      <h3 className="text-xl font-semibold text-white">Reply to: {replyToNotification?.title}</h3>
      <textarea
        className="w-full bg-white/10 text-white p-2 rounded-md"
        rows={4}
        placeholder="Enter your reply"
        value={replyMessage}
        onChange={(e) => setReplyMessage(e.target.value)}
      ></textarea>
      <div className="flex justify-end space-x-3">
        <button
          onClick={() => {
            setReplyModalOpen(false);
            setReplyMessage("");
          }}
          className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-md text-sm"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            console.log("Reply sent for:", replyToNotification);
            console.log("Reply message:", replyMessage);
            // Send reply to backend here
            setReplyModalOpen(false);
            setReplyMessage("");
            setReplyToNotification(null);
          }}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm"
        >
          Send Reply
        </button>
      </div>
    </div>
  </div>
)}

      </div>
    </SidebarLayout>
  );
}
