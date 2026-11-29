import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import taskSummaryModal from "../models/taskSummaryModal.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import fs from "fs";
import ErrorHandler from "../utils/ErrorHandler.js";
import mongoose from "mongoose";
import Onboarding from "../models/onboardingModal.js";

const ALLOWED_FORMATS = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

const isDocument = (mimetype) =>
  mimetype === "application/pdf" ||
  mimetype === "application/msword" ||
  mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const uploadToCloudinary = async (file, folderName, filesToDelete) => {
  filesToDelete.push(file.path);

  const uploadOptions = {
    folder: folderName,
    resource_type: isDocument(file.mimetype) ? "raw" : "auto",
    access_mode: "public",
    use_filename: true,
    unique_filename: false,
    overwrite: true,
  };

  return await cloudinary.uploader.upload(file.path, uploadOptions);
};

export const createTaskSummary = CatchAsyncError(async (req, res, next) => {
  const employeeId = req.user._id;
  const { companyId, managerId } = req.user;

  const { date, tasks } = req.body;

  if (!date) {
    return next(new ErrorHandler("Date is required", 400));
  }

  const inputDate = new Date(date);
  const today = new Date();

  inputDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  if (inputDate.getTime() !== today.getTime()) {
    return next(
      new ErrorHandler("Task summary can only be submitted for today", 400)
    );
  }

  let parsedTasks;
  try {
    parsedTasks = JSON.parse(tasks);
  } catch (e) {
    return next(new ErrorHandler("Tasks must be a valid JSON array", 400));
  }

  if (!Array.isArray(parsedTasks) || parsedTasks.length === 0) {
    return next(new ErrorHandler("At least one task is required", 400));
  }

  const filesToDelete = [];
  const attachments = [];
  const invalidFiles = [];

  try {
    if (req.files?.length > 10) {
      return next(new ErrorHandler("Maximum 10 files allowed", 400));
    }

    if (req.files?.length > 0) {
      for (const file of req.files) {
        if (!ALLOWED_FORMATS.has(file.mimetype)) {
          invalidFiles.push(file.originalname);
          continue;
        }

        const uploaded = await uploadToCloudinary(
          file,
          "taskSummary",
          filesToDelete
        );

        attachments.push({
          url: uploaded.secure_url,
          type: isDocument(file.mimetype) ? "docx" : "image",
          originalName: file.originalname,
        });
      }

      if (invalidFiles.length > 0) {
        return next(
          new ErrorHandler(
            `Invalid file types: ${invalidFiles.join(", ")}`,
            400
          )
        );
      }
    }

    const alreadyExists = await taskSummaryModal.findOne({ employeeId, date });
    if (alreadyExists) {
      return next(
        new ErrorHandler("Task summary for this date already exists", 409)
      );
    }

    const taskSummary = await taskSummaryModal.create({
      employeeId,
      managerId,
      companyId,
      date,
      tasks: parsedTasks,
      attachments,
    });

    res.status(201).json({
      success: true,
      message: "Task summary submitted successfully",
      data: taskSummary,
    });
  } catch (err) {
    return next(new ErrorHandler(err.message || "Internal Server Error", 500));
  } finally {
    for (const path of filesToDelete) {
      try {
        fs.unlinkSync(path);
      } catch (error) {
        console.error(`Failed to delete file ${path}`, error.message);
      }
    }
  }
});

export const getMyTaskSummaries = CatchAsyncError(async (req, res, next) => {
  const employeeId = req.user._id;

  let { date, page = 1, limit = 10 } = req.query;

  const query = { employeeId };

  if (date) {
    const start = new Date(date);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    query.date = { $gte: start, $lte: end };
  }

  const skip = (page - 1) * limit;

  const [taskSummaries, totalCount] = await Promise.all([
    taskSummaryModal
      .find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    taskSummaryModal.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    total: totalCount,
    page: Number(page),
    pages: Math.ceil(totalCount / limit),
    data: taskSummaries,
  });
});

export const getTeamTaskSummaries = CatchAsyncError(async (req, res, next) => {
  const { roles, _id: managerId, companyId } = req.user;

  if (roles !== "Manager") {
    return next(new ErrorHandler("Access Denied. Only Managers allowed.", 403));
  }

  const {
    date,
    employeeId,
    status,
    search = "",
    page = 1,
    limit = 10,
  } = req.query;

  const query = { managerId, companyId };

  if (date) {
    const start = new Date(date);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    query.date = { $gte: start, $lte: end };
  }

  if (employeeId) {
    query.employeeId = employeeId;
  }

  if (status) {
    query["tasks.status"] = status;
  }

  let matchingEmployeeIds = [];
  if (search.trim()) {
    const employees = await Onboarding.find({
      "jobInfo.name": { $regex: search, $options: "i" },
    }).select("_id");
    0;
    matchingEmployeeIds = employees.map((emp) => emp._id);
    query.employeeId = { $in: matchingEmployeeIds };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const total = await taskSummaryModal.countDocuments(query);

  const summaries = await taskSummaryModal
    .find(query)
    .populate("employeeId", "profileImage.url jobInfo.name jobInfo.email")
    .sort({ date: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    total,
    count: summaries.length,
    currentPage: parseInt(page),
    data: summaries,
  });
});

export const getSingleTaskSummaryByManager = CatchAsyncError(
  async (req, res, next) => {
    const { roles, _id: managerId } = req.user;
    const { id } = req.params;

    if (roles !== "Manager") {
      return next(
        new ErrorHandler("Access denied. Only manager can access this.", 403)
      );
    }

    const taskSummary = await taskSummaryModal
      .findById(id)
      .populate("employeeId", "profileImage.url jobInfo.name jobInfo.email");

    if (!taskSummary) {
      return next(new ErrorHandler("Task summary not found", 404));
    }

    if (taskSummary.managerId._id.toString() !== managerId.toString()) {
      return next(
        new ErrorHandler(
          "You are not authorized to view this task summary.",
          403
        )
      );
    }

    return res.status(200).json({
      success: true,
      data: taskSummary,
    });
  }
);

export const addFeedbackToTaskSummary = CatchAsyncError(
  async (req, res, next) => {
    const { _id: userId, modelName, companyId } = req.currentUser;
    const { id } = req.params;
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return next(new ErrorHandler("Message is required", 400));
    }

    const taskSummary = await taskSummaryModal.findOne({
      _id: id,
      companyId: companyId,
    });

    if (!taskSummary) {
      return next(new ErrorHandler("Task summary not found", 404));
    }

    const feedbackEntry = {
      authorId: userId,
      authorModel: modelName === "Manager" ? "Manager" : "Onboarding",
      message,
      seen: false,
      seenLogs: [],
      replies: [],
    };

    taskSummary.feedbacks.push(feedbackEntry);
    await taskSummary.save();

    const addedFeedback =
      taskSummary.feedbacks[taskSummary.feedbacks.length - 1];

    res.status(201).json({
      success: true,
      message: "Feedback sent!",
      data: addedFeedback,
    });
  }
);

