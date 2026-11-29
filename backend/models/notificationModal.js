import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Admin",
  },
  user: {
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
    model: {
      type: String,
      required: true,
      enum: ["Admin", "Manager", "Onboarding"],
    },
  },
  type: { type: String, required: true },
  message: { type: String, required: true },
  data: {
    conversationId: { type: String },
    inviterId: { type: String },
    inviterName: { type: String },
    invitedUserEmail: { type: String },
  },

  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
