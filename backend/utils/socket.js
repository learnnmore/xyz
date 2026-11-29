import { Server } from "socket.io";
import { EVENTS } from "./events.js";
import Message from "../models/messageModal.js";
import { socketAuthMiddleware } from "../middleware/socketMiddleware.js";
import Conversation from "../models/conversationModal.js";
import ConversationParticipant from "../models/conversationParticipantModal.js";
import senderProfile from "./senderProfile.js";
let io;

const users = {};

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.use(socketAuthMiddleware);

  io.on(EVENTS.CONNECTION, (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("register_user", (userId) => {
      users[userId] = socket.id;
      console.log(`Registered user ${userId} with socket id ${socket.id}`);
    });

    socket.on(EVENTS.JOIN_ROOM, (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    socket.on(EVENTS.LEAVE_ROOM, (roomId) => {
      socket.leave(roomId);
      console.log(`Socket ${socket.id} left room ${roomId}`);
    });

    socket.on(EVENTS.SEND_MESSAGE, async (messageData) => {
      console.log("SEND_MESSAGE event received with data:", messageData);

      const { conversationId, message, attachments = [] } = messageData;

      if (!conversationId) {
        console.warn("No conversationId provided in SEND_MESSAGE event");
        return;
      }

      const sender = socket.user;
      console.log("Sender info from socket.user:", sender);

      if (!sender) {
        console.warn("Unauthorized: Sender info missing");
        return;
      }

      try {
        const profile = await senderProfile(sender._id, sender.modelName);
        console.log("Sender profile:", profile);

        const enrichedAttachments = attachments.map((att) => ({
          ...att,
          companyId: att.companyId || sender.companyId,
          conversationId: att.conversationId || conversationId,
        }));

        const newMessage = new Message({
          conversationId,
          sender: {
            id: sender._id,
            model: sender.modelName,
            name: profile.name,
            avatarUrl: profile.avatarUrl,
          },
          message,
          attachments: enrichedAttachments,
        });

        await newMessage.save();
        console.log("New message saved:", newMessage);

        const conversation = await Conversation.findById(conversationId).lean();
        if (!conversation) {
          console.warn("Conversation not found for id:", conversationId);
          return;
        }

        const isGroup = conversation.type === "group";
        const groupInfo = isGroup
          ? {
              name: conversation.groupInfo?.name || "",
              avatarUrl: conversation.groupInfo?.avatarUrl || "",
            }
          : null;

        socket.broadcast.to(conversationId).emit(EVENTS.RECEIVE_MESSAGE, {
          _id: newMessage._id,
          sender: {
            id: sender._id,
            model: sender.modelName,
            name: profile.name,
            avatarUrl: profile.avatarUrl,
          },
          message: attachments.length > 0 ? "" : message,
          attachments,
          conversationId,
          createdAt: newMessage.createdAt,
          ...(isGroup && { groupInfo }),
        });

        const participants = await ConversationParticipant.find({
          conversationId,
        });

        participants.forEach(({ user }) => {
          const participantId = user.id.toString();
          if (participantId !== sender._id.toString()) {
            const participantSocketId = users[participantId];
            if (participantSocketId) {
              io.to(participantSocketId).emit("new_message_notification", {
                conversationId,
                message: newMessage.message,
                sender: {
                  id: sender._id,
                  name: profile.name,
                  avatarUrl: profile.avatarUrl,
                },
                createdAt: newMessage.createdAt,
                ...(isGroup && { groupInfo }),
              });
            }
          }
        });

        socket.emit("message_saved", { success: true, message: newMessage });
        console.log("Sent message_saved event back to sender");
      } catch (error) {
        console.error("Error saving message:", error);
        socket.emit("message_saved", {
          success: false,
          error: "Failed to save message",
        });
      }
    });

    socket.on(EVENTS.TYPING, (roomId) => {
      socket.to(roomId).emit(EVENTS.TYPING, { socketId: socket.id, roomId });
    });

    socket.on(EVENTS.STOP_TYPING, (roomId) => {
      socket
        .to(roomId)
        .emit(EVENTS.STOP_TYPING, { socketId: socket.id, roomId });
    });

    socket.on("call:request", ({ toUserId, roomId, type }) => {
      console.log("Mapped receiver socketId", users[toUserId]);

      const receiverSocketId = users[toUserId];
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("call:incoming", {
          fromUserId: socket.user._id,
          roomId,
          type,
          name: socket.user.name,
        });
      } else {
        console.warn("No receiverSocketId found in users map");
      }
    });

    socket.on("call:response", ({ toUserId, roomId, status }) => {
      const callerSocketId = users[toUserId];
      if (callerSocketId) {
        io.to(callerSocketId).emit("call:response", {
          fromUserId: socket.user._id,
          roomId,
          status,
        });
      }
    });

    socket.on("call:hangup", ({ toUserId, roomId }) => {
      const otherSocketId = users[toUserId];
      if (otherSocketId) {
        io.to(otherSocketId).emit("call:hangup", {
          fromUserId: socket.user._id,
          roomId,
        });
      }
    });

    socket.on("call:signal", ({ toUserId, data }) => {
      const receiverSocketId = users[toUserId];
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("call:signal", {
          fromUserId: socket.user._id,
          data,
        });
      }
    });

    socket.on(EVENTS.DISCONNECT, () => {
      console.log(`User disconnected: ${socket.id}`);
      for (const [userId, socketId] of Object.entries(users)) {
        if (socketId === socket.id) {
          delete users[userId];
          console.log(`Removed user ${userId} from active socket map`);
          break;
        }
      }
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

export const sendInvitationNotification = (targetUserId, notification) => {
  const targetSocketId = users[targetUserId];
  if (targetSocketId) {
    io.to(targetSocketId).emit("new_invitation", {
      message: notification.message,
      data: {
        _id: notification._id,
        ...notification.data,
      },
    });
    console.log(`Invitation notification sent to user ${targetUserId}`);
  } else {
    console.log(`User ${targetUserId} is not connected via socket`);
  }
};

export const sendInvitationAcceptedNotification = (
  targetUserId,
  notification
) => {
  const targetSocketId = users[targetUserId];
  if (targetSocketId) {
    io.to(targetSocketId).emit("invitation_accepted_notification", {
      message: notification.message,
      data: notification,
    });
    console.log(
      `Invitation accepted notification sent to user ${targetUserId}`
    );
  } else {
    console.log(`User ${targetUserId} is not connected via socket`);
  }
};
