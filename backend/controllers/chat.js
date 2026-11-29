import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Admin from "../models/adminModal.js";
import Conversation from "../models/conversationModal.js";
import Manager from "../models/managerModal.js";
import Onboarding from "../models/onboardingModal.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import jwt from "jsonwebtoken";
import { sendMail } from "../utils/sendMail.js";
import fs from "fs/promises";
import dotenv from "dotenv";
import {
  sendInvitationAcceptedNotification,
  sendInvitationNotification,
} from "../utils/socket.js";
import { getUserByIdAndModel } from "../middleware/auth.js";
import Notification from "../models/notificationModal.js";
import Message from "../models/messageModal.js";
import ConversationParticipant from "../models/conversationParticipantModal.js";
import mongoose from "mongoose";
import MessageRead from "../models/messageReadModal.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import senderProfile from "../utils/senderProfile.js";
import hms from "../utils/hmsClient.js";

dotenv.config();

export const getAllEmails = CatchAsyncError(async (req, res, next) => {
  const { companyId, email: currentEmail } = req.currentUser;
  const search = req.query.search ? req.query.search.toLowerCase() : "";

  const emailRegex = search ? new RegExp(search, "i") : /.*/;

  const managerEmails = await Manager.find(
    { companyId, email: { $ne: currentEmail, $regex: emailRegex } },
    "_id email managerProfile name"
  );

  const adminEmails = await Admin.find(
    { companyId, email: { $ne: currentEmail, $regex: emailRegex } },
    "_id email image name"
  );

  const onboardingEmails = await Onboarding.find(
    { companyId, "jobInfo.email": { $ne: currentEmail, $regex: emailRegex } },
    "_id jobInfo.email profileImage jobInfo.name"
  );

  const allEmails = [
    ...managerEmails.map((m) => ({
      id: m._id,
      email: m.email,
      name: m.name || null,
      image: m.managerProfile || null,
      model: "Manager",
    })),
    ...adminEmails.map((a) => ({
      id: a._id,
      email: a.email,
      name: a.name || null,
      image: a.image || null,
      model: "Admin",
    })),
    ...onboardingEmails.map((o) => ({
      id: o._id,
      email: o.jobInfo.email,
      name: o.jobInfo.name || null,
      image: o.profileImage || null,
      model: "Onboarding",
    })),
  ];

  const uniqueEmailsMap = new Map();
  allEmails.forEach((entry) => {
    if (!uniqueEmailsMap.has(entry.email)) {
      uniqueEmailsMap.set(entry.email, {
        id: entry.id,
        name: entry.name,
        image: entry.image,
        model: entry.model,
      });
    }
  });

  const uniqueEmails = Array.from(uniqueEmailsMap.entries()).map(
    ([email, { id, name, image, model }]) => ({
      id,
      email,
      name,
      image,
      model,
    })
  );

  if (uniqueEmails.length === 0) {
    return next(new ErrorHandler("No matching emails found", 404));
  }

  res.status(200).json({
    success: true,
    emails: uniqueEmails,
  });
});

