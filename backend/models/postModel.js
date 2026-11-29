import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "author.kind",
      },
      kind: {
        type: String,
        required: true,
        enum: ["Onboarding", "Manager"],
      },
    },
    description: {
      type: String,
      // required: true,
    },
    mentions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "mentionsModel",
      },
    ],
    mentionsModel: {
      type: String,
      enum: ["Onboarding", "Manager"],
    },
    image: {
      public_id: String,
      url: String,
    },

    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Post = mongoose.model("Post", postSchema);
export { Post };
