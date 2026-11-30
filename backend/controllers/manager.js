import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Manager from "../models/managerModal.js";
import Onboarding from "../models/onboardingModal.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import crypto from "crypto";
import { sendMail } from "../utils/sendMail.js";
import { LeaveRequest } from "../models/leaveRequestModal.js";
import Attendance from "../models/attendanceModal.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import fs from "fs";
import payrollModal from "../models/payrollModal.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import e from "express";
import { report } from "process";
import { getClientIP } from "../utils/getClientIP.js";
import { logLoginAttempt } from "../services/logLoginAttempt.js";
import { getDeviceInfo } from "../utils/parseUserAgent.js";

dotenv.config();

export const managerRefreshAccessToken = CatchAsyncError(
  async (req, res, next) => {
    const incomingRefreshToken = req.cookies.refreshToken;

    if (!incomingRefreshToken) {
      return next(new ErrorHandler("UnAuthorized Request!", 401));
    }

    try {
      const decodedToken = jwt.verify(
        incomingRefreshToken,
        process.env.REFRESH_TOKEN_SECRET
      );
      const user = await Manager.findById(decodedToken._id);
      console.log(user);

      if (!user) {
        return next(new ErrorHandler("Invalid Token!", 404));
      }

      if (incomingRefreshToken !== user.refreshToken) {
        return next(new ErrorHandler("UnAuthorized Token is Expired!", 401));
      }

      const { accessToken, refreshToken: newRefreshToken } =
        await generateAccessAndRefreshToken(user._id);

      user.refreshToken = newRefreshToken;
      await user.save({ validateBeforeSave: false });

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 2 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        message: "Token Refreshed Successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 400));
    }
  }
);

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await Manager.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.error("Error in generateAccessAndRefreshToken:", error.message);
    throw new Error("Failed to generate tokens");
  }
};