export const sendInvitation = CatchAsyncError(async (req, res, next) => {
  const inviter = req.currentUser;
  const companyId = inviter.companyId;

  const { invitedUserId, invitedUserModel, invitedUserName, invitedUserEmail } =
    req.body;

  if (
    !invitedUserId ||
    !invitedUserModel ||
    !invitedUserEmail ||
    !invitedUserName
  ) {
    return next(new ErrorHandler("All invitation fields are required", 400));
  }

  const inviterId = new mongoose.Types.ObjectId(inviter._id);
  const invitedUserObjectId = new mongoose.Types.ObjectId(invitedUserId);

  const existing = await ConversationParticipant.aggregate([
    {
      $match: {
        "user.id": { $in: [inviterId, invitedUserObjectId] },
      },
    },
    {
      $group: {
        _id: "$conversationId",
        users: { $addToSet: "$user.id" },
      },
    },
    {
      $project: {
        _id: 1,
        users: 1,
        userCount: { $size: "$users" },
      },
    },
    {
      $match: {
        users: { $all: [inviterId, invitedUserObjectId] },
        userCount: 2,
      },
    },
    {
      $limit: 1,
    },
  ]);

  if (existing.length > 0) {
    return next(
      new ErrorHandler(
        "An invitation has already been sent or a conversation exists.",
        400
      )
    );
  }

  const conversation = await Conversation.create({
    companyId,
    type: "one-to-one",
  });

  await ConversationParticipant.insertMany([
    {
      conversationId: conversation._id,
      user: { id: inviter._id, model: inviter.modelName },
      role: "member",
      invitationStatus: "accepted",
    },
    {
      conversationId: conversation._id,
      user: { id: invitedUserObjectId, model: invitedUserModel },
      role: "member",
      invitationStatus: "pending",
    },
  ]);

  const tokenPayload = {
    companyId: companyId.toString(),
    conversationId: conversation._id.toString(),
    invitedUserId: invitedUserObjectId.toString(),
    invitedUserModel,
    inviterId: inviter._id.toString(),
    inviterModel: inviter.modelName,
  };

  const token = jwt.sign(tokenPayload, process.env.INVITATION_SECRET, {
    expiresIn: "5m",
  });

  const invitationLink = `${process.env.FRONTEND_URL}/invitations/accept?token=${token}`;

  try {
    await sendMail({
      email: invitedUserEmail,
      subject: "Invitation to join BGT-People Chat",
      template: "chat-invitation.ejs",
      data: {
        user: { name: invitedUserName, email: invitedUserEmail },
        invitationLink,
      },
    });
  } catch (err) {
    console.error("❌ Email sending failed:", err);
    return next(new ErrorHandler("Failed to send invitation email", 500));
  }

  const newNotification = await Notification.create({
    companyId,
    user: {
      id: invitedUserObjectId,
      model: invitedUserModel,
    },
    type: "invitation",
    message: `${inviter.name} has invited you to chat. Please check your email.`,
    data: {
      conversationId: conversation._id.toString(),
      inviterId: inviter._id.toString(),
      inviterName: inviter.name,
      invitedUserEmail,
    },
  });

  sendInvitationNotification(invitedUserObjectId, newNotification);

  res.cookie("invitation_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
    maxAge: 5 * 60 * 1000,
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "Invitation sent successfully!",
    conversation,
  });
});

export const acceptInvitation = CatchAsyncError(async (req, res, next) => {
  const token = req.query.token || req.body.token;

  if (!token) {
    return next(new ErrorHandler("Invitation token missing", 400));
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.INVITATION_SECRET);
  } catch (error) {
    return next(new ErrorHandler("Invalid or expired invitation token", 401));
  }

  const {
    companyId,
    conversationId,
    invitedUserId,
    invitedUserModel,
    inviterId,
    inviterModel,
  } = payload;

  if (
    !companyId ||
    !conversationId ||
    !invitedUserId ||
    !invitedUserModel ||
    !inviterId ||
    !inviterModel
  ) {
    return next(new ErrorHandler("Invalid invitation token payload", 400));
  }

  const conversationExists = await Conversation.exists({ _id: conversationId });
  if (!conversationExists) {
    return next(new ErrorHandler("Conversation not found", 404));
  }

  const invitedUserObjectId = new mongoose.Types.ObjectId(invitedUserId);

  const participant = await ConversationParticipant.findOne({
    conversationId,
    "user.id": invitedUserObjectId,
  });

  if (!participant) {
    return next(
      new ErrorHandler("You are not invited to this conversation", 403)
    );
  }

  if (participant.invitationStatus === "accepted") {
    return next(new ErrorHandler("Invitation already accepted", 400));
  }

  participant.invitationStatus = "accepted";
  await participant.save();

  const accepterData = await getUserByIdAndModel(
    invitedUserId,
    invitedUserModel
  );

  if (!accepterData) {
    return next(new ErrorHandler("Invited user not found", 404));
  }

  const notification = await Notification.create({
    companyId,
    user: {
      id: inviterId,
      model: inviterModel,
    },
    type: "invitation-accepted",
    message: `${accepterData.name} has accepted your chat invitation.`,
    data: {
      conversationId: conversationId.toString(),
      accepterId: accepterData._id.toString(),
      accepterName: accepterData.name,
      accepterEmail: accepterData.email,
    },
  });

  sendInvitationAcceptedNotification(inviterId, notification);

  if (req.cookies.invitation_token) {
    res.clearCookie("invitation_token", { path: "/" });
  }

  res.status(200).json({
    success: true,
    message: "Invitation Accepted!",
  });
});

