import mongoose from "mongoose";

const messageReadSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
  },
  messageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Message",
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true,
  },
  model: {
    type: String,
    enum: ["Admin", "Manager", "Onboarding"],
    required: true,
  },
  readAt: {
    type: Date,
    default: Date.now,
  },
});

const MessageRead = mongoose.model("MessageRead", messageReadSchema);
export default MessageRead;