export const replyToFeedback = CatchAsyncError(async (req, res, next) => {
  const { _id: userId, modelName, companyId } = req.currentUser;

  const { taskSummaryId, feedbackId } = req.params;
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return next(new ErrorHandler("Reply message is required", 400));
  }

  const taskSummary = await taskSummaryModal.findOne({
    _id: taskSummaryId,
    companyId: companyId,
  });

  if (!taskSummary) {
    return next(new ErrorHandler("Task summary not found", 404));
  }

  const feedback = taskSummary.feedbacks.id(feedbackId);
  if (!feedback) {
    return next(new ErrorHandler("Feedback not found", 404));
  }

  const reply = {
    authorId: userId,
    authorModel: modelName === "Manager" ? "Manager" : "Onboarding",
    message,
    seen: false,
    seenLogs: [],
  };

  feedback.replies.push(reply);
  await taskSummary.save();

  res.status(201).json({
    success: true,
    message: "Reply sent!",
    data: reply,
  });
});

export const markFeedbackSeen = CatchAsyncError(async (req, res, next) => {
  const { id: taskSummaryId, feedbackId } = req.params;
  const { replyId } = req.query;
  const { _id: userId, modelName, companyId } = req.currentUser;

  if (
    !mongoose.Types.ObjectId.isValid(taskSummaryId) ||
    !mongoose.Types.ObjectId.isValid(feedbackId) ||
    (replyId && !mongoose.Types.ObjectId.isValid(replyId))
  ) {
    return next(new ErrorHandler("Invalid ID(s)", 400));
  }

  const taskSummary = await taskSummaryModal.findOne({
    _id: taskSummaryId,
    companyId: companyId,
  });

  if (!taskSummary) {
    return next(new ErrorHandler("Task summary not found", 404));
  }

  const feedback = taskSummary.feedbacks.id(feedbackId);
  if (!feedback) {
    return next(new ErrorHandler("Feedback not found", 404));
  }

  const target = replyId ? feedback.replies.id(replyId) : feedback;

  if (!target) {
    return next(
      new ErrorHandler(replyId ? "Reply not found" : "Feedback not found", 404)
    );
  }

  const alreadySeen = target.seenLogs.find(
    (log) =>
      log.userId.toString() === userId.toString() && log.userModel === modelName
  );

  if (!alreadySeen) {
    target.seenLogs.push({
      userId,
      userModel: modelName,
      seenAt: new Date(),
    });
    target.seen = true;
    await taskSummary.save();
  }

  res.status(200).json({
    success: true,
    message: `${replyId ? "Reply" : "Feedback"} marked as seen`,
    data: target,
  });
});

export const getAllFeedbacksForTaskSummary = CatchAsyncError(
  async (req, res, next) => {
    const { id: taskSummaryId } = req.params;
    const { companyId } = req.currentUser;
    console.log(companyId);
    if (!mongoose.Types.ObjectId.isValid(taskSummaryId)) {
      return next(new ErrorHandler("Invalid task summary ID", 400));
    }

    const taskSummary = await taskSummaryModal
      .findOne({ _id: taskSummaryId, companyId })
      .populate("feedbacks.authorId", "name email")
      .populate("feedbacks.replies.authorId", "name email");

    if (!taskSummary) {
      return next(new ErrorHandler("Task summary not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Feedbacks fetched successfully",
      data: taskSummary.feedbacks,
    });
  }
);

export const updateTaskStatus = CatchAsyncError(async (req, res, next) => {
  const { _id: userId, modelName, companyId } = req.currentUser;
  const { summaryId, taskIndex, status } = req.body;

  if (modelName !== "Manager") {
    return next(
      new ErrorHandler(
        "Access denied. Only managers can update task status.",
        403
      )
    );
  }

  if (!summaryId || typeof taskIndex !== "number" || !status) {
    return next(
      new ErrorHandler("summaryId, taskIndex, and status are required.", 400)
    );
  }

  const summary = await taskSummaryModal.findOne({
    _id: summaryId,
    companyId,
    managerId: userId,
  });

  if (!summary) {
    return next(new ErrorHandler("Task summary not found.", 404));
  }

  if (taskIndex < 0 || taskIndex >= summary.tasks.length) {
    return next(new ErrorHandler("Invalid task index.", 400));
  }

  summary.tasks[taskIndex].status = status;
  await summary.save();

  res.status(200).json({
    success: true,
    message: "Task status updated successfully.",
    data: summary.tasks[taskIndex],
  });
});
