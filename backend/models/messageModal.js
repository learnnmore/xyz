import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
  },
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversation",
    required: true,
  },
  type: {
    type: String,
    enum: [
      "image",
      "video",
      "file",
      "camera",
      "voice",
      "location",
      "poll",
      "calendar",
      "emoji",
      "gif"
    ],
    required: true,
  },
  url: String,
  thumbnailUrl: String,
  metadata: mongoose.Schema.Types.Mixed,
  location: {
    latitude: Number,
    longitude: Number,
    placeName: String,
  },
  poll: {
    question: String,
    options: [String],
    votes: [
      {
        user: {
          id: { type: mongoose.Schema.Types.ObjectId, required: true },
          model: {
            type: String,
            enum: ["Admin", "Manager", "Onboarding"],
            required: true,
          },
        },
        optionIndex: Number,
      },
    ],
  },
  calendarEvent: {
    title: String,
    description: String,
    date: Date,
  },
});

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    sender: {
      id: { type: mongoose.Schema.Types.ObjectId, required: true },
      model: {
        type: String,
        enum: ["Admin", "Manager", "Onboarding"],
        required: true,
      },
    },
    message: {
      type: String,
    },
    attachments: [attachmentSchema],
    reactions: [
      {
        user: {
          id: { type: mongoose.Schema.Types.ObjectId, required: true },
          model: {
            type: String,
            enum: ["Admin", "Manager", "Onboarding"],
            required: true,
          },
        },
        emoji: String,
      },
    ],
    edited: {
      type: Boolean,
      default: false,
    },
    parentMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
    },
  },
  { timestamps: true }
);

const Message = mongoose.model("Message", messageSchema);
export default Message;