export const managerLogin = CatchAsyncError(async (req, res, next) => {
  const { managerId, email, password } = req.body;
  const loginId = managerId || email;

  if (!loginId || !password) {
    return next(new ErrorHandler("Manager ID or Email and Password are required.", 400));
  }

  const ipAddress = getClientIP(req);
  const userAgent = req.headers["user-agent"] || "Unknown";
  const deviceInfo = getDeviceInfo(req);

  let user = null;

  try {
    user = await Manager.findOne({
      $or: [{ managerId: loginId }, { email: loginId }]
    });

    if (!user) {
      await logLoginAttempt({
        user: null,
        userModel: "Manager",
        status: "failed",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "user-not-found",
      });

      return next(new ErrorHandler("Invalid Manager ID!", 400));
    }

    const isPasswordMatch = await user.isPasswordCorrect(password);
    if (!isPasswordMatch) {
      await logLoginAttempt({
        user,
        userModel: "Manager",
        status: "failed",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "incorrect-password",
        accountStatus: user.status,
      });

      return next(new ErrorHandler("Invalid Manager ID or Password", 400));
    }

    if (user.status === "suspended") {
      await logLoginAttempt({
        user,
        userModel: "Manager",
        status: "failed",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "account-suspended",
        accountStatus: user.status,
      });

      return next(new ErrorHandler("Account suspended. Contact admin.", 403));
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION === "true",
      sameSite: "strict",
      maxAge: 30 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION === "true",
      sameSite: "strict",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    await logLoginAttempt({
      user,
      userModel: "Manager",
      status: "success",
      ipAddress,
      userAgent,
      deviceInfo,
      reason: "success",
      accountStatus: user.status,
    });

    const loggedInUser = await Manager.findById(user._id).select(
      "-companyId -managerId -password -refreshToken"
    );

    return res.status(200).json({
      message: "Manager logged in successfully.",
      success: true,
      user: loggedInUser,
    });
  } catch (error) {
    await logLoginAttempt({
      user,
      userModel: "Manager",
      status: "failed",
      ipAddress,
      userAgent,
      deviceInfo,
      reason: "other",
      accountStatus: user?.status || "unknown",
    });

    return next(new ErrorHandler("Login failed. " + error.message, 500));
  }
});

export const managerLogout = async (req, res) => {
  try {
    const user = await Manager.findById(req.user._id);

    if (user) {
      user.refreshToken = undefined;
      await user.save({ validateBeforeSave: false });

      res.cookie("accessToken", "", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        expires: new Date(0),
      });

      res.cookie("refreshToken", "", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        expires: new Date(0),
      });

      res.status(200).json({
        success: true,
        message: "Logged Out Successfully",
      });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const verifyManager = CatchAsyncError(async (req, res, next) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return next(new ErrorHandler("No token found", 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    return next(new ErrorHandler("Invalid or expired token", 401));
  }

  const user = await Manager.findById(decoded._id).select("-password");

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// manager profile :-

export const getManagerProfile = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  //change the
  const managerProfile = await Manager.findById(user._id)
    .select(
      "name email companyId phoneNumber managerId managerProfile department domain location role createdAt updatedAt"
    )
    .populate({
      path: "companyId",
      select: "companyName  image.url",
    });
  if (!managerProfile) {
    return next(new ErrorHandler("Manager profile not found", 404));
  }

  res.status(200).json({
    success: true,
    managerProfile,
  });
});

export const updateManagerProfile = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  let { name, email, department, location, phoneNumber } = req.body;
  const managerId = user._id;
  let imagePath;

  name = name?.trim() || "";
  email = email?.trim().toLowerCase() || "";
  department = department?.trim() || "";
  location = location?.trim() || "";
  phoneNumber = phoneNumber?.trim() || "";

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return next(new ErrorHandler("Invalid email address", 400));
  }
  if (phoneNumber && !/^[6-9]\d{9}$/.test(phoneNumber)) {
    return next(new ErrorHandler("Invalid 10-digit phone number", 400));
  }
  if (
    name === "" &&
    email === "" &&
    department === "" &&
    location === "" &&
    phoneNumber === "" &&
    !req.file
  ) {
    return next(
      new ErrorHandler(
        "At least one field or profile image must be provided",
        400
      )
    );
  }

  try {
    const manager = await Manager.findById(managerId).select(
      "-password -refreshToken -managerId -googleAuth -role"
    );
    if (!manager) {
      if (req.file) fs.unlinkSync(req.file.path);
      return next(new ErrorHandler("Manager not found", 404));
    }

    if (req.file) {
      imagePath = req.file.path;
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "manager_profiles",
        width: 300,
        crop: "scale",
      });
      manager.managerProfile = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    if (name) manager.name = name;
    if (email) manager.email = email;
    if (department) manager.department = department;
    if (location) manager.location = location;
    if (phoneNumber) manager.phoneNumber = phoneNumber;

    await manager.save();

    res.status(200).json({
      success: true,
      message: "Manager profile updated successfully",
      manager,
    });
  } catch (err) {
    return next(new ErrorHandler(err.message || "Something went wrong", 500));
  } finally {
    if (imagePath) {
      fs.unlink(
        imagePath,
        (e) => e && console.error("Temp file delete error:", e.message)
      );
    }
  }
});

// manager onbaording function:-

