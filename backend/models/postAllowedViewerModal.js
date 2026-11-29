import mongoose from "mongoose";

const AllowedViewerSchema = new mongoose.Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Manager",
    },
    name: { type: String, required: true },
  },
  { timestamps: true }
);

const PostAllowedViewer = mongoose.model("PostAllowedViewer", AllowedViewerSchema);
export default PostAllowedViewer;
