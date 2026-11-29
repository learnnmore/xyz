import express from "express";
import {
  addFeedbackToTaskSummary,
  createTaskSummary,
  getAllFeedbacksForTaskSummary,
  getMyTaskSummaries,
  getSingleTaskSummaryByManager,
  getTeamTaskSummaries,
  markFeedbackSeen,
  replyToFeedback,
  updateTaskStatus,
} from "../controllers/taskSummary.js";
import {
  currentChatUser,
  isAuthenticated,
  isManagerAuthenticated,
  universalAuth,
} from "../middleware/auth.js";
import { upload } from "../utils/multerConfig.js";
import multer from "multer";

const taskSummaryRouter = express.Router();

taskSummaryRouter.post(
  "/task-summary",
  (req, res, next) => {
    upload.array("attachments", 10)(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: "File size should not exceed 5MB",
          });
        }

        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return res.status(400).json({
            success: false,
            message: "Maximum 10 files are allowed",
          });
        }

        return res.status(400).json({
          success: false,
          message: err.message,
        });
      } else if (err) {
        return res.status(500).json({
          success: false,
          message: err.message,
        });
      }

      next();
    });
  },
  isAuthenticated,
  createTaskSummary
);

taskSummaryRouter.get("/my-task", isAuthenticated, getMyTaskSummaries);

taskSummaryRouter.get(
  "/team-task",
  isManagerAuthenticated,
  getTeamTaskSummaries
);

taskSummaryRouter.get(
  "/task-summary/:id",
  isManagerAuthenticated,
  getSingleTaskSummaryByManager
);

taskSummaryRouter.post(
  "/:id/feedback",
  universalAuth,
  currentChatUser,
  addFeedbackToTaskSummary
);

taskSummaryRouter.post(
  "/:taskSummaryId/feedback/:feedbackId/reply",
  universalAuth,
  currentChatUser,
  replyToFeedback
);

taskSummaryRouter.patch(
  "/:id/feedback/:feedbackId/seen",
  universalAuth,
  currentChatUser,
  markFeedbackSeen
);

taskSummaryRouter.get(
  "/:id/feedbacks",
  universalAuth,
  currentChatUser,
  getAllFeedbacksForTaskSummary
);

taskSummaryRouter.put(
  "/task-summary/update-status",
  universalAuth,
  currentChatUser,
  updateTaskStatus
);

export default taskSummaryRouter;
