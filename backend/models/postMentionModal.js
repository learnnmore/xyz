import mongoose from "mongoose";

const MentionedUserSchema = new mongoose.Schema(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    role: {
      type: String,
      enum: ["Admin", "Manager", "Onboarding"],
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "role",
    },
    name: { type: String, required: true },
  },
  { timestamps: true }
);

const PostMention = mongoose.model("PostMention", MentionedUserSchema);
export default PostMention;
