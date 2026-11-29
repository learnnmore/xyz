import { createSlice } from "@reduxjs/toolkit";

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    chatList: [],
    selectedChat: null,
    typingUsers: {},
  },
  reducers: {
    setChatList: (state, action) => {
      state.chatList = action.payload;
    },
    clearChatList: (state) => {
      state.chatList = [];
      state.selectedChat = null;
    },
    selectChat: (state, action) => {
      state.selectedChat = action.payload;
    },
    clearSelectedChat: (state) => {
      state.selectedChat = null;
    },
    updateChatInList: (state, action) => {
      const updatedChat = action.payload;
      const index = state.chatList.findIndex(
        (chat) => chat._id === updatedChat._id
      );
      if (index !== -1) {
        state.chatList[index] = {
          ...state.chatList[index],
          ...updatedChat,
        };
      }
    },

    incrementUnreadCount: (state, action) => {
      const { conversationId, message, sender, createdAt } = action.payload;
      const index = state.chatList.findIndex(
        (chat) => chat._id === conversationId
      );
      if (index !== -1) {
        const chat = state.chatList[index];
        chat.unreadCount = (chat.unreadCount || 0) + 1;
        chat.lastMessage = {
          text: message,
          sender: sender?.name || "Unknown",
        };
        chat.lastMessageTime = createdAt || null;
      }
    },

    resetUnreadCount: (state, action) => {
      const conversationId = action.payload;
      const index = state.chatList.findIndex(
        (chat) => chat._id === conversationId
      );
      if (index !== -1) {
        state.chatList[index].unreadCount = 0;
      }
    },

    updateAllUnreadCounts: (state, action) => {
      const unreadCounts = action.payload;
      state.chatList = state.chatList.map((chat) => ({
        ...chat,
        unreadCount: unreadCounts[chat._id]?.count || 0,
        lastMessage: unreadCounts[chat._id]?.lastMessage
          ? { text: unreadCounts[chat._id].lastMessage }
          : null,
        lastMessageTime: unreadCounts[chat._id]?.lastMessageTime || null,
      }));
    },
    setTypingUser: (state, action) => {
      const { roomId, isTyping } = action.payload;
      console.log("🚀 setTypingUser called with", roomId, isTyping);
      state.typingUsers[roomId] = isTyping;
    },
  },
});

export const {
  setChatList,
  clearChatList,
  selectChat,
  clearSelectedChat,
  updateChatInList,
  incrementUnreadCount,
  resetUnreadCount,
  updateAllUnreadCounts,
  setTypingUser,
} = chatSlice.actions;

export default chatSlice.reducer;
