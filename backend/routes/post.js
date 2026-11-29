import express from "express";
import multer from "multer";
import { isEitherAuthenticated } from "../middleware/auth.js";
import { handleMulterError } from "../middleware/error.js";
import {
  createPost,
  getAllPosts,
  getPostById,
  getUserPosts,
  deletePost,
  updatePost,
  acknowledgePost,
  votePoll,
  likePost,
  unlikePost,
  addComment,
  deleteComment,
} from "../controllers/postController.js";

const postRouter = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 10 // Maximum 10 files per request
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain', 'text/csv'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, PDFs, documents, and text files are allowed.'), false);
    }
  }
});

// Create post with multiple attachments
postRouter.post("/", 
  isEitherAuthenticated, 
  upload.array("attachments", 10), 
  handleMulterError,
  createPost
);

// Get all posts with optional filtering
postRouter.get("/", isEitherAuthenticated, getAllPosts);

// Get user's posts - MUST come before /:id route
postRouter.get("/my", isEitherAuthenticated, getUserPosts);

// Acknowledge post - MUST come before /:id route
postRouter.patch("/:id/acknowledge", isEitherAuthenticated, acknowledgePost);

// Vote in poll - MUST come before /:id route
postRouter.post("/:id/vote", isEitherAuthenticated, votePoll);

// Like/Unlike post - MUST come before /:id route
postRouter.post("/:id/like", isEitherAuthenticated, likePost);
postRouter.delete("/:id/like", isEitherAuthenticated, unlikePost);

// Comments - MUST come before /:id route
postRouter.post("/:id/comments", isEitherAuthenticated, addComment);
postRouter.delete("/:id/comments/:commentId", isEitherAuthenticated, deleteComment);

// Get single post by ID
postRouter.get("/:id", isEitherAuthenticated, getPostById);

// Delete post
postRouter.delete("/:id", isEitherAuthenticated, deletePost);

// Update post with multiple attachments
postRouter.put(
  "/:id",
  upload.array("attachments", 10),
  handleMulterError,
  isEitherAuthenticated,
  updatePost
);

export default postRouter;
