import express from "express";
import { currentChatUser, universalAuth } from "../middleware/auth.js";
import {
  acceptInvitation,
  createGroupConversation,
  deleteGroup,
  generateCallToken,
  getAllEmails,
  getAllGroupsForUser,
  getChatList,
  getMessageConversation,
  getNotifications,
  getUnreadMessageCounts,
  handleGroupInvite,
  leaveGroupConversation,
  markMessagesAsRead,
  markNotificationAsRead,
  promoteGroupAdmins,
  removeGroupMember,
  sendInvitation,
} from "../controllers/chat.js";
import { upload } from "../utils/multerConfig.js";

const chatRouter = express.Router();

chatRouter.get("/search-user", universalAuth, currentChatUser, getAllEmails);

chatRouter.post(
  "/send-invitation",
  universalAuth,
  currentChatUser,
  sendInvitation
);

chatRouter.post("/accept-invitation", acceptInvitation);

chatRouter.get(
  "/all-notifications",
  universalAuth,
  currentChatUser,
  getNotifications
);

chatRouter.patch(
  "/mark-read/:notificationId",
  universalAuth,
  currentChatUser,
  markNotificationAsRead
);

chatRouter.get(
  "/chat-message/:conversationId",
  universalAuth,
  currentChatUser,
  getMessageConversation
);

chatRouter.get("/chatlist", universalAuth, currentChatUser, getChatList);

chatRouter.get(
  "/unread_counts",
  universalAuth,
  currentChatUser,
  getUnreadMessageCounts
);

chatRouter.patch(
  "/message-markasread/:conversationId",
  universalAuth,
  currentChatUser,
  markMessagesAsRead
);

chatRouter.post(
  "/create-group-conversation",
  universalAuth,
  currentChatUser,
  upload.single("avatarUrl"),
  createGroupConversation
);

chatRouter.patch(
  "/group-invite/:conversationId/:action(accept|reject)",
  universalAuth,
  currentChatUser,
  handleGroupInvite
);

chatRouter.delete(
  "/group/:conversationId/leave",
  universalAuth,
  currentChatUser,
  leaveGroupConversation
);

chatRouter.patch(
  "/group/:conversationId/promote",
  universalAuth,
  currentChatUser,
  promoteGroupAdmins
);

chatRouter.delete(
  "/:conversationId/members/:memberId",
  universalAuth,
  currentChatUser,
  removeGroupMember
);

chatRouter.delete(
  "/:conversationId",
  universalAuth,
  currentChatUser,
  deleteGroup
);

chatRouter.get(
  "/my-groups",
  universalAuth,
  currentChatUser,
  getAllGroupsForUser
);

chatRouter.post(
  "/call-token",
  universalAuth,
  currentChatUser,
  generateCallToken
);

export default chatRouter;