export const ManagerJobInfo = CatchAsyncError(async (req, res, next) => {
  const { jobInfo } = req.body;

  try {
    if (!jobInfo) {
      return next(new ErrorHandler("Job information is required", 400));
    }

    const {
      employeeId,
      designation,
      department,
      joiningDate,
      email,
      name,
      workLocation,
    } = jobInfo;

    if (
      !employeeId ||
      typeof employeeId !== "string" ||
      employeeId.trim().length === 0
    ) {
      return next(new ErrorHandler("Employee ID is required", 400));
    }

    if (!name || name.trim().length < 2 || name.trim().length > 100) {
      return next(
        new ErrorHandler("Name must be between 2 and 100 characters", 400)
      );
    }

    if (
      !designation ||
      !department ||
      !joiningDate ||
      !workLocation ||
      !email
    ) {
      return next(new ErrorHandler("All fields are required", 400));
    }

    const emailRegex = /.+@.+\..+/;
    if (!emailRegex.test(email)) {
      return next(new ErrorHandler("Invalid email format", 400));
    }

    console.log("fine here");
    const existing = await Onboarding.findOne({ "jobInfo.email": email });
    if (existing) {
      return next(
        new ErrorHandler("Onboarding already initiated for this email", 400)
      );
    }

    const uniqueToken = crypto.randomBytes(32).toString("hex");

    const onboarding = await Onboarding.create({
      companyId: req.user.companyId,
      managerId: req.user._id,
      jobInfo: {
        name,
        email,
        employeeId,
        designation,
        department,
        joiningDate,

        workLocation,
      },
      status: "pending_from_employee",
      uniqueToken,
      stepsCompleted: 0,
    });

    const onboardingLink = `https://bgtpeople.codexuslabs.com/employee-onboarding/${uniqueToken}`;

    const emailData = {
      name,
      onboardingLink,
      employeeId,
    };

    await sendMail({
      email,
      subject: "Complete your onboarding",
      template: "onboarding-email.ejs",
      data: emailData,
    });

    res.status(201).json({
      message: "Step 1 completed. Mail sent to employee.",
      onboardingId: onboarding._id,
      onboardingLink,
    });
  } catch (error) {
    console.log(error);
  }
});

export const pendingEmployeeInfo = CatchAsyncError(async (req, res, next) => {
  const managerId = req.user._id;
  const companyId = req.user.companyId;

  const completedData = await Onboarding.find({
    status: "pending_from_employee",
    managerId,
    companyId,
  });

  if (!completedData || completedData.length === 0) {
    return next(new ErrorHandler("No completed onboarding found", 404));
  }

  const filteredData = completedData.map((employee) => {
    return {
      jobInfo: {
        employeeId: employee.jobInfo.employeeId,
        name: employee.jobInfo.name,
        email: employee.jobInfo.email,
        designation: employee.jobInfo.designation,
        department: employee.jobInfo.department,
        joiningDate: employee.jobInfo.joiningDate,
        baseSalary: employee.jobInfo.baseSalary,
        workLocation: employee.jobInfo.workLocation,
      },
      personalInfo: {
        birthDate: employee.personalInfo.birthDate,
        gender: employee.personalInfo.gender,
      },
      addressInfo: {
        streetAddress: employee.addressInfo.streetAddress,
        city: employee.addressInfo.city,
        state: employee.addressInfo.state,
        pincode: employee.addressInfo.pincode,
      },
      emergencyContact: {
        name: employee.emergencyContact.name,
        phone: employee.emergencyContact.phone,
      },
      documents: {
        certificates: employee.documents.certificates,
        govtId: employee.documents.govtId,
        offerLetter: employee.documents.offerLetter,
        resume: employee.documents.resume,
      },
      payrollInfo: {
        otherBenefits: employee.payrollInfo.otherBenefits,
      },
      _id: employee._id,
      status: employee.status,
      stepsCompleted: employee.stepsCompleted,
      employeeFormCompleted: employee.employeeFormCompleted,
      managerFormCompleted: employee.managerFormCompleted,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
    };
  });

  res.status(200).json({ success: true, data: filteredData });
});

