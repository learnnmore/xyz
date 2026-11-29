import mongoose from "mongoose";
import feedbackSchema from "./taskFeedbackModal.js";
import attachmentSchema from "./taskAttachmentModal.js";
import TASK_STATUSES from "../config/taskStatusConfig.js";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "Pending",
    },
    projectName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const taskSummarySchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Onboarding",
      required: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    tasks: [taskSchema],
    attachments: [attachmentSchema],
    feedbacks: [feedbackSchema],
  },
  {
    timestamps: true,
  }
);

taskSummarySchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.model(
  "TaskSummary",
  taskSummarySchema,
  "task_summaries"
);
