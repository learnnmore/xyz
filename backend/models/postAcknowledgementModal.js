import mongoose from "mongoose";

const AcknowledgementSchema = new mongoose.Schema(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Onboarding",
    },
    acknowledgedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const PostAcknowledgement = mongoose.model("PostAcknowledgement", AcknowledgementSchema);
export default PostAcknowledgement
