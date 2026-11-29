import { Likes } from "../models/likesModal.js";
import mongoose from "mongoose";
import { Post } from "../models/postModel.js";
export const toggleLikePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;
    const userRole = Array.isArray(req.user.roles)
      ? req.user.roles[0]
      : req.user.roles;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const postExists = await Post.exists({ _id: postId });
    if (!postExists) {
      return res.status(404).json({ message: "Post not found" });
    }

    const existingLike = await Likes.findOne({
      post: postId,
      user: userId,
      userModel: userRole,
    });

    if (existingLike) {
      const populatedLike = await Likes.findById(existingLike._id).populate({
        path: "user",
        select: "_id jobInfo.name ",
      });

      await Likes.deleteOne({ _id: existingLike._id });

      return res.status(200).json({
        message: "Post unliked",
        like: {
          _id: populatedLike._id,
          post: populatedLike.post,
          userModel: populatedLike.userModel,
          user: {
            _id: populatedLike.user._id,
            name: populatedLike.user.jobInfo?.name,
            role:
              Array.isArray(populatedLike.user.roles) &&
              populatedLike.user.roles.length
                ? populatedLike.user.roles[0]
                : populatedLike.user.roles,
          },
        },
      });
    } else {
      const newLike = await Likes.create({
        post: postId,
        user: userId,
        userModel: userRole,
      });

      const populatedLike = await Likes.findById(newLike._id).populate({
        path: "user",
        select: "_id jobInfo.name roles",
      });

      return res.status(200).json({
        message: "Post liked",
        like: {
          _id: populatedLike._id,
          post: populatedLike.post,
          userModel: populatedLike.userModel,
          user: {
            _id: populatedLike.user._id,
            name: populatedLike.user.jobInfo?.name,
          },
        },
      });
    }
  } catch (error) {
    console.error("Error toggling like:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getPostLikes = async (req, res) => {
  try {
    const postId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const likes = await Likes.find({ post: postId }).populate({
      path: "user",
      select: "jobInfo.name roles profileImage",
    });

    return res.status(200).json({ likes });
  } catch (error) {
    console.error("Error getting likes:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
