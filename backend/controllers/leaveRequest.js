import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import { LeaveRequest } from "../models/leaveRequestModal.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import fs from "fs";
import Onboarding from "../models/onboardingModal.js";

export const applyLeaveRequest = CatchAsyncError(async (req, res, next) => {

  try {
    
  

  const { leaveType, fromDate, toDate, reason } = req.body;
  const { _id: employeeId, companyId, managerId } = req.user;
  const filePath = req.file?.path;

  if (!leaveType || !fromDate || !toDate || !reason) {
    return next(new ErrorHandler("All fields are required", 400));
  }

  const from = new Date(fromDate);
  const to = new Date(toDate);
  const leaveDays = Math.ceil((to - from) / (1000 * 3600 * 24)) + 1;

  // 1. Fetch the employee's onboarding document
  const employee = await Onboarding.findById(employeeId);
  if (!employee) return next(new ErrorHandler("Employee not found", 404));

  // 2. Check leave balance
  const availableLeave = employee.leaveBalances[leaveType] -  employee.leaveTaken[leaveType];
  if (availableLeave === undefined) {
    return next(new ErrorHandler("Invalid leave type", 400));
  }

  if (availableLeave < leaveDays) {
    return next(new ErrorHandler(`Insufficient ${leaveType} leaves`, 400));
  }


  

  // 4. Increment leaveTaken
  
  // employee.leaveTaken[leaveType] += leaveDays;

  // 5. Add to leaveRecords
  employee.leaveRecords.push({
    leaveType,
    startDate: from,
    endDate: to,
    numberOfDays: leaveDays,
    status: "pending",
    approvedBy: null,
  });

  await employee.save();

  // 6. Upload document if any
  let documentData = null;
  if (req.file) {
    const uploadResult = await cloudinary.uploader.upload(filePath, {
      folder: "leave-documents",
    });
    documentData = {
      url: uploadResult.secure_url,
      public_id: uploadResult.public_id,
    };
  }

  // 7. Save in LeaveRequest model
  let leaveRoot = await LeaveRequest.findOne({ employeeId, companyId, managerId });

  if (!leaveRoot) {
    leaveRoot = new LeaveRequest({
      employeeId,
      companyId,
      managerId,
      leaveRequests: [],
    });
  }

  leaveRoot.leaveRequests.push({
    leaveType,
    fromDate,
    toDate,
    reason,
    document: documentData,
    status: "Pending",
    totalLeaveDays: leaveDays,
  });

  await leaveRoot.save();

  if (filePath) fs.unlinkSync(filePath);

  const newEntry = leaveRoot.leaveRequests[leaveRoot.leaveRequests.length - 1];
  const sanitized = {
    leaveType: newEntry.leaveType,
    fromDate: newEntry.fromDate,
    toDate: newEntry.toDate,
    reason: newEntry.reason,
    status: newEntry.status,
    totalLeaveDays: newEntry.totalLeaveDays,
  };

  res.status(201).json({
    success: true,
    message: "Leave request submitted and balance updated",
    leave: sanitized,
  });
}
catch (error) {
    console.log(error)
  }
});


export const getAllLeaveRequests = CatchAsyncError(async (req, res, next) => {

  try {
  const { _id: employeeId, companyId } = req.user;

  const leaveRoot = await LeaveRequest.findOne({
    employeeId,
    companyId,
  })
    .select("leaveRequests")
    .lean();

  if (!leaveRoot) {
    return res.status(200).json({
      success: true,
      message: "No leave requests found for this employee",
      leaves: [],
    });
  }

  const sortedLeaves = leaveRoot.leaveRequests.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  res.status(200).json({
    success: true,
    message: "Your leave requests fetched successfully",
    leaves: sortedLeaves,
  });
}catch (error) {
 
  return res.status(500).json({
    success: false,
    message: "Failed to fetch leave requests",
  });
}
});

export const cancelLeaveRequest = CatchAsyncError(async (req, res, next) => {
  const { leaveId } = req.params;
  const { _id: employeeId, companyId } = req.user;

  const leaveRoot = await LeaveRequest.findOne({
    employeeId,
    companyId,
  });

  if (!leaveRoot) {
    return next(new ErrorHandler("No leave requests found for this user", 404));
  }

  const leaveEntry = leaveRoot.leaveRequests.id(leaveId);
  if (!leaveEntry) {
    return next(new ErrorHandler("Leave request not found", 404));
  }

  if (leaveEntry.status !== "Pending") {
    return next(
      new ErrorHandler("Only pending leave requests can be cancelled", 400)
    );
  }

  leaveEntry.status = "Cancelled";

  await leaveRoot.save();

  res.status(200).json({
    success: true,
    message: "Leave request cancelled successfully",
  });
});

export const getLeaves = CatchAsyncError(async (req, res, next) => {
 
 try {
  const { employeeId, companyId } = req.params;

  if (!employeeId || !companyId) {
    return next(new ErrorHandler("Employee ID and Company ID are required", 400));
  }

  req.user = { _id: employeeId, companyId }; // Simulating user object, replace with actual auth middleware
  next();
 } catch (error) {
   return next(new ErrorHandler("Failed to get employee leaves", 500));
 } 


});