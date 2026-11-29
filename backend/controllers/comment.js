import { Comment } from "../models/commentModal.js";
import mongoose from "mongoose";
import Onboarding from "../models/onboardingModal.js";
import { Reply } from "../models/replyComment.js";

export const createComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const userModel = req.user.roles;
    const companyId = req.user?.companyId || req.admin?.companyId;

    const { post, text } = req.body;
    if (!post || !text) {
      return res.status(400).json({ message: "All fields are required." });
    }
    const validModels = ["Onboarding", "Manager"];
    if (!validModels.includes(userModel)) {
      return res.status(400).json({ message: "Invalid user model." });
    }
    const comment = new Comment({
      post,
      user: userId,
      userModel,
      text,
      companyId,
    });

    await comment.save();
    await comment.populate("user", "jobInfo.name profileImage");

    res.status(201).json({ message: "Comment created successfully", comment });
  } catch (error) {
    console.error("Error creating comment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getComments = async (req, res) => {
  try {
    const companyId = req.user?.companyId || req.admin?.companyId;

    const comments = await Comment.find({ companyId })
      .populate({
        path: "user",
        select: "jobInfo.name profileImage",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ comments });
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const userId = req.user._id.toString();
    const userRoles = req.user.roles;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    if (comment.user.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "Unauthorized to delete this comment." });
    }

    await Comment.findByIdAndDelete(commentId);

    res.status(200).json({ message: "Comment deleted successfully." });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const editComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    const userId = req.user._id.toString();

    const userModel = req.user.roles;

    if (!id || !text) {
      return res
        .status(400)
        .json({ message: "Comment ID and text are required." });
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    if (comment.user.toString() !== userId || comment.userModel !== userModel) {
      return res
        .status(403)
        .json({ message: "Unauthorized to edit this comment." });
    }

    comment.text = text;
    await comment.save();
    await comment.populate("user", "jobInfo.name profileImage");

    res.status(200).json({ message: "Comment updated successfully.", comment });
  } catch (error) {
    console.error("Error editing comment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const addReplyToComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { replyText } = req.body;

    const repliedBy = req.user._id;
    const repliedByModel = req.user.roles;

    const validModels = ["Onboarding", "Manager"];
    if (!validModels.includes(repliedByModel)) {
      return res.status(400).json({ message: "Invalid user model." });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    const reply = new Reply({
      commentId: comment._id,
      text: replyText,
      user: repliedBy,
      userModel: repliedByModel,
    });
    await reply.save();

    comment.replies.push(reply._id);
    await comment.save();

    await comment.populate([
      {
        path: "replies",
        populate: {
          path: "user",
          select: "jobInfo.name profileImage",
        },
      },
    ]);

    res.status(200).json({ message: "Reply added successfully", comment });
  } catch (error) {
    console.error("Error replying to comment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getRepliesForComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid comment ID." });
    }
    console.log(commentId, "comment-----------------------");

    const comment = await Comment.findById(commentId)
      .select("replies")
      .populate({
        path: "replies",
        populate: {
          path: "user",
          select: "jobInfo.name profileImage",
        },
      });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    res.status(200).json({ replies: comment.replies });
  } catch (error) {
    console.error("Error in getRepliesForComment:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

export const deleteReplyById = async (req, res) => {
  try {
    const { replyId } = req.params;
    const userId = req.user._id;
    const userModel = req.user.roles;

    if (!mongoose.Types.ObjectId.isValid(replyId)) {
      return res.status(400).json({ message: "Invalid reply ID." });
    }

    const reply = await Reply.findById(replyId);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found." });
    }

    if (
      reply.user.toString() !== userId.toString() ||
      reply.userModel !== userModel
    ) {
      return res
        .status(403)
        .json({ message: "Unauthorized to delete this reply." });
    }

    await Comment.findByIdAndUpdate(reply.commentId, {
      $pull: { replies: reply._id },
    });

    await reply.deleteOne();

    res.status(200).json({ message: "Reply deleted successfully." });
  } catch (error) {
    console.error("Error deleting reply:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const editReplyById = async (req, res) => {
  try {
    const { replyId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(replyId)) {
      return res.status(400).json({ message: "Invalid reply ID." });
    }

    const { text } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ message: "Reply text is required." });
    }

    const reply = await Reply.findById(replyId).populate(
      "user",
      "jobInfo.name profileImage"
    );
    if (!reply) {
      return res.status(404).json({ message: "Reply not found." });
    }

    const isReplyAuthor = reply.user._id.toString() === userId.toString();
    if (!isReplyAuthor) {
      return res
        .status(403)
        .json({ message: "Unauthorized to edit this reply." });
    }

    reply.text = text.trim();
    reply.updatedAt = new Date();

    await reply.save();

    res.status(200).json({
      message: "Reply updated successfully.",
      updatedReply: {
        _id: reply._id,
        text: reply.text,
        updatedAt: reply.updatedAt,
        user: {
          _id: reply.user._id,
          name: reply.user.jobInfo.name,
          profileImage: reply.user.profileImage,
        },
      },
    });
  } catch (error) {
    console.error("Error editing reply:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
