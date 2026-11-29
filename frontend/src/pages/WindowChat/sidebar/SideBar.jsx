import { useEffect, useRef, useState } from "react";
import { Search, MessageSquarePlus, MoreVertical } from "lucide-react";
import SettingsDrawer from "./SettingsDrawer";
import GroupModal from "./GroupModal";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import { useDispatch, useSelector } from "react-redux";
import {
  incrementUnreadCount,
  resetUnreadCount,
  selectChat,
  setChatList,
  updateAllUnreadCounts,
} from "../../../redux/chatSlice";
import socket from "../../../utils/socket";

export default function Sidebar({ searchQuery, setSearchQuery }) {
  const [activeTab, setActiveTab] = useState("all");
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);

  const dispatch = useDispatch();
  const selectedChat = useSelector((state) => state.chat.selectedChat);

  const chatList = useSelector((state) => state.chat.chatList);
  const typingUsers = useSelector((state) => state.chat.typingUsers);

  const currentUser = useSelector((state) => state?.employee?.profile?.id);

  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [searchUserQuery, setSearchUserQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [avatar, setAvatar] = useState(
    "https://media.licdn.com/dms/image/v2/D5603AQExMQzZh5TZQA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714241785466?e=1753920000&v=beta&t=wcS9Jo30Z2rDpv4Dqtk-CNqi7PtoctKxsA17xB8-euE"
  );
  const [name, setName] = useState("");
  const email = "user@example.com";
  const fileInputRef = useRef(null);

  const [messageAlerts, setMessageAlerts] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [reactionAlerts, setReactionAlerts] = useState(false);
  const [autoDownloadPhotos, setAutoDownloadPhotos] = useState(false);
  const [autoDownloadAudio, setAutoDownloadAudio] = useState(false);
  const [autoDownloadVideos, setAutoDownloadVideos] = useState(false);
  const [autoDownloadDocuments, setAutoDownloadDocuments] = useState(false);
  const [autoDownloadFiles, setAutoDownloadFiles] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const response = await axiosInstanceEmployee.get("/chat/chatlist", {
          withCredentials: true,
        });
        dispatch(setChatList(response.data.chatList));
      } catch (error) {
        console.error("Failed to fetch chat list:", error);
      }
    };

    fetchChats();
  }, [dispatch]);

  useEffect(() => {
    const fetchUnreadCounts = async () => {
      try {
        const res = await axiosInstanceEmployee.get("/chat/unread_counts", {
          withCredentials: true,
        });

        if (res.data.success) {
          dispatch(updateAllUnreadCounts(res.data.data));
        }
      } catch (err) {
        console.error("Failed to fetch unread counts", err);
      }
    };

    if (chatList?.length > 0) {
      fetchUnreadCounts();
    }
  }, [chatList?.length, dispatch]);

  useEffect(() => {
    const handleNewMessage = (data) => {
      console.log("Client received new_message_notification:", data);
      const { conversationId } = data;

      if (selectedChat?._id === conversationId) {
        console.log("Notification ignored, chat open:", conversationId);
        return;
      }

      dispatch(incrementUnreadCount(data));
    };

    socket.on("new_message_notification", handleNewMessage);

    return () => {
      socket.off("new_message_notification", handleNewMessage);
    };
  }, [selectedChat, dispatch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatar(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUsers((prev) =>
      prev.includes(user) ? prev.filter((u) => u !== user) : [...prev, user]
    );
  };

  const handleCreateGroup = () => {
    if (!groupName.trim()) return alert("Group name is required");
    if (selectedUsers.length === 0)
      return alert("Please select at least one member");

    const groupData = {
      name: groupName,
      description: groupDescription,
      members: selectedUsers,
    };
    console.log("Creating group:", groupData);

    setShowGroupModal(false);
    setGroupName("");
    setGroupDescription("");
    setSelectedUsers([]);
    setSearchUserQuery("");
  };

  const handleSelectChat = async (chat) => {
    if (selectedChat) {
      console.log("Leaving room:", selectedChat._id);
      socket.emit("leave_room", selectedChat._id);
    }

    dispatch(selectChat(chat));
    console.log("Joining room:", chat._id);
    socket.emit("join_room", chat._id);

    dispatch(resetUnreadCount(chat._id));

    try {
      await axiosInstanceEmployee.patch(
        `/chat/message-markasread/${chat._id}`,
        null,
        { withCredentials: true }
      );
      console.log("Marked as read on server");
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };
  return (
    <div className="relative w-72 h-screen bg-gray-900 text-white flex flex-col border-r border-gray-700">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <img
          src="/photo3.png"
          alt="icon"
          className="w-10 h-10 ml-8 rounded-full"
        />
        <div className="flex space-x-2">
          <button
            onClick={() => setShowGroupModal(true)}
            className="p-2 hover:bg-gray-700 rounded"
          >
            <MessageSquarePlus size={20} />
          </button>
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-700 rounded"
            >
              <MoreVertical size={20} />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-40 bg-gray-800 rounded shadow-lg z-50">
                <button
                  onClick={() => {
                    setShowSettingsDrawer(true);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                >
                  Settings
                </button>
                <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700">
                  Archive
                </button>
                <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700">
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <SettingsDrawer
          showSettingsDrawer={showSettingsDrawer}
          setShowSettingsDrawer={setShowSettingsDrawer}
          messageAlerts={messageAlerts}
          setMessageAlerts={setMessageAlerts}
          pushNotifications={pushNotifications}
          setPushNotifications={setPushNotifications}
          weeklySummary={weeklySummary}
          setWeeklySummary={setWeeklySummary}
          reactionAlerts={reactionAlerts}
          setReactionAlerts={setReactionAlerts}
          autoDownloadAudio={autoDownloadAudio}
          setAutoDownloadAudio={setAutoDownloadAudio}
          autoDownloadPhotos={autoDownloadPhotos}
          setAutoDownloadPhotos={setAutoDownloadPhotos}
          autoDownloadVideos={autoDownloadVideos}
          setAutoDownloadVideos={setAutoDownloadVideos}
          autoDownloadDocuments={autoDownloadDocuments}
          setAutoDownloadDocuments={setAutoDownloadDocuments}
          autoDownloadFiles={autoDownloadFiles}
          setAutoDownloadFiles={setAutoDownloadFiles}
          avatar={avatar}
          fileInputRef={fileInputRef}
          handleAvatarClick={handleAvatarClick}
          handleFileChange={handleFileChange}
          name={name}
          setName={setName}
          email={email}
        />
      </div>

      <div className="p-4">
        <div className="flex items-center bg-gray-800 rounded px-2">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent flex-1 px-2 py-1 text-sm focus:outline-none text-white"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        {["all", "unread", "groups"].map((tab) => (
          <button
            key={tab}
            className={`flex-1 text-center py-2 ${
              activeTab === tab ? "border-b-2 border-blue-500" : ""
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Chat List */}

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
        {chatList
          ?.filter((chat) => {
            if (activeTab === "groups") return chat.type === "group";
            if (activeTab === "unread") return chat.unreadCount > 0;
            return true; 
          })
          .map((chat) => {
            const isSelected = selectedChat?._id === chat._id;
            const hasUnread = chat.unreadCount > 0;
            const isTyping = typingUsers?.[chat._id];

            const displayName =
              chat.type === "group"
                ? chat.groupInfo?.name
                : chat.otherParticipant?.name;

            const displayImage =
              chat.type === "group"
                ? chat.groupInfo?.avatarUrl
                : chat?.otherParticipant?.image?.url;

            return (
              <div
                key={chat._id}
                onClick={() => handleSelectChat(chat)}
                className={`p-3 rounded cursor-pointer flex items-center space-x-3 
            hover:bg-gray-700
            ${isSelected ? "bg-gray-800" : ""}
            ${hasUnread ? "font-semibold bg-gray-700" : ""}
          `}
              >
                <div className="w-10 h-10 bg-gray-600 rounded-full overflow-hidden">
                  <img
                    src={displayImage || "default-avatar.png"}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1">
                  <div className="text-sm flex justify-between items-center">
                    <span>{displayName}</span>
                    {hasUnread && (
                      <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-gray-400 truncate max-w-[200px]">
                    {isTyping ? (
                      <span className="italic text-red-400">typing...</span>
                    ) : chat.lastMessage ? (
                      typeof chat.lastMessage === "object" ? (
                        chat.lastMessage.sender?.id === currentUser ? (
                          <>You: {chat.lastMessage.text}</>
                        ) : (
                          <>{chat.lastMessage.text}</>
                        )
                      ) : (
                        chat.lastMessage
                      )
                    ) : (
                      "No messages yet"
                    )}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Group Modal */}
      <GroupModal
        handleUserSelect={handleUserSelect}
        handleCreateGroup={handleCreateGroup}
        showGroupModal={showGroupModal}
        setShowGroupModal={setShowGroupModal}
        groupName={groupName}
        setGroupName={setGroupName}
        groupDescription={groupDescription}
        setGroupDescription={setGroupDescription}
        searchUserQuery={searchUserQuery}
        setSearchUserQuery={setSearchUserQuery}
        selectedUsers={selectedUsers}
      />
    </div>
  );
}
