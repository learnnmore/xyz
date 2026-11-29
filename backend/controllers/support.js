import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Admin from "../models/adminModal.js";
import Manager from "../models/managerModal.js";
import Support from "../models/supportModal.js";
import ErrorHandler from "../utils/ErrorHandler.js";

export const createSupport = CatchAsyncError(async (req, res, next) => {
  const { message, status } = req.body;
  const { _id, role, companyId } = req.currentUser;

  if (!message) {
    return next(new ErrorHandler("Message is required", 400));
  }
  let modelName;
  if (role === "company" || role === "super_admin") {
    modelName = "Admin";
  } else if (role === "manager") {
    modelName = "Manager";
  } else {
    return next(new ErrorHandler("Invalid role", 400));
  }

  const support = await Support.create({
    message,
    status,
    raisedBy: {
      role,
      modelName,
      id: _id,
    },
    companyId: companyId || null,
  });

  res.status(201).json({
    success: true,
    support,
  });
});

export const getAllSupports = CatchAsyncError(async (req, res, next) => {
  const supports = await Support.find().sort({ createdAt: -1 });

  const results = await Promise.all(
    supports.map(async (support) => {
      let userInfo = {};
      let companyName = "";

      const { role, modelName, id } = support.raisedBy;

      if (modelName === "Admin") {
        const company = await Admin.findById(id).select("name email");
        userInfo = {
          name: company?.name || "Unknown",
          email: company?.email || "N/A",
        };
        companyName = company?.name || "";
      } else if (modelName === "Manager") {
        const manager = await Manager.findById(id).select(
          "name email companyId"
        );
        const company = await Admin.findById(manager?.companyId).select("name");
        userInfo = {
          name: manager?.name || "Unknown",
          email: manager?.email || "N/A",
        };
        companyName = company?.name || "";
      }

      return {
        _id: support._id,
        message: support.message,
        status: support.status,
        raisedByRole: role,
        raisedBy: userInfo,
        companyName,
        createdAt: support.createdAt,
      };
    })
  );

  res.status(200).json({
    success: true,
    supports: results,
  });
});

export const addSupportReply = CatchAsyncError(async (req, res, next) => {
  const supportId = req.params.id;
  const { message } = req.body;
  const { _id, role, modelName } = req.currentUser;

  if (!message) {
    return next(new ErrorHandler("Reply message is required", 400));
  }

  const support = await Support.findById(supportId);

  if (!support) {
    return next(new ErrorHandler("Support request not found", 404));
  }

  const reply = {
    message,
    sender: {
      role,
      modelName,
      id: _id,
    },
  };

  support.replies.push(reply);
  await support.save();

  res.status(200).json({
    success: true,
    message: "Reply added successfully",
    support,
  });
});

export const closeSupportRequest = CatchAsyncError(async (req, res, next) => {
  const supportId = req.params.id;

  const support = await Support.findById(supportId);
  if (!support) {
    return next(new ErrorHandler("Support request not found", 404));
  }

  if (support.status === "close") {
    return next(new ErrorHandler("Support request is already closed", 400));
  }

  support.status = "close";
  await support.save();

  res.status(200).json({
    success: true,
    message: "Support request closed successfully",
  });
});

export const deleteSupportRequest = CatchAsyncError(async (req, res, next) => {
  const supportId = req.params.id;

  const support = await Support.findById(supportId);
  if (!support) {
    return next(new ErrorHandler("Support request not found", 404));
  }

  await support.deleteOne();

  res.status(200).json({
    success: true,
    message: "Support request deleted successfully",
  });
});