export const completedFromEmployeeInfo = CatchAsyncError(
  async (req, res, next) => {
    const managerId = req.user._id;
    const companyId = req.user.companyId;

    const completedData = await Onboarding.find({
      status: "completed_from_employee",

      managerId: managerId,
      companyId: companyId,
    });

    if (!completedData || completedData.length === 0) {
      return next(new ErrorHandler("No completed onboarding found", 404));
    }
    const filteredData = completedData.map((employee) => {
      return {
        jobInfo: {
          employeeId: employee.jobInfo.employeeId,
          name: employee.jobInfo.name,
          email: employee.jobInfo.email,
          designation: employee.jobInfo.designation,
          department: employee.jobInfo.department,
          joiningDate: employee.jobInfo.joiningDate,
          baseSalary: employee.jobInfo.baseSalary,
          workLocation: employee.jobInfo.workLocation,
        },
        personalInfo: {
          birthDate: employee.personalInfo.birthDate,
          gender: employee.personalInfo.gender,
        },
        addressInfo: {
          streetAddress: employee.addressInfo.streetAddress,
          city: employee.addressInfo.city,
          state: employee.addressInfo.state,
          pincode: employee.addressInfo.pincode,
        },
        emergencyContact: {
          name: employee.emergencyContact.name,
          phone: employee.emergencyContact.phone,
        },
        documents: {
          certificates: employee.documents.certificates,
          govtId: employee.documents.govtId,
          offerLetter: employee.documents.offerLetter,
          resume: employee.documents.resume,
        },
        payrollInfo: {
          otherBenefits: employee.payrollInfo.otherBenefits,
        },
        _id: employee._id,
        status: employee.status,
        stepsCompleted: employee.stepsCompleted,
        employeeFormCompleted: employee.employeeFormCompleted,
        managerFormCompleted: employee.managerFormCompleted,
        createdAt: employee.createdAt,
        updatedAt: employee.updatedAt,
      };
    });
    res.status(200).json({ success: true, data: filteredData });
  }
);

export const verifyEmployeeDetails = CatchAsyncError(async (req, res, next) => {
  const managerId = req.user._id;

  const onboarding = await Onboarding.findById(req.params.id);

  if (!onboarding) {
    return next(new ErrorHandler("Onboarding record not found", 404));
  }

  if (onboarding.managerId.toString() !== managerId.toString()) {
    return next(
      new ErrorHandler(
        "You are not authorized to view this employee's details",
        403
      )
    );
  }

  if (!onboarding.employeeFormCompleted) {
    return next(new ErrorHandler("Employee form not completed", 400));
  }

  const filteredOnboardingDetails = {
    personalInfo: {
      birthDate: onboarding.personalInfo.birthDate,
      gender: onboarding.personalInfo.gender,
    },
    jobInfo: {
      employeeId: onboarding.jobInfo.employeeId,
      name: onboarding.jobInfo.name,
      designation: onboarding.jobInfo.designation,
      department: onboarding.jobInfo.department,
      joiningDate: onboarding.jobInfo.joiningDate,
      baseSalary: onboarding.jobInfo.baseSalary,
      workLocation: onboarding.jobInfo.workLocation,
    },
    employeeDetails: {
      certificates: onboarding.documents.certificates,
      govtId: onboarding.documents.govtId,
      offerLetter: onboarding.documents.offerLetter,
      resume: onboarding.documents.resume,
    },
  };

  res.status(200).json({
    message: "Employee details fetched successfully for verification",
    onboardingDetails: filteredOnboardingDetails,
  });
});

export const sendWelcomeMail = CatchAsyncError(async (req, res, next) => {
  let employee = req.body;

  const emailData = {
    name: employee.jobInfo.name,
    employeeId: employee.jobInfo.employeeId,
  };

  await sendMail({
    email: employee.jobInfo.email,
    subject: "welcome to the bgt people",
    template: "welcome-email.ejs",
    data: emailData,
  });

  res.status(200).json({
    message: "Step 5 completed.Welcome Mail sent to employee.",
  });
});

