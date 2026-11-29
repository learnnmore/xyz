import mongoose from "mongoose";

const messageDeliveredSchema = new mongoose.Schema({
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
  deliveredAt: {
    type: Date,
    default: Date.now,
  },
});
const MessageDelivered = mongoose.model(
  "MessageDelivered",
  messageDeliveredSchema
);
export default MessageDelivered;
