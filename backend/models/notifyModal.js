import mongoose from "mongoose";

const notifySchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  senderModel: {
    type: String,
    required: true,
    enum: ['Admin', 'Manager', 'Onboarding'],
  },

  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  receiverModel: {
    type: String,
    required: true,
    enum: ['Admin', 'Manager', 'Onboarding'],
  },

  message: {
    type: String,
    required: true,
  },

  isRead: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Notify = mongoose.model('Notify', notifySchema);
export default Notify;