export const finalizePayroll = CatchAsyncError(async (req, res, next) => {
  const { onboardingId, payrollInfo } = req.body;

  let onboarding;
  try {
    onboarding = await Onboarding.findById(onboardingId);
  } catch (error) {
    console.log("onboarding cant find");
  }

  if (!onboarding) {
    return next(new ErrorHandler("Onboarding record not found", 404));
  }

  if (onboarding.status !== "completed_from_employee") {
    return next(new ErrorHandler("Employee form is not completed", 400));
  }

  if (payrollInfo.salary !== undefined && payrollInfo.salary < 0) {
    return next(new ErrorHandler("Salary cannot be negative", 400));
  }

  if (!payrollInfo.accountNumber) {
    return next(new ErrorHandler("Account number is required", 400));
  }
  if (!payrollInfo.ifscCode) {
    return next(new ErrorHandler("IFSC code is required", 400));
  }

  if (payrollInfo.taxNumber && !payrollInfo.taxNumber) {
    return next(new ErrorHandler("Tax number is required", 400));
  }

  if (
    payrollInfo.healthInsurancePlan &&
    typeof payrollInfo.healthInsurancePlan !== "string"
  ) {
    return next(
      new ErrorHandler("Health insurance plan should be a valid string", 400)
    );
  }

  if (
    payrollInfo.retirementPlan &&
    typeof payrollInfo.retirementPlan !== "string"
  ) {
    return next(
      new ErrorHandler("Retirement plan should be a valid string", 400)
    );
  }

  onboarding.payrollInfo = payrollInfo;
  const loginLink = `https://bgtpeople.codexuslabs.com/login?employeeId=${onboarding.jobInfo.employeeId}`;

  const emailData = {
    name: onboarding.jobInfo.name,
    loginLink,
    employeeId: onboarding.jobInfo.employeeId,
  };

  await sendMail({
    email: onboarding.jobInfo.email,
    subject: "Complete your login setup",
    template: "login-email.ejs",
    data: emailData,
  });

  onboarding.status = "completed_from_manager";
  onboarding.stepsCompleted = 6;

  await onboarding.save();

  res.status(200).json({
    message: "Step 5 completed. Payroll finalized.",
    onboardingDetails: onboarding,
  });
});

// manager side leave Request

