import mongoose from "mongoose";

const PostLikeSchema = new mongoose.Schema(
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
  },
  { timestamps: true }
);

const PostLike = mongoose.model("PostLike", PostLikeSchema);
export default PostLike;
