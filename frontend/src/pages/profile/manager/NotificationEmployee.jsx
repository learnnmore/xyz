import React, { useState, useEffect } from "react";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import usePagination from "../../../hooks/usePagination";
import PaginationControls from "../../../components/ui/PaginationControls";
import { useSelector } from "react-redux";
import useNotifications from "../../../hooks/useNotifications";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import { useTheme } from "../../../theme/ThemeContext";


// Add shimmer effect for skeleton loader
const shimmerStyle = `
  .shimmer {
    position: relative;
    overflow: hidden;
  }
  .shimmer::after {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(90deg, rgba(55,65,81,0) 0%, rgba(255,255,255,0.13) 50%, rgba(55,65,81,0) 100%);
    animation: shimmer-move 1.2s infinite;
  }
  @keyframes shimmer-move {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;

// Skeleton loader for notifications
const NotificationSkeleton = () => (
  <div className="space-y-4 animate-pulse">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="bg-gray-900/70 p-4 rounded-xl shadow-md">
        <div className="flex justify-between items-center mb-2">
          <div>
            <div className="h-5 w-40 bg-gray-700 shimmer rounded mb-2" />
            <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
          </div>
          <div className="h-4 w-16 bg-gray-700 shimmer rounded" />
        </div>
        <div className="h-4 w-56 bg-gray-700 shimmer rounded mb-1" />
        <div className="h-4 w-40 bg-gray-700 shimmer rounded mb-1" />
        <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
      </div>
    ))}
  </div>
);

const NotificationEmployee = () => {
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(null);

  const {
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    paginatedData: notifications,
  } = usePagination(allNotifications, 10); // show 5 per page

  const employeeId = useSelector((state) => state.employee.profile?.id);

  // Fetch notifications from backend when employeeId changes
  useEffect(() => {
    if (!employeeId) return;

    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const response = await axiosInstanceEmployee.get("/notifications/see", {
          withCredentials: true,
        });
        setAllNotifications(response.data);
      } catch (error) {
        console.error("Failed to load notifications:", error.response?.data || error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [employeeId]);

  // WebSocket-based notification handler
  useNotifications(employeeId, (data) => {
    if (!data || !data.message || !data.createdAt || !data.title) return;
    setAllNotifications((prev) => [data, ...prev]);
  });

  const getBadge = (unread) => {
    const base = "text-xs font-semibold px-3 py-1 rounded-full";
    return unread
      ? <span className={`${base} bg-gray-500/20 text-gray-300`}>Read</span>
      : <span className={`${base} bg-green-600/20 text-green-400`}>Unread</span>;
  };

  const toggleAccordion = async (index) => {
    const notification = notifications[index];
    const alreadyOpen = openIndex === index;
    setOpenIndex(alreadyOpen ? null : index);

    // Mark as read if not already
    if (!notification.isRead) {
      try {
        await axiosInstanceEmployee.patch(`/notifications/mark-as-read/${notification._id}`);
        setAllNotifications((prev) =>
          prev.map((n) =>
            n._id === notification._id ? { ...n, isRead: true } : n
          )
        );
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    }
  };

  const { theme, toggleTheme } = useTheme();

  return (
    <SidebarLayoutEmployee>
      <style>{shimmerStyle}</style>
      <div className="h-fit bg-box-dark p-6 rounded-lg text-white">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 flex justify-between items-center"
        >
          <h2 className="text-3xl font-bold tracking-tight">📢 Announcements</h2>
        </motion.div>

        <div className="space-y-4">
          {loading ? (
            <NotificationSkeleton />
          ) : notifications?.length > 0 ? (
            <>
              {notifications.map((item, index) => (
                <div
                  key={item._id}
                  className="bg-gray-900/70 p-4 rounded-xl shadow-md"
                >
                  <div
                    className="flex justify-between items-center cursor-pointer"
                    onClick={() => toggleAccordion(index)}
                  >
                    <div>
                      <h3 className="text-xl font-semibold">{item.title}</h3>
                      <p className="text-sm text-slate-400">
                        From: {item?.sender?.name || item?.sender?.jobInfo?.name} -{" "}
                        {new Date(item?.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </p>
                    </div>
                    {getBadge(item.isRead)}
                    {openIndex === index ? <ChevronUp /> : <ChevronDown />}
                  </div>
                  {openIndex === index && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3"
                    >
                      <p className="text-white">{item.message}</p>
                      <p className="text-gray-400 text-xs">
                        {item?.createdAt?.slice(0, 10)}
                      </p>
                    </motion.div>
                  )}
                </div>
              ))}
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                nextPage={nextPage}
                prevPage={prevPage}
              />
            </>
          ) : (
            <div className="text-center text-gray-400 mt-10">No notifications found.</div>
          )}
        </div>
      </div>
    </SidebarLayoutEmployee>
  );
};

export default NotificationEmployee;