export const decideLeaveRequest = CatchAsyncError(async (req, res, next) => {
  const { leaveId } = req.params;
  const { status } = req.body;
  const { _id: managerId, companyId, role } = req.user || {};

  if (role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  if (!["Approved", "Rejected"].includes(status)) {
    return next(
      new ErrorHandler("Invalid status. Must be Approved or Rejected", 400)
    );
  }

  const leaveRoot = await LeaveRequest.findOne({
    companyId,
    managerId,
    "leaveRequests._id": leaveId,
  }).populate({
    path: "employeeId",
    select: "jobInfo.name jobInfo.email leaveTaken",
    model: "Onboarding",
  });

  if (!leaveRoot) {
    return next(new ErrorHandler("Leave request not found", 404));
  }

  const entry = leaveRoot.leaveRequests.id(leaveId);
  if (!entry) {
    return next(new ErrorHandler("Leave request entry not found", 404));
  }

  if (entry.status !== "Pending") {
    return next(
      new ErrorHandler("Only pending leave requests can be updated", 400)
    );
  }

  // ✅ Always update the status first
  entry.status = status;

  // ✅ Update leaveTaken ONLY if Approved
  if (status === "Approved") {
    const onboardingDoc = await Onboarding.findById(leaveRoot.employeeId);

    if (!onboardingDoc) {
      return next(new ErrorHandler("Employee not found", 404));
    }

    const { leaveType, totalLeaveDays } = entry;

    // Ensure leaveTaken is initialized
    onboardingDoc.leaveTaken = onboardingDoc.leaveTaken || {};

    const currentLeave = Number(onboardingDoc.leaveTaken[leaveType]) || 0;
    const appliedLeaveDays = Number(totalLeaveDays) || 0;

    onboardingDoc.leaveTaken[leaveType] = currentLeave + appliedLeaveDays;
    onboardingDoc.markModified("leaveTaken");

    await onboardingDoc.save();
  }

  // ✅ Save updated leave request
  await leaveRoot.save();

  // ✅ Return response
  const { jobInfo } = leaveRoot.employeeId;
  const employee = { name: jobInfo.name, email: jobInfo.email };

  res.status(200).json({
    success: true,
    message: `Leave request ${status.toLowerCase()} successfully`,
    leave: {
      employee,
      updatedRequest: entry,
    },
  });
});

export const getAllEmployeesLeaves = CatchAsyncError(async (req, res, next) => {
  const { _id: managerId, companyId } = req.user;

  if (req.user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  const leaveDocs = await LeaveRequest.find({ managerId, companyId })
    .populate({
      path: "employeeId",
      select: "jobInfo.name jobInfo.email",
      model: "Onboarding",
    })
    .select("employeeId leaveRequests")
    .lean();

  if (!leaveDocs || leaveDocs.length === 0) {
    return next(new ErrorHandler("No leave requests found", 404));
  }

  const employeesLeaves = leaveDocs.map((doc) => {
    const {
      employeeId: {
        jobInfo: { name, email },
        _id,
      },
      leaveRequests,
    } = doc;

    return {
      employeeId: _id,
      name,
      email,
      leaves: leaveRequests.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      ),
    };
  });

  res.status(200).json({
    success: true,
    message: "Leave requests fetched successfully",
    data: employeesLeaves,
  });
});

// manager side attendance request

export const updateAttendanceStatusByManager = CatchAsyncError(
  async (req, res, next) => {
    const { user } = req;
    const { employeeId, date } = req.params;
    const { status, remarks } = req.body;

    if (user.role !== "manager") {
      return next(new ErrorHandler("Unauthorized access", 403));
    }

    if (!employeeId || !status || !date) {
      return next(
        new ErrorHandler("Employee ID, date, and status are required", 400)
      );
    }

    const employee = await Onboarding.findOne({
      _id: employeeId,
      companyId: user.companyId,
      managerId: user._id,
    });
    if (!employee) {
      return next(new ErrorHandler("Employee not found under your team", 404));
    }

    const attendanceDoc = await Attendance.findOne({
      employeeId,
      companyId: user.companyId,
      managerId: user._id,
    });
    if (!attendanceDoc) {
      return next(
        new ErrorHandler("Attendance record not found for this employee", 404)
      );
    }

    let entry = attendanceDoc.attendance.find((att) => att.date === date);
    if (!entry) {
      entry = {
        date,
        checkInCheckOut: [],
        workingHours: 0,
        remarks: remarks || "On Time",
        status,
      };
      attendanceDoc.attendance.push(entry);
    } else {
      entry.status = status;
      if (remarks) entry.remarks = remarks;
    }

    attendanceDoc.markModified("attendance");
    await attendanceDoc.save();

    // const message = `Your attendance for ${date} has been marked ${status}!`;
    // await createNotification(employeeId, message);
    // io.to(employeeId.toString()).emit("newNotification", { message });

    res.status(200).json({
      success: true,
      message: "Attendance status updated successfully by manager",
    });
  }
);
export const getAllEmployeesAttendance = CatchAsyncError(
  async (req, res, next) => {
    const { user } = req;

    if (user.role !== "manager") {
      return next(new ErrorHandler("Unauthorized access", 403));
    }

    const attendanceDocs = await Attendance.find({
      companyId: user.companyId,
      managerId: user._id,
    }).populate({
      path: "employeeId",
      select: "jobInfo.name jobInfo.email",
      model: "Onboarding",
    });

    if (!attendanceDocs.length) {
      return next(new ErrorHandler("No attendance records found", 404));
    }

    const teamAttendanceHistory = attendanceDocs.map((doc) => {
      if (!doc.employeeId) {
        return {
          employeeId: null,
          employeeName: "Unknown",
          employeeEmail: "Unknown",
          attendanceHistory: doc.attendance.map((att) => ({
            date: att.date,
            checkInCheckOut: att.checkInCheckOut,
            workingHours: att.workingHours,
            status: att.status,
            remarks: att.remarks,
          })),
        };
      }

      return {
        employeeId: doc.employeeId._id,
        employeeName: doc.employeeId.jobInfo?.name || "Unknown",
        employeeEmail: doc.employeeId.jobInfo?.email || "Unknown",
        attendanceHistory: doc.attendance.map((att) => ({
          date: att.date,
          checkInCheckOut: att.checkInCheckOut,
          workingHours: att.workingHours,
          status: att.status,
          remarks: att.remarks,
        })),
      };
    });

    res.status(200).json({
      success: true,
      teamAttendanceHistory,
    });
  }
);


// All Onboarded employee

export const getAllEmployees = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  const employees = await Onboarding.find(
    { companyId: user.companyId, managerId: user._id },
    {
      "jobInfo.name": 1,
      "jobInfo.email": 1,
      "jobInfo.designation": 1,
      "profileImage.url": 1,
    }
  );

  if (!employees || employees.length === 0) {
    return res.status(200).json({
      success: true,
      message: "No employee records found",
      count: 0,
      employees: [],
    });
  }

  const formattedEmployees = employees.map((emp) => ({
    name: emp.jobInfo?.name,
    email: emp.jobInfo?.email,
    designation: emp.jobInfo?.designation,
    id: emp._id,
    profileImage: emp.profileImage?.url || null,
  }));

  res.status(200).json({
    success: true,
    count: formattedEmployees.length,
    employees: formattedEmployees,
  });
});

