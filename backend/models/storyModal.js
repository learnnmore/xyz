import mongoose from "mongoose";
const { Schema, model } = mongoose;

const ViewerSchema = new Schema(
  {
    role: {
      type: String,
      enum: ["Admin", "Manager", "Onboarding"],
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "viewers.role",
    },
    viewedAt: {
      type: Date,
      default: Date.now,
    },
    reaction: {
      type: String,
      enum: ["❤️", "😂", "👍", "😮", "🎉", "😢", null],
      default: null,
    },
  },
  { _id: false }
);

const StorySchema = new Schema(
  {
    mediaUrl: {
      type: String,
      required: true,
    },
    mediaType: {
      type: String,
      enum: ["image", "video"],
      required: true,
    },
    createdBy: {
      role: {
        type: String,
        enum: ["Admin", "Manager", "Onboarding"],
        required: true,
      },
      userId: {
        type: Schema.Types.ObjectId,
        required: true,
        refPath: "createdBy.role",
      },
      name: {
        type: String,
        required: true,
      },
    },
    companyId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Admin",
    },
    visibleTill: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    viewers: [ViewerSchema],
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Story = model("Story", StorySchema);
export default Story;
