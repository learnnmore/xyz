import mongoose from "mongoose";

const conversationParticipantSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    user: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
      },
      model: {
        type: String,
        enum: ["Admin", "Manager", "Onboarding"],
        required: true,
      },
    },
    role: {
      type: String,
      enum: ["admin", "member", "lead", "moderator"],
      default: "member",
    },
    blocked: { type: Boolean, default: false },
    muted: { type: Boolean, default: false },
    lastReadMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
    lastSeenAt: { type: Date, default: Date.now },
    invitationStatus: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const ConversationParticipant = mongoose.model(
  "ConversationParticipant",
  conversationParticipantSchema
);

export default ConversationParticipant;