export const getDashboardSummary = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  if (user.role !== "manager") {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  const totalEmployees = await Onboarding.countDocuments({
    companyId: user.companyId,
    managerId: user._id,
  });

  const pendingLeaveRequests = await LeaveRequest.countDocuments({
    status: "Pending",
    companyId: user.companyId,
    managerId: user._id,
  });

  res.status(200).json({
    success: true,
    totalEmployees,
    pendingLeaveRequests,
  });
});

export const createPayroll = CatchAsyncError(async (req, res) => {
  try {
    const { employeeName, payPeriod, basic, hra, bonus, deductions } = req.body;
    const managerId = req.user._id;
    const companyId = req.user.companyId;

    const employee = await Onboarding.findOne({
      "jobInfo.name": employeeName,
      managerId: managerId,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found under this manager",
      });
    }

    const newPayroll = new payrollModal({
      employeeId: employee._id,
      managerId: managerId,
      companyId: companyId,
      payPeriod: new Date(payPeriod),
      basic,
      hra,
      bonus,
      deductions,
    });

    await newPayroll.save();

    return res.status(201).json({
      success: true,
      message: "Payroll created successfully by manager",
      data: newPayroll,
    });
  } catch (error) {
    console.error("Error in payroll creation:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error while creating payroll" });
  }
});

export const deletePayroll = CatchAsyncError(async (req, res) => {
  try {
    const { payrollId } = req.params;
    const managerId = req.user._id;
    const companyId = req.user.companyId;

    const payroll = await payrollModal.findOne({
      _id: payrollId,
      managerId: managerId,
      companyId: companyId,
    });

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll not found or Unauthorized access",
      });
    }

    await payroll.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Payroll deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleting payroll:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting payroll",
    });
  }
});

export const getAllEmployeePayrolls = CatchAsyncError(
  async (req, res, next) => {
    const managerId = req.user._id;
    const companyId = req.user.companyId;
    if (!managerId || !companyId) {
      return next(new ErrorHandler("Unauthorized access", 403));
    }

    const payrolls = await payrollModal
      .find({ companyId: companyId })
      .populate({
        path: "employeeId",
        select: "jobInfo.name jobInfo.employeeId jobInfo.designation",
      })
      .populate({
        path: "managerId",
        select: "name role",
      })
      .sort({ payPeriod: -1 });

    const groupedPayrolls = payrolls.reduce((acc, payroll) => {
      const employeeId = payroll.employeeId.jobInfo.employeeId;
      const employeeName = payroll.employeeId.jobInfo.name;

      if (!acc[employeeId]) {
        acc[employeeId] = {
          employeeId: employeeId,
          employeeName: employeeName,
          payrolls: [],
        };
      }

      acc[employeeId].payrolls.push({
        payrollId: payroll._id,
        payPeriod: payroll.payPeriod,
        finalSalary: payroll.finalSalary,
      });

      return acc;
    }, {});

    const responsePayload = Object.values(groupedPayrolls);

    res.status(200).json({
      message: "All employee payrolls fetched successfully",
      total: responsePayload.length,
      data: responsePayload,
    });
  }
);

