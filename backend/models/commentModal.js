import mongoose from "mongoose";
const { Schema, model } = mongoose;

const MentionedUserSchema = new Schema(
  {
    role: {
      type: String,
      enum: ["Admin", "Manager", "Onboarding"],
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "mentionedUsers.role",
    },
    name: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const CommentSchema = new Schema(
  {
    postId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Post",
    },

    content: {
      type: String,
      required: true,
    },

    isAnonymous: {
      type: Boolean,
      default: false,
    },

    visibleToHROnly: {
      type: Boolean,
      default: false,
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
      name: { type: String, required: true },
    },

    companyId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Admin",
    },

    parentCommentId: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },

    mentionedUsers: [MentionedUserSchema],

    likes: [{ type: Schema.Types.ObjectId }],

    edited: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Comment = model("Comment", CommentSchema);
export default Comment;
