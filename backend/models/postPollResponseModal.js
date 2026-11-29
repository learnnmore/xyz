import mongoose from "mongoose";

const PollResponseSchema = new mongoose.Schema(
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
    selectedOption: { type: String, required: true },
    justification: { type: String, required: true },
    respondedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const PostPollResponse = mongoose.model("PostPollResponse", PollResponseSchema);
export default PostPollResponse;