export const changePasswordManager = CatchAsyncError(async (req, res, next) => {
  const managerId = req.user._id;
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return next(new ErrorHandler("All fields are required", 400));
  }

  if (newPassword !== confirmNewPassword) {
    return next(new ErrorHandler("New passwords do not match", 400));
  }

  const strongPasswordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%?&#])[A-Za-z\d@$!%?&#]{8,}$/;

  if (!strongPasswordRegex.test(newPassword)) {
    return next(
      new ErrorHandler(
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
        400
      )
    );
  }

  const manager = await Manager.findById(managerId);
  if (!manager) {
    return next(new ErrorHandler("Manager not found", 404));
  }

  const isPasswordCorrect = await manager.isPasswordCorrect(currentPassword);
  if (!isPasswordCorrect) {
    return next(new ErrorHandler("Current password is incorrect", 401));
  }

  manager.password = newPassword;
  await manager.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
});

export const employeeDetails = CatchAsyncError(async (req, res, next) => {
  const { id } = req.params;

  try {
    const user = await Onboarding.findById(id)
      .populate(
        "reportingTo",
        "jobInfo.name jobInfo.designation jobInfo.department jobInfo.employeeId jobInfo.email profileImage "
      )
      .populate(
        "reportingBy",
        "jobInfo.name jobInfo.designation jobInfo.department jobInfo.employeeId jobInfo.email profileImage"
      );

    if (!user) {
      return next(new ErrorHandler("Employee not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Employee details fetched successfully",
      data: {
        name: user.jobInfo.name,
        email: user.jobInfo.email,
        employeeId: user.jobInfo.employeeId,
        designation: user.jobInfo.designation,
        department: user.jobInfo.department,
        joiningDate: user.jobInfo.joiningDate,
        workLocation: user.jobInfo.workLocation,
        profileImage: user.profileImage?.url || null,
        dateOfBirth: user.personalInfo?.birthDate || null,
        gender: user.personalInfo.gender || null,
        phoneNumber: user.personalInfo?.phoneNumber || null,
        streetAddress: user.addressInfo?.streetAddress || null,
        city: user.addressInfo?.city || null,
        state: user.addressInfo?.state || null,
        pincode: user.addressInfo?.pincode || null,
        emergencyContactName: user.emergencyContact?.name || null,
        emergencyContactPhone: user.emergencyContact?.phone || null,
        leaveTaken: user.leaveTaken,
        leaveBalances: user.leaveBalances,

        reportingTO: user.reportingTo
          ? {
              _id: user.reportingTo._id,
              name: user.reportingTo.jobInfo.name,
              email: user.reportingTo.jobInfo.email,
              employeeId: user.reportingTo.jobInfo.employeeId,
              designation: user.reportingTo.jobInfo.designation,
              department: user.reportingTo.jobInfo.department,
              profileImage: user.reportingTo.profileImage?.url || null,
            }
          : null,

        reportingBy:
          user.reportingBy?.map((emp) => ({
            _id: emp._id,
            name: emp.jobInfo.name,
            designation: emp.jobInfo.designation,
            employeeId: emp.jobInfo.employeeId,
            email: emp.jobInfo.email,
            department: emp.jobInfo.department,
            profileImage: emp.profileImage?.url || null,
          })) || [],
      },
    });
  } catch (error) {
    console.error("Error fetching employee details:", error);
    return next(new ErrorHandler("Error fetching employee details", 500));
  }
});

export const updateTeamStructure = CatchAsyncError(async (req, res, next) => {
  const { employeeId, reportingToId, reportingByIds } = req.body;

  try {
    if (!employeeId) {
      return next(new ErrorHandler("Employee ID is required", 400));
    }

    // Validate existence of employee
    const employee = await Onboarding.findById(employeeId);
    if (!employee) {
      return next(new ErrorHandler("Employee not found", 404));
    }

    // Update the fields
    employee.reportingTo = reportingToId || null;
    employee.reportingBy = reportingByIds || [];

    await employee.save();

    // Loop through each reportingBy employee and set their reportingTo to this employee
    if (Array.isArray(reportingByIds)) {
      for (const teamMemberId of reportingByIds) {
        const teamMember = await Onboarding.findById(teamMemberId);
        if (teamMember) {
          // Avoid circular reference
          if (teamMember._id.toString() !== employeeId) {
            teamMember.reportingTo = employeeId;
            await teamMember.save();
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message: "Team structure updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating team structure",
    });
  }
});
