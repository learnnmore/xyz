import mongoose from "mongoose";

const messageDeletedSchema = new mongoose.Schema({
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
  deletedAt: {
    type: Date,
    default: Date.now,
  },
});
const MessageDeleted = mongoose.model("MessageDeleted", messageDeletedSchema);
export default MessageDeleted;
