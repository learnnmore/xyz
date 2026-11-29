import mongoose from "mongoose";

const PostMetaSchema = new mongoose.Schema(
  {
    postId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Post",
      unique: true,
    },
    shareCount: { type: Number, default: 0 },
    edited: { type: Boolean, default: false },
    mandatoryInteraction: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const PostMeta = mongoose.model("PostMeta", PostMetaSchema);
export default PostMeta;
