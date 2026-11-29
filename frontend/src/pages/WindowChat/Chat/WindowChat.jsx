import React, { use, useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import Sidebar from "../sidebar/SideBar";
import ActiveDropdown from "./ActiveDropdown";
import CustomStatusModal from "./CustomStatusModal";
import ChatWindow from "../window/ChatWindow";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import socket from "../../../utils/socket";
import { useDispatch, useSelector } from "react-redux";
import { setChatList } from "../../../redux/chatSlice";
import ChatSidebar from "../../layout/ChatSidebar";

const WindowChat = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatus, setActiveStatus] = useState("Active");
  const [showSidebar, setShowSidebar] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [customStatus, setCustomStatus] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [loadingUserId, setLoadingUserId] = useState(null);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotificationDropdown, setShowNotificationDropdown] =
    useState(false);

  const employe = useSelector((state) => state?.employee?.profile);
  let role = "";
  if (employe) {
    role = "employee";
  } else {
    role = "manager";
  }
  const userId = useSelector((state) => state?.employee?.profile?.id);
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axiosInstanceEmployee.get("chat/all-notifications", {
          withCredentials: true,
        });

        if (res.data.success) {
          dispatch(setChatList(res.data.chatList));
          const oldNotifs = res.data.notifications.map((note) => ({
            id: note._id,
            isRead: note.isRead,
            message:
              note.message ||
              `${
                note.data?.inviterName || "Someone"
              } invited you. Please check your email.`,
          }));

          setNotifications(oldNotifs);
        }
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };

    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await axiosInstanceEmployee.patch(
        `chat/mark-read/${id}`,
        {},
        { withCredentials: true }
      );

      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.log("Error marking as read:", error);
    }
  };

