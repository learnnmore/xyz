import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
  },
  type: {
    type: String,
    enum: ["one-to-one", "group"],
    required: true,
  },
  groupInfo: {
    name: String,
    avatarUrl: String,
    admins: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        model: {
          type: String,
          enum: ["Admin", "Manager", "Onboarding"],
        },
      },
    ],
  },
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
