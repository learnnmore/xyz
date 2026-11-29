import mongoose from "mongoose";

const ViewLogSchema = new mongoose.Schema(
  {
    postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Manager",
    },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const PostViewLog = mongoose.model("PostViewLog", ViewLogSchema);
export default PostViewLog;
