import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import planModal from "../models/planModel.js";
import ErrorHandler from "../utils/ErrorHandler.js";

const validateModulesIncluded = (modules) => {
  if (!Array.isArray(modules)) {
    throw new ErrorHandler("modulesIncluded must be an array", 400);
  }
  for (const module of modules) {
    if (!module.moduleName || typeof module.moduleName !== "string") {
      throw new ErrorHandler("Each module must have a valid moduleName", 400);
    }
    if (typeof module.enabled !== "boolean") {
      throw new ErrorHandler(
        "Each module's enabled field must be boolean",
        400
      );
    }
  }
};

export const createPlan = CatchAsyncError(async (req, res, next) => {
  const {
    planName,
    planDescription,
    monthlyPrice,
    yearlyPrice,
    userLimit,
    modulesIncluded,
    status,
    trialAvailable, 
    trialDays, 
  } = req.body;

  if (
    !planName ||
    typeof planName !== "string" ||
    planName.trim().length === 0
  ) {
    return next(
      new ErrorHandler(
        "Plan name is required and must be a non-empty string",
        400
      )
    );
  }

  if (monthlyPrice == null || isNaN(monthlyPrice) || monthlyPrice < 0) {
    return next(
      new ErrorHandler("Monthly price must be a positive number", 400)
    );
  }

  if (yearlyPrice == null || isNaN(yearlyPrice) || yearlyPrice < 0) {
    return next(
      new ErrorHandler("Yearly price must be a positive number", 400)
    );
  }

  if (userLimit == null || !Number.isInteger(userLimit) || userLimit < 1) {
    return next(new ErrorHandler("User limit must be a positive integer", 400));
  }

  if (modulesIncluded) {
    validateModulesIncluded(modulesIncluded);
  }

  if (status && !["active", "inactive"].includes(status)) {
    return next(
      new ErrorHandler("Status must be either 'active' or 'inactive'", 400)
    );
  }

  if (trialAvailable !== undefined && typeof trialAvailable !== "boolean") {
    return next(new ErrorHandler("trialAvailable must be a boolean", 400));
  }

  if (trialDays !== undefined) {
    if (isNaN(trialDays) || trialDays < 0 || !Number.isInteger(trialDays)) {
      return next(
        new ErrorHandler("trialDays must be a non-negative integer", 400)
      );
    }
  }

  const existingPlan = await planModal.findOne({ planName: planName.trim() });
  if (existingPlan) {
    return next(new ErrorHandler("Plan name already exists", 409));
  }

  const plan = await planModal.create({
    planName: planName.trim(),
    planDescription,
    monthlyPrice,
    yearlyPrice,
    userLimit,
    modulesIncluded,
    status,
    trialAvailable: trialAvailable ?? false,
    trialDays: trialDays ?? 0,
  });

  res
    .status(201)
    .json({ success: true, message: "Plan created successfully", data: plan });
});

export const getAllPlans = CatchAsyncError(async (req, res) => {
  const plans = await planModal.find({});
  res.status(200).json({ success: true, count: plans.length, data: plans });
});

export const getPlanById = CatchAsyncError(async (req, res, next) => {
  const plan = await planModal.findById(req.params.id);
  if (!plan) {
    return next(new ErrorHandler("Plan not found", 404));
  }
  res.status(200).json({ success: true, data: plan });
});

export const updatePlan = CatchAsyncError(async (req, res, next) => {
  const {
    planName,
    planDescription,
    monthlyPrice,
    yearlyPrice,
    userLimit,
    modulesIncluded,
    status,
    trialAvailable,
    trialDays,
  } = req.body;

  const planId = req.params.id;

  const existingPlan = await planModal.findById(planId);
  if (!existingPlan) {
    return next(new ErrorHandler("Plan not found", 404));
  }

  if (
    planName &&
    (typeof planName !== "string" || planName.trim().length === 0)
  ) {
    return next(new ErrorHandler("Plan name must be a non-empty string", 400));
  }

  if (monthlyPrice != null && (isNaN(monthlyPrice) || monthlyPrice < 0)) {
    return next(
      new ErrorHandler("Monthly price must be a positive number", 400)
    );
  }

  if (yearlyPrice != null && (isNaN(yearlyPrice) || yearlyPrice < 0)) {
    return next(
      new ErrorHandler("Yearly price must be a positive number", 400)
    );
  }

  if (userLimit != null && (!Number.isInteger(userLimit) || userLimit < 1)) {
    return next(new ErrorHandler("User limit must be a positive integer", 400));
  }

  if (modulesIncluded) {
    validateModulesIncluded(modulesIncluded);
  }

  if (status && !["active", "inactive"].includes(status)) {
    return next(
      new ErrorHandler("Status must be either 'active' or 'inactive'", 400)
    );
  }

  if (trialAvailable != null && typeof trialAvailable !== "boolean") {
    return next(new ErrorHandler("trialAvailable must be a boolean", 400));
  }

  if (
    trialDays != null &&
    (!Number.isInteger(trialDays) || trialDays < 0)
  ) {
    return next(
      new ErrorHandler("trialDays must be a positive integer or zero", 400)
    );
  }

  if (planName && planName.trim() !== existingPlan.planName) {
    const duplicate = await planModal.findOne({
      planName: planName.trim(),
      _id: { $ne: planId },
    });
    if (duplicate) {
      return next(new ErrorHandler("Plan name already exists", 409));
    }
  }

  const updatedData = {
    ...(planName && { planName: planName.trim() }),
    ...(planDescription !== undefined && { planDescription }),
    ...(monthlyPrice !== undefined && { monthlyPrice }),
    ...(yearlyPrice !== undefined && { yearlyPrice }),
    ...(userLimit !== undefined && { userLimit }),
    ...(modulesIncluded !== undefined && { modulesIncluded }),
    ...(status && { status }),
    ...(trialAvailable !== undefined && { trialAvailable }),
    ...(trialDays !== undefined && { trialDays }),
  };

  const updatedPlan = await planModal.findByIdAndUpdate(planId, updatedData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: updatedPlan,
  });
});

export const deletePlan = CatchAsyncError(async (req, res, next) => {
  const plan = await planModal.findByIdAndDelete(req.params.id);
  if (!plan) {
    return next(new ErrorHandler("Plan not found", 404));
  }

  res.status(200).json({ success: true, message: "Plan deleted successfully" });
});
