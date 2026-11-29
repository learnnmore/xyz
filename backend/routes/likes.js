import express from "express";
import { isEitherAuthenticated } from "../middleware/auth.js";
import { getPostLikes, toggleLikePost } from "../controllers/likes.js";

const router = express.Router();
router.patch("/:id/like", isEitherAuthenticated, toggleLikePost);
router.get("/:id/likes", isEitherAuthenticated, getPostLikes);
export default router;
