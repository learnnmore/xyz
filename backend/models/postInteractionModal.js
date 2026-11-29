import mongoose from "mongoose";

const InteractionTrackerSchema = new mongoose.Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Onboarding",
    },
    interacted: { type: Boolean, default: false },
    interactedAt: { type: Date },
  },
  { timestamps: true }
);

const PostInteraction = mongoose.model("PostInteraction", InteractionTrackerSchema);
export default PostInteraction