export const getNotifications = CatchAsyncError(async (req, res, next) => {
  const { _id: userId, modelName, companyId } = req.currentUser;

  if (!companyId) {
    return next(new ErrorHandler("Company ID missing", 400));
  }

  const notifications = await Notification.find({
    "user.id": userId,
    "user.model": modelName,
    companyId: companyId,
    isRead: false,
  })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    notifications,
  });
});

export const markNotificationAsRead = CatchAsyncError(
  async (req, res, next) => {
    const notificationId = req.params.notificationId;

    const { _id: userId, modelName } = req.currentUser;

    const notification = await Notification.findOne({
      _id: notificationId,
      "user.id": userId,
      "user.model": modelName,
    });

    if (!notification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    notification.isRead = true;
    await notification.save();

    res
      .status(200)
      .json({ success: true, message: "Notification marked as read" });
  }
);

export const getChatList = CatchAsyncError(async (req, res, next) => {
  const userId = req.currentUser._id.toString();
  const userModel = req.currentUser.modelName;

  const participantDocs = await ConversationParticipant.find({
    "user.id": userId,
    "user.model": userModel,
    invitationStatus: "accepted",
  }).lean();

  const conversationIds = participantDocs.map((p) =>
    p.conversationId.toString()
  );

  if (conversationIds.length === 0) {
    return res.status(200).json({
      success: true,
      count: 0,
      chatList: [],
    });
  }

  const conversations = await Conversation.find({
    _id: { $in: conversationIds },
  })
    .sort({ updatedAt: -1 })
    .populate("lastMessage")
    .lean();

  const groupChats = conversations.filter((conv) => conv.type === "group");
  const oneToOneChats = conversations.filter(
    (conv) => conv.type === "one-to-one"
  );

  const otherParticipants = await ConversationParticipant.find({
    conversationId: { $in: oneToOneChats.map((c) => c._id.toString()) },
    "user.id": { $ne: userId },
    invitationStatus: "accepted",
  }).lean();

  const adminIds = [];
  const managerIds = [];
  const onboardingIds = [];

  otherParticipants.forEach((p) => {
    const idStr = p.user.id.toString();
    if (p.user.model === "Admin") adminIds.push(idStr);
    else if (p.user.model === "Manager") managerIds.push(idStr);
    else if (p.user.model === "Onboarding") onboardingIds.push(idStr);
  });

  const [admins, managers, onboardings] = await Promise.all([
    Admin.find({ _id: { $in: adminIds } })
      .select("name email image")
      .lean(),
    Manager.find({ _id: { $in: managerIds } })
      .select("name email managerProfile")
      .lean(),
    Onboarding.find({ _id: { $in: onboardingIds } })
      .select("jobInfo.name jobInfo.email profileImage")
      .lean(),
  ]);

  const adminMap = new Map(admins.map((u) => [u._id.toString(), u]));
  const managerMap = new Map(managers.map((u) => [u._id.toString(), u]));
  const onboardingMap = new Map(onboardings.map((u) => [u._id.toString(), u]));

  const oneToOneList = oneToOneChats.map((conv) => {
    const participant = otherParticipants.find(
      (p) => p.conversationId.toString() === conv._id.toString()
    );
    if (!participant) return null;

    const idStr = participant.user.id.toString();
    let name = null;
    let email = null;
    let image = null;

    if (participant.user.model === "Admin") {
      const user = adminMap.get(idStr);
      name = user?.name || null;
      email = user?.email || null;
      image = user?.image || null;
    } else if (participant.user.model === "Manager") {
      const user = managerMap.get(idStr);
      name = user?.name || null;
      email = user?.email || null;
      image = user?.managerProfile || null;
    } else if (participant.user.model === "Onboarding") {
      const user = onboardingMap.get(idStr);
      name = user?.jobInfo?.name || null;
      email = user?.jobInfo?.email || null;
      image = user?.profileImage || null;
    }

    return {
      _id: conv._id,
      type: "one-to-one",
      otherParticipant: {
        id: idStr,
        name,
        email,
        image,
        model: participant.user.model,
      },
      lastMessage: conv.lastMessage,
      updatedAt: conv.updatedAt,
    };
  });

  const groupList = groupChats.map((conv) => ({
    _id: conv._id,
    type: "group",
    groupInfo: conv.groupInfo,
    lastMessage: conv.lastMessage,
    updatedAt: conv.updatedAt,
  }));

  const chatList = [...oneToOneList.filter(Boolean), ...groupList];

  res.status(200).json({
    success: true,
    count: chatList.length,
    chatList,
  });
});

export const getMessageConversation = CatchAsyncError(
  async (req, res, next) => {
    const { conversationId } = req.params;
    const currentUserId = req.currentUser._id.toString();
    const currentUserModel = req.currentUser.modelName;

    if (!conversationId) {
      return next(new ErrorHandler("Conversation ID is required", 400));
    }

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .lean();

    if (!messages || messages.length === 0) {
      return next(
        new ErrorHandler("No messages found for this conversation", 404)
      );
    }

    const markedMessages = await Promise.all(
      messages.map(async (msg) => {
        const isOwn =
          msg.sender.id.toString() === currentUserId &&
          msg.sender.model === currentUserModel;

        let sender = {
          id: msg.sender.id,
          model: msg.sender.model,
          name: "",
          avatarUrl: "",
        };

        if (!isOwn) {
          const profile = await senderProfile(msg.sender.id, msg.sender.model);
          sender.name = profile.name;
          sender.avatarUrl = profile.avatarUrl;
        }

        return {
          ...msg,
          isOwn,
          sender,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: markedMessages.length,
      messages: markedMessages,
    });
  }
);

export const getUnreadMessageCounts = CatchAsyncError(
  async (req, res, next) => {
    const userId = req.currentUser._id;

    if (!userId) {
      return next(new ErrorHandler("User not authenticated", 401));
    }

    const participantConversations = await ConversationParticipant.find({
      "user.id": userId,
    }).select("conversationId");

    const conversationIds = participantConversations.map(
      (p) => p.conversationId
    );

    const unreadData = {};

    for (const convId of conversationIds) {
      const messages = await Message.find({
        conversationId: convId,
        "sender.id": { $ne: userId },
      }).sort({ createdAt: -1 });

      let unreadCount = 0;
      let lastMessage = null;

      for (const msg of messages) {
        if (!lastMessage) {
          lastMessage = msg;
        }

        const isRead = await MessageRead.exists({
          messageId: msg._id,
          userId: userId,
        });

        if (!isRead) {
          unreadCount++;
        }
      }

      unreadData[convId] = {
        count: unreadCount,
        lastMessage: lastMessage ? lastMessage.message : null,
        lastMessageTime: lastMessage ? lastMessage.createdAt : null,
      };
    }

    res.status(200).json({
      success: true,
      data: unreadData,
    });
  }
);

export const markMessagesAsRead = CatchAsyncError(async (req, res, next) => {
  const userId = req.currentUser._id;
  const userModel = req.currentUser.model;
  const companyId = req.currentUser.companyId;
  const { conversationId } = req.params;

  if (!userId || !conversationId) {
    return next(new ErrorHandler("Missing user or conversation ID", 400));
  }

  const unreadMessages = await Message.find({
    conversationId,
    "sender.id": { $ne: userId },
  }).select("_id");

  const insertPromises = unreadMessages.map((msg) =>
    MessageRead.updateOne(
      {
        messageId: msg._id,
        userId: userId,
      },
      {
        $setOnInsert: {
          companyId: companyId,
          model: userModel,
          readAt: new Date(),
        },
      },
      { upsert: true }
    )
  );

  await Promise.all(insertPromises);

  const lastMessage = await Message.findOne({ conversationId })
    .sort({ createdAt: -1 })
    .select("message createdAt")
    .lean();

  console.log(lastMessage);

  res.status(200).json({
    success: true,
    message: `${unreadMessages.length} messages marked as read`,
    lastMessage: lastMessage?.message || null,
    lastMessageTime: lastMessage?.createdAt || null,
  });
});

export const createGroupConversation = CatchAsyncError(
  async (req, res, next) => {
    const creator = req.currentUser;
    const { name, groupDescription = "" } = req.body;
    const participants = JSON.parse(req.body.participants || "[]");

    if (!name || participants.length === 0) {
      return next(
        new ErrorHandler("Group name and participants required", 400)
      );
    }

    if (participants.length > 100) {
      return next(new ErrorHandler("Max 100 participants allowed", 400));
    }

    let avatarUrl = "";
    try {
      if (req.file) {
        const uploadResult = await cloudinary.uploader.upload(req.file.path, {
          folder: "group-avatars",
        });
        avatarUrl = uploadResult.secure_url;
      }

      const groupConversation = await Conversation.create({
        companyId: creator.companyId,
        type: "group",
        groupInfo: {
          name,
          avatarUrl,
          description: groupDescription,
          admins: [{ userId: creator._id, model: creator.modelName }],
        },
      });

      await ConversationParticipant.create({
        conversationId: groupConversation._id,
        user: { id: creator._id, model: creator.modelName },
        role: "admin",
        invitationStatus: "accepted",
      });

      const notifyPromises = participants.map(async (p) => {
        await ConversationParticipant.create({
          conversationId: groupConversation._id,
          user: { id: p.id, model: p.model },
          role: "member",
          invitationStatus: "pending",
        });

        const user = await getUserByIdAndModel(p.id, p.model);

        const acceptLink = `${process.env.FRONTEND_URL}/group-invite/${groupConversation._id}/accept`;
        const rejectLink = `${process.env.FRONTEND_URL}/group-invite/${groupConversation._id}/reject`;

        const mailPromise = sendMail({
          email: user.email,
          subject: `You're invited to join the group "${name}"`,
          template: "group-invite.ejs",
          data: {
            name: user.name,
            inviterName: creator.name,
            groupName: name,
            acceptLink,
            rejectLink,
          },
        });

        const notificationDoc = await Notification.create({
          companyId: creator.companyId,
          user: {
            id: p.id,
            model: p.model,
          },
          type: "group-invite",
          message: `${creator.name} invited you to join the group "${name}"`,
          data: {
            conversationId: groupConversation._id.toString(),
            inviterId: creator._id.toString(),
            inviterName: creator.name,
            invitedUserEmail: user.email,
          },
        });

        sendInvitationNotification(p.id.toString(), notificationDoc);
        return mailPromise;
      });

      await Promise.all(notifyPromises);

      res.status(201).json({
        success: true,
        message: "Group created and invitations sent",
        groupId: groupConversation._id,
      });
    } catch (error) {
      return next(error);
    } finally {
      if (req.file) {
        try {
          await fs.unlink(req.file.path);
          console.log("file deleted", req.file.path);
        } catch (unlinkErr) {
          console.error(unlinkErr);
        }
      }
    }
  }
);

export const handleGroupInvite = CatchAsyncError(async (req, res, next) => {
  const { conversationId, action } = req.params;
  const user = req.currentUser;

  if (!["accept", "reject"].includes(action)) {
    return next(new ErrorHandler("Invalid action", 400));
  }

  const participant = await ConversationParticipant.findOne({
    conversationId,
    "user.id": user._id,
    "user.model": user.modelName,
  });

  if (!participant) {
    return next(new ErrorHandler("No invitation found for this user", 404));
  }

  if (participant.invitationStatus !== "pending") {
    return next(new ErrorHandler("Invitation already responded to", 400));
  }

  if (action === "accept") {
    participant.invitationStatus = "accepted";
    participant.joinedAt = new Date();
  } else {
    participant.invitationStatus = "rejected";
  }

  await participant.save();

  res.status(200).json({
    success: true,
    message: `Invitation ${action}ed successfully`,
    data: {
      conversationId,
      status: participant.invitationStatus,
    },
  });
});

export const leaveGroupConversation = CatchAsyncError(
  async (req, res, next) => {
    const { conversationId } = req.params;
    const user = req.currentUser;

    const participant = await ConversationParticipant.findOne({
      conversationId,
      "user.id": user._id,
      "user.model": user.modelName,
      invitationStatus: "accepted",
    });

    if (!participant) {
      return next(new ErrorHandler("You are not a member of this group", 403));
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation || conversation.type !== "group") {
      return next(new ErrorHandler("Group conversation not found", 404));
    }

    await participant.deleteOne();

    const remainingParticipants = await ConversationParticipant.find({
      conversationId,
      invitationStatus: "accepted",
    });

    if (remainingParticipants.length === 0) {
      await Conversation.findByIdAndDelete(conversationId);
      return res.status(200).json({
        success: true,
        message: "You left the group. Group deleted as no members left.",
      });
    }

    let updatedAdmins = conversation.groupInfo.admins.filter(
      (admin) => admin.userId.toString() !== user._id.toString()
    );

    if (updatedAdmins.length === 0) {
      const randomMember = remainingParticipants[0];
      updatedAdmins = [
        {
          userId: randomMember.user.id,
          model: randomMember.user.model,
        },
      ];
    }

    conversation.groupInfo.admins = updatedAdmins;
    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "You left the group",
      isGroupDeleted: false,
      newAdmins: updatedAdmins,
    });
  }
);

export const promoteGroupAdmins = CatchAsyncError(async (req, res, next) => {
  const { conversationId } = req.params;
  const currentUser = req.currentUser;
  const { membersToPromote = [] } = req.body;

  if (!Array.isArray(membersToPromote) || membersToPromote.length === 0) {
    return next(new ErrorHandler("membersToPromote is required", 400));
  }

  const conversation = await Conversation.findById(conversationId);
  if (!conversation || conversation.type !== "group") {
    return next(new ErrorHandler("Group not found", 404));
  }

  const isAdmin = conversation.groupInfo.admins.some(
    (admin) =>
      admin.userId.toString() === currentUser._id.toString() &&
      admin.model === currentUser.modelName
  );

  if (!isAdmin) {
    return next(new ErrorHandler("Only admins can promote members", 403));
  }

  const validMembers = await Promise.all(
    membersToPromote.map(async (m) => {
      const participant = await ConversationParticipant.findOne({
        conversationId,
        "user.id": m.id,
        "user.model": m.model,
        invitationStatus: "accepted",
      });

      return participant ? m : null;
    })
  );

  const newAdmins = validMembers
    .filter((m) => m !== null)
    .filter(
      (m) =>
        !conversation.groupInfo.admins.some(
          (a) => a.userId.toString() === m.id.toString() && a.model === m.model
        )
    )
    .map((m) => ({ userId: m.id, model: m.model }));

  if (newAdmins.length === 0) {
    return next(new ErrorHandler("No valid members to promote", 400));
  }

  conversation.groupInfo.admins.push(...newAdmins);
  await conversation.save();

  res.status(200).json({
    success: true,
    message: "Members promoted to admin",
    newAdmins,
  });
});

export const demoteGroupAdmins = CatchAsyncError(async (req, res, next) => {
  const { conversationId } = req.params;
  const { membersToDemote = [] } = req.body;
  const currentUser = req.currentUser;

  if (!Array.isArray(membersToDemote) || membersToDemote.length === 0) {
    return next(new ErrorHandler("Members to demote are required", 400));
  }

  const group = await Conversation.findOne({
    _id: conversationId,
    type: "group",
  });

  if (!group) {
    return next(new ErrorHandler("Group not found", 404));
  }

  const isAdmin = group.groupInfo.admins.some(
    (admin) =>
      admin.userId.toString() === currentUser._id.toString() &&
      admin.model === currentUser.modelName
  );

  if (!isAdmin) {
    return next(
      new ErrorHandler("Only group admins can perform this action", 403)
    );
  }

  const isSelfDemoting = membersToDemote.some(
    (m) =>
      m.id.toString() === currentUser._id.toString() &&
      m.model === currentUser.modelName
  );

  if (isSelfDemoting) {
    return next(new ErrorHandler("Admins cannot demote themselves", 403));
  }

  group.groupInfo.admins = group.groupInfo.admins.filter(
    (admin) =>
      !membersToDemote.some(
        (m) =>
          m.id.toString() === admin.userId.toString() && m.model === admin.model
      )
  );

  if (group.groupInfo.admins.length === 0) {
    return next(
      new ErrorHandler("At least one admin must remain in the group", 400)
    );
  }

  await group.save();

  res.status(200).json({
    success: true,
    message: "Selected members demoted from admin",
    remainingAdmins: group.groupInfo.admins,
  });
});

export const removeGroupMember = CatchAsyncError(async (req, res, next) => {
  const { conversationId, memberId } = req.params;
  const currentUser = req.currentUser;

  const group = await Conversation.findOne({
    _id: conversationId,
    type: "group",
  });
  if (!group) return next(new ErrorHandler("Group not found", 404));

  const isAdmin = group.groupInfo.admins.some(
    (admin) =>
      admin.userId.toString() === currentUser._id.toString() &&
      admin.model === currentUser.modelName
  );
  if (!isAdmin)
    return next(new ErrorHandler("Only admins can remove members", 403));

  if (memberId === currentUser._id.toString()) {
    return next(new ErrorHandler("Admins cannot remove themselves", 400));
  }

  await ConversationParticipant.deleteOne({
    conversationId,
    "user.id": memberId,
  });

  group.groupInfo.admins = group.groupInfo.admins.filter(
    (admin) => admin.userId.toString() !== memberId
  );
  await group.save();

  res.status(200).json({
    success: true,
    message: "Member removed from the group",
  });
});

export const deleteGroup = CatchAsyncError(async (req, res, next) => {
  const { conversationId } = req.params;
  const currentUser = req.currentUser;

  const group = await Conversation.findOne({
    _id: conversationId,
    type: "group",
  });
  if (!group) return next(new ErrorHandler("Group not found", 404));

  const isAdmin = group.groupInfo.admins.some(
    (admin) =>
      admin.userId.toString() === currentUser._id.toString() &&
      admin.model === currentUser.modelName
  );
  if (!isAdmin)
    return next(new ErrorHandler("Only admins can delete group", 403));

  await ConversationParticipant.deleteMany({ conversationId });
  await Conversation.deleteOne({ _id: conversationId });

  res.status(200).json({
    success: true,
    message: "Group deleted successfully",
  });
});

export const getAllGroupsForUser = CatchAsyncError(async (req, res, next) => {
  const user = req.currentUser;

  const participants = await ConversationParticipant.find({
    "user.id": user._id,
    "user.model": user.modelName,
    invitationStatus: "accepted",
  }).select("conversationId");

  const conversationIds = participants.map((p) => p.conversationId);

  const groups = await Conversation.find({
    _id: { $in: conversationIds },
    type: "group",
  }).select("groupInfo");

  res.status(200).json({
    success: true,
    groups,
  });
});

// AUDIO VIDEO

const createRoomId = (userId1, userId2) => [userId1, userId2].sort().join("_");

export const generateCallToken = CatchAsyncError(async (req, res, next) => {
  const { _id: userId } = req.currentUser;
  const { otherUserId, role = "guest", type = "video" } = req.body;

  if (!otherUserId) {
    return next(new ErrorHandler("Other User Id is required", 400));
  }

  const roomName = createRoomId(userId, otherUserId);
  let roomExists = false;
  let existingRoom = null;

  for await (const room of hms.rooms.list({ limit: 100 })) {
    if (room.name === roomName) {
      roomExists = true;
      existingRoom = room;
      break;
    }
  }

  let actualRoomId;

  if (!roomExists) {
    const createdRoom = await hms.rooms.create({
      name: roomName,
      template_id: "68417baa74147bd574ba2885",
    });
    actualRoomId = createdRoom.id;
  } else {
    actualRoomId = existingRoom.id;
  }

  const token = await hms.auth.getAuthToken({
    userId,
    role,
    roomId: actualRoomId,
  });

  res.status(200).json({
    success: true,
    token,
    roomId: actualRoomId,
    message: `${type} call token generated for role: ${role}`,
  });
});
