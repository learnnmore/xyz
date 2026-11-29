import { useState, useRef, useEffect } from "react";
import {
  Settings,
  ImagePlus,
  Smile,
  Camera,
  Search,
  PlusCircle,
  Mic,
  MapPin,
  FileText,
  PhoneIncoming,
  PhoneOff,
  User,
  Video,
  Image,
  File,
  BarChart2,
  Calendar,
  Phone,
  PhoneCall,
} from "lucide-react";

import EmojiPicker from "emoji-picker-react";
import GroupManagerModal from "./GroupManagerModal";
import SettingsModal from "../SettingModal";
import { Grid } from "@giphy/react-components";
import { GiphyFetch } from "@giphy/js-fetch-api";
import { useSelector, useDispatch } from "react-redux";
import socket from "../../../utils/socket";
import {
  updateChatInList,
  selectChat,
  setTypingUser,
} from "../../../redux/chatSlice.js";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import CallComponent from "../CallComponent.jsx";
import { HMSRoomProvider } from "@100mslive/hms-video-react";

export default function ChatWindow() {
  const gf = new GiphyFetch(import.meta.env.VITE_GIPHY_API);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showUploadOptions, setShowUploadOptions] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showCallOptions, setShowCallOptions] = useState(false);

  const [showCallUI, setShowCallUI] = useState(false);
  const [callType, setCallType] = useState("audio");
  const [token, setToken] = useState(null);
  const [isCaller, setIsCaller] = useState(null);
  const [incomingCall, setIncomingCall] = useState({
    show: false,
    fromUserId: null,
    name: "",
    roomId: "",
    type: "",
    image: "",
  });

  const [showGifPicker, setShowGifPicker] = useState(false);
  const [callStartTime, setCallStartTime] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef(null);

  const dispatch = useDispatch();
  const chatList = useSelector((state) => state?.chat?.chatList);

  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const callOptionsRef = useRef(null);
  const menuRef = useRef(null);
  let typingTimeout = useRef(null);

  const selectedChat = useSelector((state) => state.chat.selectedChat);

  const userId = useSelector((state) => state?.employee?.profile?.id);

  const userInfo = useSelector((state) => state?.employee?.profile);

  const receiverId = selectedChat?.otherParticipant?.id;

  // const currentChat = chatList?.find((chat) => chat._id === selectedChat?._id);

  const startCallTimer = () => {
    setCallStartTime(Date.now());
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const stopCallTimer = () => {
    clearInterval(timerRef.current);
    setCallStartTime(null);
    setCallDuration(0);
  };

  useEffect(() => {
    if (socket && userId) {
      console.log("📡 Registering user with socket:", userId);
      socket.emit("register_user", userId);
    }
  }, [socket, userId]);

  const handleAudioCall = async () => {
    console.log("Initiating audio call to:", receiverId);

    setShowCallOptions(false);
    setCallType("audio");
    setIsCaller(true);

    try {
      const { data } = await axiosInstanceEmployee.post(
        "/chat/call-token",
        {
          otherUserId: receiverId,
          role: "guest",
          type: "audio",
        },
        { withCredentials: true }
      );

      console.log("Audio call token received:", data);
      setToken(data.token.token);
      setShowCallUI(true);

      socket.emit("call:request", {
        toUserId: receiverId,
        roomId: data.roomId,
        type: "audio",
        name: userInfo?.name,
        image: userInfo?.profileImage,
      });

      console.log("Socket emit: call:request sent to", receiverId);
    } catch (error) {
      console.error("Audio call error:", error);
    }
  };

  const handleVideoCall = async () => {
    setShowCallOptions(false);
    setCallType("video");
    setIsCaller(true);

    try {
      const { data } = await axiosInstanceEmployee.post(
        "/chat/call-token",
        {
          otherUserId: receiverId,
          role: "host",
          type: "video",
        },
        { withCredentials: true }
      );

      setToken(data.token.token);
      setShowCallUI(true);

      socket.emit("call:request", {
        toUserId: receiverId,
        roomId: data.roomId,
        type: "video",
        name: userInfo?.name,
        image: userInfo?.profileImage,
      });
    } catch (error) {
      console.error("Video call error:", error);
    }
  };

  useEffect(() => {
    const handleHangup = () => {
      stopCallTimer?.();
      setShowCallUI(false);
      setToken(null);
    };

    socket.on("call:hangup", handleHangup);

    return () => {
      socket.off("call:hangup", handleHangup);
    };
  }, [stopCallTimer, setShowCallUI, setToken]);

  const acceptCall = async () => {
    try {
      const { data } = await axiosInstanceEmployee.post(
        "/chat/call-token",
        {
          otherUserId: incomingCall.fromUserId,
          role: "host",
          type: incomingCall.type,
        },
        { withCredentials: true }
      );

      setToken(data.token.token);
      setCallType(incomingCall.type);
      setShowCallUI(true);
      setIncomingCall({ show: false });

      socket.emit("call:response", {
        toUserId: incomingCall.fromUserId,
        roomId: data.roomId || data.token.token,
        status: "accepted",
      });
      startCallTimer();
    } catch (error) {
      console.error("Accept call error:", error);
    }
  };

  const rejectCall = () => {
    socket.emit("call:response", {
      toUserId: incomingCall.fromUserId,
      roomId: incomingCall.roomId,
      status: "rejected",
    });

    setIncomingCall({ show: false });
    setShowCallUI(false);
  };

  const handleCallResponse = (status) => {
    if (status === "accepted") {
      acceptCall();
    } else if (status === "rejected") {
      rejectCall();
    }
  };

  useEffect(() => {
    const handleResponse = ({ status, roomId }) => {
      if (status === "rejected") {
        setShowCallUI(false);
        setIncomingCall({ show: false });
        stopCallTimer?.();
        console.log("Call was rejected. Room ID:", roomId);
      } else if (status === "accepted") {
        startCallTimer();
        console.log("Call accepted. Starting timer. Room ID:", roomId);
      }
    };

    socket.on("call:response", handleResponse);

    return () => {
      socket.off("call:response", handleResponse);
    };
  }, [startCallTimer]);

  useEffect(() => {
    socket.on("call:incoming", (data) => {
      console.log("Incoming call data received:", data);

      setIncomingCall({
        show: true,
        ...data,
      });
      setIsCaller(false);
    });

    return () => {
      socket.off("call:incoming");
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        callOptionsRef.current &&
        !callOptionsRef.current.contains(event.target)
      ) {
        setShowCallOptions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleTyping = (e) => {
    const value = e.target.value;
    setNewMsg(value);

    if (!socket || !selectedChat) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit("typing", { roomId: selectedChat._id });
    }

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit("stop_typing", { roomId: selectedChat._id });
    }, 1500);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleTyping = ({ socketId, roomId }) => {
      console.log("typing event from", socketId, "for room", roomId);
      if (socketId !== socket.id) {
        dispatch(setTypingUser({ roomId, isTyping: true }));
      }
    };

    const handleStopTyping = ({ socketId, roomId }) => {
      console.log("stop_typing event from", socketId, "for room", roomId);
      if (socketId !== socket.id) {
        dispatch(setTypingUser({ roomId, isTyping: false }));
      }
    };

    socket.on("typing", handleTyping);
    socket.on("stop_typing", handleStopTyping);

    return () => {
      socket.off("typing", handleTyping);
      socket.off("stop_typing", handleStopTyping);
    };
  }, [socket]);

  useEffect(() => {
    if (selectedChat?._id) {
      socket.emit("join_room", selectedChat._id);
      console.log(`Joined room ${selectedChat._id}`);
    }

    return () => {
      if (selectedChat?._id) {
        socket.emit("leave_room", selectedChat._id);
        console.log(`Left room ${selectedChat._id}`);
      }
    };
  }, [selectedChat]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedChat?._id) return;

      try {
        const { data } = await axiosInstanceEmployee.get(
          `/chat/chat-message/${selectedChat._id}`
        );

        const formatted = data.messages.map((msg) => {
          const senderId = msg.sender.id || msg.sender._id;
          const attachment = msg.attachments?.[0] || null;

          let displayText = msg.message;

          if (!displayText && attachment) {
            if (attachment.type === "emoji") {
              displayText = attachment.metadata?.emoji || "😀";
            } else if (attachment.type === "image") {
              displayText = `<img src="${attachment.url}" alt="Image" style="max-width: 100px; max-height: 100px;" />`;
            } else if (attachment.type === "sticker") {
              displayText = `<img src="${attachment.url}" alt="Sticker" style="max-width: 120px;" />`;
            } else {
              displayText = "[Attachment]";
            }
          }

          return {
            id: msg._id,
            senderName: msg.sender.name || "Unknown",
            senderAvatar: msg.sender.avatarUrl.url,
            senderId,
            isOwn: String(senderId) === String(userId),
            text: displayText,
            time: new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            attachment,
          };
        });

        setMessages(formatted);
      } catch (error) {
        console.error("Failed to fetch messages", error);
      }
    };

    fetchMessages();
  }, [selectedChat, userId]);

  useEffect(() => {
    if (userId) {
      socket.emit("register_user", userId);
    }

    const handleReceive = (message) => {
      if (String(message.conversationId) === String(selectedChat?._id)) {
        setMessages((prev) => [
          ...prev,
          {
            id: message._id || Date.now(),
            senderName: message.sender.name,
            senderId: message.sender.id,
            isOwn: String(message.sender.id) === String(userId),
            senderAvatar: message.sender.avatarUrl.url || null,

            text:
              typeof message.message === "string" &&
              message.message.trim() !== ""
                ? message.message
                : getAttachmentPreviewText(message.attachments),

            attachments: message.attachments || [],

            time: new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),

            groupInfo: message.groupInfo || null,
          },
        ]);
      }

      const updatedChat = {
        _id: message.conversationId,
        lastMessage:
          typeof message.message === "string" && message.message.trim() !== ""
            ? message.message
            : getAttachmentPreviewText(message.attachments),
        lastMessageTime: message.createdAt,
        unreadCount:
          selectedChat?._id === message.conversationId
            ? 0
            : (chatList.find((c) => c._id === message.conversationId)
                ?.unreadCount || 0) + 1,
      };

      dispatch(updateChatInList(updatedChat));
    };

    function getAttachmentPreviewText(attachments) {
      if (!attachments || attachments.length === 0) return "[Attachment]";

      const first = attachments[0];

      switch (first.type) {
        case "image":
          return "[Image]";
        case "video":
          return "[Video]";
        case "file":
          return "[File]";
        case "emoji":
          return first.metadata?.emoji || "[Emoji]";
        default:
          return "[Attachment]";
      }
    }

    socket.on("receive_message", handleReceive);

    return () => {
      socket.off("receive_message", handleReceive);
    };
  }, [userId, selectedChat]);

  const sendMessage = (text, attachments = []) => {
    if ((!text.trim() && attachments.length === 0) || !selectedChat) return;

    const messageData = {
      conversationId: selectedChat._id,
      message: attachments.length > 0 ? "" : text.trim(),
      attachments,
    };

    socket.emit("send_message", messageData);

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        senderName: "You",
        senderId: userId,
        isOwn: true,
        text: attachments.length > 0 ? "" : text.trim(),
        attachments,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    const updatedChat = {
      _id: selectedChat._id,
      lastMessage: text.trim() || (attachments.length ? "Media" : ""),
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
    };

    dispatch(updateChatInList(updatedChat));

    dispatch(
      selectChat({
        ...selectedChat,
        ...updatedChat,
      })
    );

    setNewMsg("");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".emoji-picker")) setShowEmojiPicker(false);
      if (!e.target.closest(".upload-popup")) setShowUploadOptions(false);
      if (!e.target.closest(".grid-popup")) setShowGifPicker(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onGifSelect = (gif) => {
    sendMessage(
      `<img src="${gif.images.fixed_height.url}" alt="gif" class="max-w-xs rounded" />`
    );
    setShowGifPicker(false);
  };

  const onEmojiClick = (emojiObject) => {
    const attachment = {
      type: "emoji",
      url: "",
      metadata: { emoji: emojiObject.emoji },
    };

    socket.emit("send_message", {
      conversationId: selectedChat._id,
      message: "",
      attachments: [attachment],
    });

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        senderName: "You",
        senderId: userId,
        isOwn: true,
        text: emojiObject.emoji,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        attachments: [attachment],
      },
    ]);

    setShowEmojiPicker(false);
  };
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "chat_uploads");
    formData.append("folder", "chat_uploads/images");

    try {
      const resourceType = file.type.startsWith("video") ? "video" : "image";

      const { data } = await axiosInstanceEmployee.post(
        `https://api.cloudinary.com/v1_1/dcll0n88n/${resourceType}/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: false,
        }
      );

      if (data.secure_url) {
        sendMessage("", [
          {
            type: resourceType,
            url: data.secure_url,
          },
        ]);
      }
    } catch (error) {
      console.error("Cloudinary upload failed", error);
    }

    e.target.value = null;
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    console.log("Searching for:", e.target.value);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white relative">
      <div className="flex items-center justify-between p-4 border-b border-gray-700 relative">
        <div className="flex items-center space-x-3">
          <img
            src={
              selectedChat?.type === "group"
                ? selectedChat?.groupInfo?.avatarUrl || "/default-profile.png"
                : selectedChat?.otherParticipant?.image?.url ||
                  "/default-profile.png"
            }
            alt={
              selectedChat?.type === "group"
                ? selectedChat?.groupInfo?.name || "Group"
                : selectedChat?.otherParticipant?.name || "User"
            }
            className="w-10 h-10 rounded-full object-cover"
          />

          <h2 className="text-xl font-bold">
            {selectedChat
              ? selectedChat.type === "group"
                ? selectedChat.groupInfo?.name
                : selectedChat.otherParticipant?.name
              : "Select a chat"}
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative" ref={callOptionsRef}>
            <button
              onClick={() => setShowCallOptions((prev) => !prev)}
              className="p-2 hover:bg-gray-800 rounded cursor-pointer"
              aria-label="Call Options"
              type="button"
            >
              <PhoneCall size={22} />
            </button>

            {showCallOptions && (
              <div
                className="absolute right-0 mt-2 w-40 bg-gray-800 text-white rounded-lg shadow-lg z-50 transition-opacity duration-200 ease-in-out"
                role="menu"
                aria-orientation="vertical"
                aria-label="Call Options Menu"
              >
                <button
                  onClick={handleAudioCall}
                  className="w-full px-4 py-2 flex cursor-pointer items-center gap-2 text-left hover:bg-gray-700 rounded-t-lg"
                  type="button"
                  role="menuitem"
                >
                  <PhoneCall size={18} /> Audio Call
                </button>
                <button
                  onClick={handleVideoCall}
                  className="w-full px-4 py-2 flex cursor-pointer items-center gap-2 text-left hover:bg-gray-700 rounded-b-lg"
                  type="button"
                  role="menuitem"
                >
                  <Video size={18} /> Video Call
                </button>
              </div>
            )}

            {showCallUI && (
              <HMSRoomProvider>
                <CallComponent
                  token={token}
                  callType={callType}
                  onCallEnd={() => {
                    setShowCallUI(false);
                    setToken(null);
                    stopCallTimer?.();
                  }}
                  receiver={selectedChat}
                  setToken={setToken}
                  setShowCallUI={setShowCallUI}
                  callStartTime={callStartTime}
                  callDuration={callDuration}
                />
              </HMSRoomProvider>
            )}

            {incomingCall?.show && (
              <div
                className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-[9999] flex flex-col items-center justify-center px-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="incoming-call-title"
              >
                <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-8 flex flex-col items-center space-y-6 animate-fade-in">
                  {incomingCall.image ? (
                    <img
                      src={incomingCall.image}
                      alt={incomingCall.name || "Caller"}
                      className="w-28 h-28 rounded-full object-cover border-4 border-green-500 shadow-lg"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-gray-700 flex items-center justify-center text-5xl font-bold text-green-400 border-4 border-green-500 shadow-lg">
                      {incomingCall.name?.charAt(0).toUpperCase() || (
                        <User className="w-12 h-12" />
                      )}
                    </div>
                  )}

                  <h2
                    id="incoming-call-title"
                    className="text-white text-2xl font-semibold"
                  >
                    {incomingCall.name || "Unknown User"}
                  </h2>

                  <div className="flex items-center space-x-2 text-green-400 text-lg">
                    {incomingCall.type === "video" ? (
                      <>
                        <Video className="w-6 h-6" />
                        <span>Video Call</span>
                      </>
                    ) : (
                      <>
                        <PhoneIncoming className="w-6 h-6" />
                        <span>Audio Call</span>
                      </>
                    )}
                  </div>

                  <div className="flex space-x-14 mt-4">
                    <button
                      onClick={() => handleCallResponse("accepted")}
                      type="button"
                      aria-label="Accept Call"
                      className="w-20 h-20 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white rounded-full flex items-center justify-center shadow-xl animate-slide-up transition-all focus:outline-none focus:ring-4 focus:ring-green-400"
                    >
                      <Phone className="w-8 h-8" />
                    </button>

                    <button
                      onClick={() => handleCallResponse("rejected")}
                      type="button"
                      aria-label="Reject Call"
                      className="w-20 h-20 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-full flex items-center justify-center shadow-xl animate-slide-down transition-all focus:outline-none focus:ring-4 focus:ring-red-400"
                    >
                      <PhoneOff className="w-8 h-8" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowSearch((prev) => !prev)}
              className="p-2 hover:bg-gray-800 rounded"
              aria-label="Toggle Search"
              type="button"
            >
              <Search size={20} />
            </button>
            {showSearch && (
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search chats..."
                className="absolute top-1/2 right-0 transform -translate-y-1/2 w-64 bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:outline-none z-50"
                aria-label="Search chats"
              />
            )}
          </div>

          <GroupManagerModal
            menuRef={menuRef}
            setShowMenu={setShowMenu}
            showMenu={showMenu}
            showDrawer={showDrawer}
            setShowDrawer={setShowDrawer}
          />

          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-gray-800 rounded"
            aria-label="Open Settings"
            type="button"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 font-inter">
        {messages.map((msg) => {
          const showSenderInfo = !msg.isOwn && selectedChat?.type === "group";

          return (
            <div
              key={msg._id || msg.id}
              className={`mb-3 flex ${
                msg.isOwn ? "justify-end" : "justify-start"
              }`}
            >
              {showSenderInfo && (
                <img
                  src={msg?.senderAvatar || "/default-avatar.png"}
                  alt={msg.senderName || "User"}
                  className="w-8 h-8 rounded-full mr-2 self-end"
                  loading="lazy"
                />
              )}

              <div className="max-w-[50%]">
                {showSenderInfo && (
                  <div className="text-[12px] text-gray-400 mb-1 chat-container">
                    {msg.senderName || "Unknown"} • {msg.time || ""}
                  </div>
                )}

                {!showSenderInfo && (
                  <div className="text-[12px] text-gray-400 mb-1 chat-container text-right">
                    {msg.time || ""}
                  </div>
                )}

                {Array.isArray(msg.attachments) &&
                msg.attachments.length > 0 ? (
                  msg.attachments.map((attachment, index) => {
                    if (!attachment || !attachment.type) return null;

                    switch (attachment.type) {
                      case "image":
                        if (!attachment.url) return null;
                        return (
                          <img
                            key={index}
                            src={attachment.url}
                            alt="uploaded"
                            className="rounded-xl mb-2 max-w-full"
                            loading="lazy"
                          />
                        );
                      case "video":
                        if (!attachment.url) return null;
                        return (
                          <video
                            key={index}
                            src={attachment.url}
                            controls
                            className="rounded-xl mb-2 max-w-full"
                          />
                        );
                      case "file":
                        if (!attachment.url) return null;
                        return (
                          <a
                            key={index}
                            href={attachment.url}
                            download
                            className="block text-blue-400 underline mb-2"
                          >
                            📎 Download File
                          </a>
                        );
                      case "emoji":
                        return (
                          <div
                            key={index}
                            className="text-3xl mb-2"
                            dangerouslySetInnerHTML={{
                              __html: attachment.metadata?.emoji || "🙂",
                            }}
                          />
                        );
                      default:
                        console.warn(
                          "❓ Unknown attachment type:",
                          attachment.type
                        );
                        return null;
                    }
                  })
                ) : msg.text ? (
                  <div
                    className={`w-full px-4 py-2 chat-container rounded-xl break-words whitespace-pre-wrap ${
                      msg.isOwn
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-white"
                    }`}
                    dangerouslySetInnerHTML={{
                      __html: msg.text.replace(
                        /<img /g,
                        '<img class="w-[200px] h-auto rounded-lg inline-block" '
                      ),
                    }}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <div className="border-t border-gray-700 p-4">
        <div className="flex items-center space-x-2 relative">
          <button
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            className="hover:text-yellow-400"
            title="Send Emoji"
            aria-label="Toggle Emoji Picker"
          >
            <Smile />
          </button>

          <button
            onClick={() => setShowGifPicker((prev) => !prev)}
            className="hover:text-pink-400"
            title="Send GIF"
            aria-label="Toggle GIF Picker"
          >
            <ImagePlus />
          </button>

          {showGifPicker && (
            <div className="absolute grid-popup bottom-16 gif-picker-wrapper z-50">
              <Grid
                width={600}
                columns={6}
                fetchGifs={(offset) => gf.trending({ offset, limit: 9 })}
                onGifClick={(gif, e) => {
                  e.preventDefault();
                  onGifSelect(gif);
                }}
              />
            </div>
          )}

          <button
            onClick={() => setShowUploadOptions((prev) => !prev)}
            className="hover:text-green-400 relative"
            title="More options"
            aria-label="Toggle Upload Options"
          >
            <PlusCircle size={24} />
          </button>

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileUpload}
          />

          <div className="flex w-full flex-col">
            <input
              type="text"
              className="flex-grow bg-gray-800 p-2 rounded text-white focus:outline-none"
              placeholder="Type a message"
              value={newMsg}
              onChange={handleTyping}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(newMsg)}
              aria-label="Type your message"
            />
          </div>

          <button
            onClick={() => sendMessage(newMsg)}
            className="bg-blue-600 px-4 py-2 rounded text-white hover:bg-blue-700"
            aria-label="Send message"
          >
            Send
          </button>
        </div>
      </div>

      <div className="relative">
        {showUploadOptions && (
          <div className="absolute upload-popup zoom-in bottom-20 left-2 grid grid-cols-3 gap-4 w-64 bg-gray-900 rounded-2xl p-4 shadow-2xl animate-zoom-in border border-gray-700 z-50">
            {[
              { icon: <Image size={20} />, label: "Image" },
              { icon: <Video size={20} />, label: "Videos" },
              { icon: <File size={20} />, label: "File" },
              { icon: <Camera size={20} />, label: "Camera" },
              { icon: <Mic size={20} />, label: "Voice" },
              { icon: <MapPin size={20} />, label: "Location" },
              { icon: <BarChart2 size={20} />, label: "Poll" },
              { icon: <Calendar size={20} />, label: "Calendar" },
            ].map(({ icon, label }, idx) => (
              <button
                key={idx}
                className="flex flex-col items-center bg-gray-700 p-2 rounded-full w-16 h-16 transform transition-transform duration-300 ease-in-out hover:scale-110"
                title={label}
                aria-label={label}
                type="button"
                onClick={() => {
                  if (label === "Image") fileInputRef.current?.click();
                }}
              >
                {icon}
                <span className="text-[10px] mt-1 text-white select-none whitespace-nowrap">
                  {label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {showEmojiPicker && (
        <div className="absolute bottom-24 left-4 z-50 emoji-picker">
          <EmojiPicker onEmojiClick={onEmojiClick} />
        </div>
      )}

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
