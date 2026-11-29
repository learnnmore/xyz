import mongoose from "mongoose";

const likesSChema = new mongoose.Schema({
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "userModel",
  },
  userModel: {
    type: String,
    required: true,
    enum: ["Onboarding", "Manager"],
  },
});
const Likes = mongoose.model("Likes", likesSChema);
export { Likes };
