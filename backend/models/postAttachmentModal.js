import mongoose from "mongoose";
const { Schema } = mongoose;

const AttachmentSchema = new mongoose.Schema(
  {
    fileName: String,
    fileType: String,
    fileUrl: String,
    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  { timestamps: true }
);

const PostAttachment = mongoose.model("PostAttachment", AttachmentSchema);
export default PostAttachment;
