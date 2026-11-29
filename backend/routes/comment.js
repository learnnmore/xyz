import express from "express";
import { isEitherAuthenticated } from "../middleware/auth.js";

import {
  createComment,
  getComments,
  deleteComment,
  editComment,
  addReplyToComment,
  getRepliesForComment,
  deleteReplyById,
  editReplyById,
} from "../controllers/comment.js";

const router = express.Router();

router.post("/", isEitherAuthenticated, createComment);
router.get("/", isEitherAuthenticated, getComments);
router.delete("/:id", isEitherAuthenticated, deleteComment);
router.put("/:id", isEitherAuthenticated, editComment);

// replycomments
router.post("/:commentId/replies", isEitherAuthenticated, addReplyToComment);
router.get("/:commentId/replies", isEitherAuthenticated, getRepliesForComment);
router.delete("/:replyId/replies", isEitherAuthenticated, deleteReplyById);
router.put("/:replyId/replies", isEitherAuthenticated, editReplyById);
export default router;