useEffect(() => {
  console.log("🧪 useEffect triggered. socket:", socket, "userId:", userId);

  if (socket && userId) {
    console.log("📡 Registering user with socket:", userId);
    socket.emit("register_user", userId);
  }
}, [socket, userId]);


  useEffect(() => {
    const handleAcceptNotification = (data) => {
      const newNotif = {
        id: data.data._id,
        isRead: data.data.isRead || false,
        message:
          data.data.message ||
          `${
            data.data.accepterName || data.data.name
          } has accepted your invitation! Now you can chat.`,
      };

      setNotifications((prev) => [newNotif, ...prev]);
      setShowNotificationDropdown(true);
    };

    socket.on("invitation_accepted_notification", handleAcceptNotification);

    return () => {
      socket.off("invitation_accepted_notification", handleAcceptNotification);
    };
  }, []);

  useEffect(() => {
    const handler = (data) => {
      const newNotif = {
        id: data.data._id,
        isRead: data.data.isRead || false,
        message:
          data.data.message ||
          `You Got Invitation from ${data.data.inviterName}. Please Check Your Email.`,
      };

      setNotifications((prev) => [newNotif, ...prev]);
      setShowNotificationDropdown(true);
    };

    socket.on("new_invitation", handler);

    return () => {
      socket.off("new_invitation", handler);
    };
  }, []);

  const menuRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const getAllUsers = async () => {
      if (searchEmail.trim() === "") {
        setUsers([]);
        return;
      }

      try {
        const { data } = await axiosInstanceEmployee.get(
          `/chat/search-user?search=${encodeURIComponent(searchEmail)}`
        );

        const fetchedUsers = data.emails.map((u) => ({
          id: u.id,
          email: u.email,
          image: u.image,
          model: u.model,
          name: u.name || "",
        }));

        setUsers(fetchedUsers);
      } catch (error) {
        console.error("Error fetching users:", error);
        setUsers([]);
      }
    };

    const debounce = setTimeout(() => {
      getAllUsers();
    }, 300);

    return () => clearTimeout(debounce);
  }, [searchEmail]);

  const statusOptions = [
    { label: "Active", color: "bg-green-500" },
    { label: "Do not disturb", color: "bg-red-500" },
    { label: "Set as away", color: "bg-yellow-500" },
  ];

  const filteredUsers = users.filter((user) =>
    user.email.toLowerCase().includes(searchEmail.toLowerCase())
  );

  const handleInvite = async (userObj) => {
    setLoadingUserId(userObj.id);
    try {
      const body = {
        invitedUserId: userObj.id,
        invitedUserModel: userObj.model,
        invitedUserName: userObj.name,
        invitedUserEmail: userObj.email,
      };
      console.log(body);

      const { data } = await axiosInstanceEmployee.post(
        "/chat/send-invitation",
        body,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        notifySuccess(data.message);

        if (socket.connected) {
          socket.emit("register_user", userId);
          console.log("User joined socket room:", userId);
        } else {
          socket.on("connect", () => {
            socket.emit("register_user", userId);
            console.log(
              "Socket connect hone ke baad user joined socket room:",
              userId
            );
          });
        }
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    } finally {
      setLoadingUserId(null);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <ChatSidebar role={role}>
      <div className=" flex flex-col md:flex-row h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-black text-white">
        <aside className="hidden md:block w-72 border-r border-gray-800 bg-gray-900/60 backdrop-blur">
          <Sidebar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </aside>

        <main className="flex flex-col flex-grow">
          <header className="flex flex-wrap gap-3 justify-between items-center p-4 border-b border-gray-800 bg-gray-900/60 backdrop-blur z-40">
            <button
              onClick={() => setShowSidebar(true)}
              className="md:hidden bg-gray-800 text-white px-3 py-1 rounded hover:bg-gray-700 transition"
            >
              ☰ Menu
            </button>

            <div className="relative w-full max-w-md" ref={menuRef}>
              <input
                type="email"
                placeholder="Add user by email"
                className="w-full bg-gray-800 px-4 py-2 rounded text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
              />
            </div>

            <button
              onClick={() =>
                setShowNotificationDropdown(!showNotificationDropdown)
              }
              className="relative bg-gray-800 text-white p-2 rounded-full hover:bg-gray-700 transition"
            >
              <Bell className="w-6 h-6" />
              {notifications.length > 0 && (
                <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full px-1">
                  {notifications.length}
                </span>
              )}
            </button>

            <div className="relative z-50" ref={menuRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="bg-gray-800 text-white px-4 py-2 rounded text-sm flex items-center justify-between min-w-[150px] hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      statusOptions.find((opt) => opt.label === activeStatus)
                        ?.color
                    }`}
                  />
                  <span className="truncate">{activeStatus}</span>
                </div>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              <ActiveDropdown
                dropdownOpen={dropdownOpen}
                statusOptions={statusOptions}
                setActiveStatus={setActiveStatus}
                setDropdownOpen={setDropdownOpen}
                activeStatus={activeStatus}
                setShowModal={setShowModal}
              />

              <CustomStatusModal
                showModal={showModal}
                customStatus={customStatus}
                setActiveStatus={setActiveStatus}
                setCustomStatus={setCustomStatus}
                setShowModal={setShowModal}
              />
            </div>
          </header>

          {showNotificationDropdown && (
            <div
              className="absolute right-[10%] top-[60px] mt-2 w-[500px] bg-gray-900 border border-gray-700 rounded shadow-lg z-50"
              ref={dropdownRef}
            >
              <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                <h2 className="text-sm font-semibold text-white">
                  Notifications
                </h2>
                <button
                  onClick={() => setShowNotificationDropdown(false)}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  ✖
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 border-b border-gray-800 text-sm cursor-pointer flex justify-between items-center ${
                        notif.isRead
                          ? "bg-gray-700 text-gray-400"
                          : "bg-gray-900 text-white"
                      }`}
                    >
                      <div>{notif.message}</div>
                      {!notif.isRead && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notif.id);
                          }}
                          className="ml-4 text-blue-400 hover:text-blue-600 text-xs"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-gray-400 text-sm text-center">
                    No notifications
                  </div>
                )}
              </div>
            </div>
          )}

          <section className="flex-grow overflow-y-auto relative">
            {searchEmail ? (
              <div className="absolute top-5 left-4 w-full max-w-md bg-gray-900 border border-gray-800 rounded shadow-lg max-h-[calc(100vh-5rem)] overflow-y-auto z-50 p-2">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex justify-between items-center gap-3 px-4 py-3 hover:bg-gray-800 border-b border-gray-800 cursor-pointer"
                      onClick={() => handleInvite(user.email)}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            user.image.url ||
                            `https://ui-avatars.com/api/?name=${user.name}`
                          }
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInvite(user);
                        }}
                        className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1 cursor-pointer rounded transition flex items-center justify-center"
                        disabled={loadingUserId === user.id}
                      >
                        {loadingUserId === user.id ? (
                          <svg
                            className="animate-spin h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            ></path>
                          </svg>
                        ) : (
                          "Invite"
                        )}
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-sm text-gray-400 text-center">
                    No users found
                  </div>
                )}
              </div>
            ) : (
              <ChatWindow />
            )}
          </section>
        </main>

        {showSidebar && (
          <>
            <div
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setShowSidebar(false)}
            />
            <aside className="fixed top-0 left-0 h-full w-76 bg-gray-900 z-50 px-4 overflow-y-auto transition duration-700 transform translate-x-0">
              <button
                onClick={() => setShowSidebar(false)}
                className="mb-4 text-white fixed top-4 z-50 left-2 bg-gray-800 px-3 py-1 rounded hover:bg-gray-700 transition"
              >
                X
              </button>
              <Sidebar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            </aside>
          </>
        )}
      </div>
    </ChatSidebar>
  );
};

export default WindowChat;
