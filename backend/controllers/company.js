import { io } from "../index.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Admin from "../models/adminModal.js";
import Attendance from "../models/attendanceModal.js";
import { LeaveRequest } from "../models/leaveRequestModal.js";
import Onboarding from "../models/onboardingModal.js";
import payrollModal from "../models/payrollModal.js";
import planModel from "../models/planModel.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import fs from "fs";
import { sendMail } from "../utils/sendMail.js";
import Manager from "../models/managerModal.js";
import moment from "moment";
import jwt from "jsonwebtoken";
import ManagerAttendance from "../models/managerAttendanceModel.js";
import mongoose from "mongoose";
import LoginLog from "../models/loginLogModal.js";
import dayjs from "dayjs";

const generateRandomDigits = (length = 4) => {
  return Math.floor(1000 + Math.random() * 9000)
    .toString()
    .slice(0, length);
};

export const generateId = CatchAsyncError(async (req, res, next) => {
  let { companyId, modelName } = req.currentUser;

  if (!companyId && modelName === "Admin") {
    const adminDoc = await Admin.findById(req.admin._id).select("companyId");
    if (!adminDoc || !adminDoc.companyId) {
      return next(new ErrorHandler("Company ID not found for Admin", 404));
    }
    companyId = adminDoc.companyId;
  }

  if (!companyId || !modelName) {
    return next(new ErrorHandler("Missing company or user role info", 400));
  }

  const company = await Admin.findById(companyId).select("name");
  if (!company) {
    return next(new ErrorHandler("Company not found", 404));
  }

  const companyPrefix = company.name.slice(0, 3).toUpperCase();

  let rolePrefix;
  let lookupModel;
  let lookupField;

  if (modelName === "Admin") {
    rolePrefix = "MGR";
    lookupModel = Manager;
    lookupField = "managerId";
  } else if (modelName === "Manager") {
    rolePrefix = "EMP";
    lookupModel = Onboarding;
    lookupField = "jobInfo.employeeId";
  } else {
    return next(new ErrorHandler("Invalid modelName provided", 400));
  }

  const basePrefix = `${companyPrefix}${rolePrefix}`;

  let uniqueId;
  let isUnique = false;
  const MAX_ATTEMPTS = 10;
  let attempts = 0;

  while (!isUnique && attempts < MAX_ATTEMPTS) {
    const randomPart = generateRandomDigits();
    uniqueId = `${basePrefix}${randomPart}`;

    const exists = await lookupModel.findOne({
      [lookupField]: uniqueId,
    });

    if (!exists) isUnique = true;
    attempts++;
  }

  if (!isUnique) {
    return next(
      new ErrorHandler("Failed to generate unique ID. Please try again.", 500)
    );
  }

  return res.status(200).json({
    success: true,
    id: uniqueId,
    prefixUsed: basePrefix,
  });
});

export const onboardManager = CatchAsyncError(async (req, res, next) => {
  const {
    name,
    email,
    phoneNumber,
    department,
    domain,
    password,
    confirmPassword,
    managerId,
    location,
  } = req.body;

  if (!name) return next(new ErrorHandler("Name is required", 400));
  if (!email) return next(new ErrorHandler("Email is required", 400));
  if (!phoneNumber)
    return next(new ErrorHandler("Phone number is required", 400));
  if (!department) return next(new ErrorHandler("Department is required", 400));
  if (!domain) return next(new ErrorHandler("Domain is required", 400));
  if (!password) return next(new ErrorHandler("Password is required", 400));
  if (!confirmPassword)
    return next(new ErrorHandler("Confirm password is required", 400));
  if (password !== confirmPassword)
    return next(new ErrorHandler("Passwords do not match", 400));
  if (!managerId) return next(new ErrorHandler("Manager ID is required", 400));
  if (!location) return next(new ErrorHandler("Location is required", 400));

  const existingEmail = await Manager.findOne({ email });
  if (existingEmail) return next(new ErrorHandler("Email already in use", 400));

  const existingPhone = await Manager.findOne({ phoneNumber });
  if (existingPhone)
    return next(new ErrorHandler("Phone number already in use", 400));

  const existingManagerId = await Manager.findOne({ managerId });
  if (existingManagerId)
    return next(new ErrorHandler("Manager ID already exists", 400));

  const manager = new Manager({
    name,
    email,
    phoneNumber,
    department,
    domain,
    password,
    managerId,
    location,
    companyId: req.admin._id,
  });

  await manager.save();

  const managerData = manager.toObject();
  delete managerData.password;
  delete managerData.managerId;

  const onboardingLink = `${process.env.FRONTEND_URL}/manager-login`;

  const emailData = {
    name: manager.name,
    onboardingLink,
    managerId,
    password,
    companyName: req.admin.name,
  };

  await sendMail({
    email: manager.email,
    subject: "Welcome to the Team! Login to your account",
    template: "manager-onboarding.ejs",
    data: emailData,
  });

  return res.status(201).json({
    success: true,
    message: "Manager onboarded successfully",
    manager: managerData,
  });
});

const generateAlphaNumericOTP = (length = 8) => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return otp;
};

export const updateCompanyProfile = CatchAsyncError(async (req, res, next) => {
  const adminId = req.admin._id;
  const { name, email, industry, address, contact, website, state, city, pin } =
    req.body;

  const sanitize = (val) => (val ? val.trim() : "");

  const fieldsToUpdate = {
    name: sanitize(name),
    email: sanitize(email),
    industry: sanitize(industry),
    address: sanitize(address),
    contact: sanitize(contact),
    website: sanitize(website),
    state: sanitize(state),
    city: sanitize(city),
    pin: sanitize(pin),
  };

  const requiredFields = ["name", "industry", "address", "contact", "website"];
  for (let field of requiredFields) {
    if (!fieldsToUpdate[field]) {
      return next(new ErrorHandler(`${field} is required`, 400));
    }
  }

  if (!/^[0-9]{10}$/.test(fieldsToUpdate.contact)) {
    return next(new ErrorHandler("Contact must be a 10-digit number", 400));
  }

  if (!/^https?:\/\/.+\..+/.test(fieldsToUpdate.website)) {
    return next(new ErrorHandler("Invalid website URL", 400));
  }

  if (fieldsToUpdate.pin && !/^[0-9]{6}$/.test(fieldsToUpdate.pin)) {
    return next(new ErrorHandler("PIN must be a 6-digit number", 400));
  }

  const admin = await Admin.findById(adminId).select("-refreshToken -password");
  if (!admin) {
    return next(new ErrorHandler("Admin not found", 404));
  }

  const isEmailChanging =
    fieldsToUpdate.email && fieldsToUpdate.email !== admin.email;

  let imagePath;

  try {
    if (req.file) {
      imagePath = req.file.path;

      if (admin.image?.public_id) {
        await cloudinary.uploader.destroy(admin.image.public_id);
      }

      const result = await cloudinary.uploader.upload(imagePath, {
        folder: "admin_profiles",
        width: 300,
        crop: "scale",
      });

      admin.image = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    Object.keys(fieldsToUpdate).forEach((key) => {
      if (key !== "email") {
        admin[key] = fieldsToUpdate[key];
      }
    });

    await admin.save();

    if (isEmailChanging) {
      const otp = generateAlphaNumericOTP();

      const emailVerifyToken = jwt.sign(
        {
          email: fieldsToUpdate.email,
          otp,
        },
        process.env.JWT_SECRET,
        { expiresIn: "10m" }
      );

      await sendMail({
        email: fieldsToUpdate.email,
        subject: "Verify Your Email Change",
        template: "activation-mail.ejs",
        data: {
          user: { name: admin.name },
          activationCode: otp,
        },
      });

      res.cookie("email_verify_token", emailVerifyToken, {
        httpOnly: true,
        secure: process.env.PRODUCTION === "true",
        maxAge: 10 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        message: `OTP sent to ${fieldsToUpdate.email}. Please verify before updating email.`,
        otpSent: true,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      admin,
    });
  } catch (err) {
    return next(new ErrorHandler(err.message || "Something went wrong", 500));
  } finally {
    if (imagePath) {
      fs.unlink(imagePath, (err) => {
        if (err) console.error("Temp image deletion failed:", err.message);
        else console.log("Temp image deleted:", imagePath);
      });
    }
  }
});

export const verifyEmailOtp = CatchAsyncError(async (req, res, next) => {
  const { otp } = req.body;
  const token = req.cookies.email_verify_token;

  if (!token) {
    return next(new ErrorHandler("OTP token missing. Request a new OTP.", 400));
  }

  if (!otp || typeof otp !== "string") {
    return next(new ErrorHandler("OTP is required and must be a string", 400));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new ErrorHandler("OTP token is invalid or expired", 401));
  }

  const { email, otp: storedOtp } = decoded;

  if (storedOtp !== otp) {
    return next(new ErrorHandler("Invalid OTP", 400));
  }

  const adminId = req.admin._id;
  const admin = await Admin.findById(adminId);

  if (!admin) {
    return next(new ErrorHandler("Admin not found", 404));
  }

  admin.email = email;
  await admin.save();

  res.clearCookie("email_verify_token");

  return res.status(200).json({
    success: true,
    message: "Email updated successfully",
    updatedEmail: admin.email,
  });
});

export const getCompanyProfile = CatchAsyncError(async (req, res, next) => {
  const adminId = req.admin._id;

  try {
    const admin = await Admin.findById(adminId).select(
      "-password -refreshToken"
    );

    if (!admin) {
      return next(new ErrorHandler("Admin not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      admin,
    });
  } catch (error) {
    next(error);
  }
});

export const getCompanyDashboardSummary = CatchAsyncError(
  async (req, res, next) => {
    const companyId = req.admin.companyId;

    if (!companyId) {
      return next(new ErrorHandler("Company ID is required", 400));
    }

    const totalEmployees = await Onboarding.countDocuments({ companyId });

    const totalManagers = await Manager.countDocuments({ companyId });

    const totalAttendance = await Attendance.aggregate([
      { $match: { companyId } },
      { $group: { _id: "$employeeId", totalAttendance: { $sum: 1 } } },
    ]);
    const totalAttendanceRate = totalEmployees
      ? (totalAttendance.length / totalEmployees) * 100
      : 0;

    const pendingLeaveRequests = await LeaveRequest.countDocuments({
      companyId,
      status: "Pending",
    });

    res.status(200).json({
      success: true,
      totalEmployees,
      totalManagers,
      totalAttendanceRate: totalAttendanceRate.toFixed(2),
      pendingLeaveRequests,
    });
  }
);

export const getManagerAndEmployeeDetails = CatchAsyncError(
  async (req, res, next) => {
    const companyId = req.admin.companyId;

    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;

    const search = req.query.search?.trim() || "";

    const searchFilter = {
      companyId,
      ...(search && {
        name: { $regex: search, $options: "i" },
      }),
    };

    const totalManagers = await Manager.countDocuments(searchFilter);
    if (totalManagers === 0) {
      return next(new ErrorHandler("No managers found", 404));
    }

    const managers = await Manager.find(searchFilter)
      .skip(skip)
      .limit(limit)
      .select("name email department")
      .lean();

    const data = await Promise.all(
      managers.map(async (mgr) => {
        const [empCount, leaveCount] = await Promise.all([
          Onboarding.countDocuments({ companyId, managerId: mgr._id }),
          LeaveRequest.countDocuments({ companyId, managerId: mgr._id }),
        ]);

        const attendanceAgg = await Attendance.aggregate([
          { $match: { companyId, managerId: mgr._id } },
          { $unwind: "$attendance" },
          {
            $group: {
              _id: "$employeeId",
              daysPresent: {
                $sum: {
                  $cond: [{ $gt: ["$attendance.checkInCheckOut", []] }, 1, 0],
                },
              },
              totalDays: { $sum: 1 },
            },
          },
          {
            $project: {
              rate: {
                $multiply: [{ $divide: ["$daysPresent", "$totalDays"] }, 100],
              },
            },
          },
        ]);

        const avgRate =
          attendanceAgg.length > 0
            ? (
                attendanceAgg.reduce((sum, a) => sum + a.rate, 0) /
                attendanceAgg.length
              ).toFixed(2)
            : "0.00";

        return {
          manager: {
            id: mgr._id,
            name: mgr.name,
            email: mgr.email,
            department: mgr.department,
          },
          employeeCount: empCount,
          leaveRequestCount: leaveCount,
          averageAttendanceRate: avgRate + "%",
        };
      })
    );

    const totalPages = Math.ceil(totalManagers / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages,
        totalManagers,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      data,
    });
  }
);

export const getAllEmployeeDetailsWithManager = CatchAsyncError(
  async (req, res, next) => {
    const companyId = req.admin.companyId;

    const page = parseInt(req.query.page) || 1;
    const limit = 3;
    const skip = (page - 1) * limit;

    const { managerName, department } = req.query;

    const query = { companyId };

    if (department) {
      query["jobInfo.department"] = { $regex: department, $options: "i" };
    }

    let onboardingQuery = Onboarding.find(query)
      .populate({ path: "managerId", select: "name" })
      .select("jobInfo.name jobInfo.email jobInfo.department status managerId")
      .lean();

    const allMatchedEmployees = await onboardingQuery;

    let filteredEmployees = allMatchedEmployees;
    if (managerName) {
      filteredEmployees = allMatchedEmployees.filter((emp) =>
        emp.managerId?.name?.toLowerCase().includes(managerName.toLowerCase())
      );
    }

    const totalEmployees = filteredEmployees.length;

    const paginatedEmployees = filteredEmployees.slice(skip, skip + limit);

    const formatted = paginatedEmployees.map((emp) => ({
      employeeName: emp.jobInfo?.name || "N/A",
      employeeEmail: emp.jobInfo?.email || "N/A",
      employeeDepartment: emp.jobInfo?.department || "N/A",
      status: emp.status || "N/A",
      onboardedByManager: emp.managerId?.name || "N/A",
    }));

    const totalPages = Math.ceil(totalEmployees / limit);

    res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages,
        totalEmployees,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      data: formatted,
    });
  }
);

export const getCompanyMonthlyAttendanceReport = CatchAsyncError(
  async (req, res) => {
    const companyId = req.admin.companyId;

    const startDate = moment().startOf("month").toDate();
    const endDate = moment().endOf("month").toDate();

    const leaveRequestsRaw = await LeaveRequest.aggregate([
      {
        $match: {
          companyId,
        },
      },
      {
        $unwind: "$leaveRequests",
      },
      {
        $match: {
          "leaveRequests.fromDate": { $gte: startDate, $lte: endDate },
          "leaveRequests.status": { $ne: "Cancelled" },
        },
      },
      {
        $lookup: {
          from: "onboardings",
          localField: "employeeId",
          foreignField: "_id",
          as: "employee",
        },
      },
      {
        $unwind: "$employee",
      },
      {
        $project: {
          name: "$employee.jobInfo.name",
          reason: "$leaveRequests.reason",
          fromDate: "$leaveRequests.fromDate",
          toDate: "$leaveRequests.toDate",
        },
      },
    ]);

    const totalLeaveRequests = leaveRequestsRaw.length;

    const employees = await Onboarding.find({ companyId }).select(
      "jobInfo.department"
    );

    const employeeMap = {};
    employees.forEach((emp) => {
      employeeMap[emp._id.toString()] = emp.jobInfo?.department || "Unknown";
    });

    const attendanceData = await Attendance.find({
      companyId,
      "attendance.date": {
        $gte: moment(startDate).format("YYYY-MM-DD"),
        $lte: moment(endDate).format("YYYY-MM-DD"),
      },
    });

    let totalLateEntries = 0;
    let totalAbsents = 0;

    const departmentAttendance = {};

    attendanceData.forEach((record) => {
      const employeeId = record.employeeId.toString();
      const department = employeeMap[employeeId] || "Unknown";

      record.attendance.forEach((entry) => {
        const date = moment(entry.date).toDate();
        if (date >= startDate && date <= endDate) {
          if (entry.remarks === "late Login") totalLateEntries++;
          if (entry.status === "absent") totalAbsents++;

          if (!departmentAttendance[department]) {
            departmentAttendance[department] = { present: 0, absent: 0 };
          }

          if (entry.status === "present") {
            departmentAttendance[department].present++;
          } else if (entry.status === "absent") {
            departmentAttendance[department].absent++;
          }
        }
      });
    });

    const departmentWiseAttendance = Object.entries(departmentAttendance).map(
      ([department, stats]) => ({
        department,
        present: stats.present,
        absent: stats.absent,
      })
    );

    res.status(200).json({
      success: true,
      data: {
        totalLeaveRequests,
        leaveRequests: leaveRequestsRaw,
        totalLateEntries,
        totalAbsents,
        departmentWiseAttendance,
      },
    });
  }
);

export const changePasswordCompany = CatchAsyncError(async (req, res, next) => {
  const adminId = req.admin._id;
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

  const admin = await Admin.findById(adminId);
  if (!admin) {
    return next(new ErrorHandler("Admin not found", 404));
  }

  const isPasswordCorrect = await admin.isPasswordCorrect(currentPassword);
  if (!isPasswordCorrect) {
    return next(new ErrorHandler("Current password is incorrect", 401));
  }

  admin.password = newPassword;
  await admin.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
});

export const getAllPayrollsForCompany = CatchAsyncError(
  async (req, res, next) => {
    const companyId = req.admin.companyId;

    const payrolls = await payrollModal
      .find({ companyId })
      .populate({
        path: "employeeId",
        select: "jobInfo.name jobInfo.department",
      })
      .populate({
        path: "managerId",
        select: "name",
      })
      .select("-createdAt -updatedAt");

    if (!payrolls) {
      return next(new ErrorHandler("No payrolls found for your company", 404));
    }

    if (payrolls.length == 0) {
      res.json({
        success: true,
        message: "No payrolls data found for your company",
        count: 0,
      });
    }

    const totalFinalSalary = payrolls.reduce(
      (sum, payroll) => sum + (payroll.finalSalary || 0),
      0
    );

    res.status(200).json({
      success: true,
      count: payrolls.length,
      totalFinalSalary,
      data: payrolls,
    });
  }
);

export const updateLeavePolicy = CatchAsyncError(async (req, res) => {
  try {
    const { sick, casual, personal } = req.body;
    const adminId = req.admin._id;

    if (
      (sick !== undefined && typeof sick !== "number") ||
      (casual !== undefined && typeof casual !== "number") ||
      (personal !== undefined && typeof personal !== "number")
    ) {
      return res
        .status(400)
        .json({ message: "Leave balances must be numbers" });
    }

    const updateFields = {};
    if (sick !== undefined) updateFields["leavePolicy.sick"] = sick;
    if (casual !== undefined) updateFields["leavePolicy.casual"] = casual;
    if (personal !== undefined) updateFields["leavePolicy.personal"] = personal;

    const updatedAdmin = await Admin.findByIdAndUpdate(
      adminId,
      { $set: updateFields },
      { new: true }
    ).select("leavePolicy");

    if (!updatedAdmin) {
      return res.status(404).json({ message: "Company admin not found" });
    }

    // ✅ Bulk update all managers under this company
    await Manager.updateMany(
      { companyId: adminId },
      {
        $set: {
          "leaveBalances.sick": sick,
          "leaveBalances.casual": casual,
          "leaveBalances.personal": personal,
        },
      }
    );

    // ✅ Bulk update all employees under this company
    await Onboarding.updateMany(
      { companyId: adminId },
      {
        $set: {
          "leaveBalances.sick": sick,
          "leaveBalances.casual": casual,
          "leaveBalances.personal": personal,
        },
      }
    );

    res.json({
      message:
        "Leave policy updated successfully across company, managers, and employees",
      leavePolicy: updatedAdmin.leavePolicy,
    });
  } catch (error) {
    console.error("Error updating leave policy:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export const getAllUsers = CatchAsyncError(async (req, res, next) => {
  try {
    const admins = await Admin.find().select("name email role status");
    const adminUsers = admins.map((admin) => ({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      status: admin.status,
      companyName: admin.name,
      userType: "Admin",
    }));

    const managers = await Manager.find()
      .select("name email role status companyId")
      .populate({
        path: "companyId",
        model: "Admin",
        select: "name",
      });

    const managerUsers = managers.map((manager) => ({
      _id: manager._id,
      name: manager.name,
      email: manager.email,
      role: manager.role,
      status: manager.status,
      companyName: manager?.companyId?.name || "N/A",
      userType: "Manager",
    }));

    const onboardings = await Onboarding.find()
      .select(
        "jobInfo.name jobInfo.email jobInfo.designation accountStatus companyId"
      )
      .populate({
        path: "companyId",
        model: "Admin",
        select: "name",
      });

    const onboardingUsers = onboardings.map((user) => ({
      _id: user._id,
      name: user.jobInfo.name,
      email: user.jobInfo.email,
      role: user.jobInfo.designation,
      status: user.status,
      companyName: user?.companyId?.name || "N/A",
      userType: "Onboarding",
    }));

    const allUsers = [...adminUsers, ...managerUsers, ...onboardingUsers];

    res.status(200).json({
      success: true,
      count: allUsers.length,
      data: allUsers,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

export const getLoginLogsByUserId = CatchAsyncError(async (req, res, next) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return next(new ErrorHandler("Invalid User ID", 400));
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  try {
    const logs = await LoginLog.find({ user: userId })
      .select("createdAt ipAddress location status deviceInfo")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalLogs = await LoginLog.countDocuments({ user: userId });

    const formattedLogs = logs.map((log) => ({
      createdAt: new Date(log.createdAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
      ipAddress: log.ipAddress,
      location: log.location || { city: "Unknown", country: "Unknown" },
      status: log.status,
      deviceInfo: {
        browser: log.deviceInfo?.browser || "N/A",
        os: log.deviceInfo?.os || "N/A",
        device: log.deviceInfo?.device || "Desktop",
      },
    }));

    res.status(200).json({
      success: true,
      data: formattedLogs,
      total: totalLogs,
      currentPage: page,
      totalPages: Math.ceil(totalLogs / limit),
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

export const suspendUser = CatchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const requester = req.admin;

  try {
    let user = await Admin.findById(id);
    if (user) {
      if (requester.role !== "super_admin") {
        return res
          .status(403)
          .json({ message: "Only super admin can suspend company accounts" });
      }
      user.status = "suspended";
      await user.save();
      return res
        .status(200)
        .json({ success: true, message: "Company suspended successfully" });
    }

    user = await Manager.findById(id).populate("companyId", "name");
    if (user) {
      if (
        requester.role !== "company" ||
        user.companyId._id.toString() !== requester._id.toString()
      ) {
        return res
          .status(403)
          .json({ message: "Not authorized to suspend this manager" });
      }
      user.status = "suspended";
      await user.save();
      return res
        .status(200)
        .json({ success: true, message: "Manager suspended successfully" });
    }

    user = await Onboarding.findById(id).populate("companyId", "name");
    if (user) {
      if (
        requester.role !== "company" ||
        user.companyId._id.toString() !== requester._id.toString()
      ) {
        return res
          .status(403)
          .json({ message: "Not authorized to suspend this user" });
      }
      user.status = "suspended";
      await user.save();
      return res.status(200).json({
        success: true,
        message: "Onboarding user suspended successfully",
      });
    }

    return res.status(404).json({ message: "User not found" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

export const activeUser = CatchAsyncError(async (req, res, next) => {
  const { id } = req.params;
  const requester = req.admin;

  let user = await Admin.findById(id);
  if (user) {
    if (requester.role !== "super_admin") {
      return next(
        new ErrorHandler("Only super admin can activate company accounts", 403)
      );
    }
    user.status = "active";
    await user.save();
    return res
      .status(200)
      .json({ success: true, message: "Company activated successfully" });
  }

  user = await Manager.findById(id).populate("companyId", "name");
  if (user) {
    if (
      requester.role !== "company" ||
      user.companyId._id.toString() !== requester._id.toString()
    ) {
      return next(
        new ErrorHandler("Not authorized to activate this manager", 403)
      );
    }
    user.status = "active";
    await user.save();
    return res
      .status(200)
      .json({ success: true, message: "Manager activated successfully" });
  }

  user = await Onboarding.findById(id).populate("companyId", "name");
  if (user) {
    if (
      requester.role !== "company" ||
      user.companyId._id.toString() !== requester._id.toString()
    ) {
      return next(
        new ErrorHandler("Not authorized to activate this user", 403)
      );
    }
    user.status = "active";
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Onboarding user activated successfully",
    });
  }

  return next(new ErrorHandler("User not found", 404));
});

export const getAllPlans = CatchAsyncError(async (req, res) => {
  const plans = await planModel.find({});
  res.status(200).json({ success: true, count: plans.length, data: plans });
});

export const getEmployeesUnderManager = CatchAsyncError(
  async (req, res, next) => {
    const companyId = req.admin.companyId;
    const { managerId } = req.params;

    const page = parseInt(req.query.page) || 1;
    const limit = 6;
    const skip = (page - 1) * limit;

    if (!managerId) {
      return next(new ErrorHandler("Manager ID is required", 400));
    }

    const [totalEmployees, employees] = await Promise.all([
      Onboarding.countDocuments({ companyId, managerId }),
      Onboarding.find({ companyId, managerId })
        .skip(skip)
        .limit(limit)
        .select(
          "jobInfo.name jobInfo.email personalInfo.phoneNumber jobInfo.department"
        )
        .lean(),
    ]);

    if (!employees.length) {
      return next(
        new ErrorHandler("No employees found under this manager", 404)
      );
    }

    const totalPages = Math.ceil(totalEmployees / limit);

    res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages,
        totalEmployees,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      data: employees,
    });
  }
);

export const getAttendanceSummary = CatchAsyncError(async (req, res, next) => {
  const { date, page = 1 } = req.query;
  const companyId = req.admin._id;

  const today = new Date().toISOString().split("T")[0];
  const targetDate = date || today;
  const perPage = 4;

  const allEmployees = await Onboarding.find({ companyId }).select(
    "_id jobInfo.department"
  );
  const allEmployeeIds = allEmployees.map((emp) => emp._id.toString());

  const attendanceRecords = await Attendance.find({
    "attendance.date": targetDate,
  });
  const attendanceMap = new Map();

  for (const record of attendanceRecords) {
    const empId = record.employeeId.toString();
    const statusObj = record.attendance.find((a) => a.date === targetDate);
    if (statusObj) attendanceMap.set(empId, statusObj.status);
  }

  const employeeSummary = {};
  for (const emp of allEmployees) {
    const dept = emp.jobInfo.department || "Unknown";
    if (!employeeSummary[dept]) {
      employeeSummary[dept] = { present: 0, absent: 0 };
    }

    const status = attendanceMap.get(emp._id.toString());
    if (status === "present") employeeSummary[dept].present += 1;
    else employeeSummary[dept].absent += 1;
  }

  const allManagers = await Manager.find({ companyId }).select(
    "_id department"
  );
  const allManagerIds = allManagers.map((m) => m._id.toString());

  const managerAttendanceRecords = await ManagerAttendance.find({
    "attendance.date": targetDate,
  });
  const managerAttendanceMap = new Map();

  for (const record of managerAttendanceRecords) {
    const mgrId = record.managerId.toString();
    const statusObj = record.attendance.find((a) => a.date === targetDate);
    if (statusObj) managerAttendanceMap.set(mgrId, statusObj.status);
  }

  const managerSummary = {};
  for (const mgr of allManagers) {
    const dept = mgr.department || "Unknown";
    if (!managerSummary[dept]) {
      managerSummary[dept] = { present: 0, absent: 0 };
    }

    const status = managerAttendanceMap.get(mgr._id.toString());
    if (status === "present") managerSummary[dept].present += 1;
    else managerSummary[dept].absent += 1;
  }

  const employeeDepts = Object.entries(employeeSummary).map(
    ([department, counts]) => ({
      department,
      ...counts,
    })
  );

  const managerDepts = Object.entries(managerSummary).map(
    ([department, counts]) => ({
      department,
      ...counts,
    })
  );

  const totalEmpPages = Math.ceil(employeeDepts.length / perPage);
  const totalMgrPages = Math.ceil(managerDepts.length / perPage);

  const currentPage = parseInt(page, 10);

  const paginatedEmployees = employeeDepts.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );
  const paginatedManagers = managerDepts.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  res.status(200).json({
    success: true,
    message: `Attendance summary for ${targetDate}`,
    data: {
      date: targetDate,
      employees: {
        currentPage,
        totalPages: totalEmpPages,
        data: paginatedEmployees,
      },
      managers: {
        currentPage,
        totalPages: totalMgrPages,
        data: paginatedManagers,
      },
    },
  });
});

export const transferEmployee = CatchAsyncError(async (req, res, next) => {
  const { fromManagerId, toManagerId, employeeId } = req.body;
  const companyId = req.admin._id;

  if (!fromManagerId || !toManagerId || !employeeId) {
    return res.status(400).json({
      success: false,
      message: "fromManagerId, toManagerId, and employeeId are required",
    });
  }

  const employee = await Onboarding.findOne({
    _id: employeeId,
    companyId,
  });

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: "Employee not found in your company",
    });
  }
  if (employee.managerId.toString() !== fromManagerId) {
    return res.status(400).json({
      success: false,
      message: "Employee does not belong to the specified fromManagerId",
    });
  }

  const [fromManager, toManager] = await Promise.all([
    Manager.findOne({ _id: fromManagerId, companyId }),
    Manager.findOne({ _id: toManagerId, companyId }),
  ]);

  if (!fromManager || !toManager) {
    return res.status(400).json({
      success: false,
      message:
        "Either fromManagerId or toManagerId is invalid for your company",
    });
  }

  employee.managerId = toManagerId;
  await employee.save();

  res.status(200).json({
    success: true,
    message: "Employee transferred successfully",
  });
});

export const searchEmployees = CatchAsyncError(async (req, res, next) => {
  const { query, fromManagerId } = req.query;
  const companyId = req.admin._id;

  if (!query) {
    return res
      .status(400)
      .json({ success: false, message: "Query is required" });
  }

  const conditions = [
    { "jobInfo.name": { $regex: query, $options: "i" } },
    { "jobInfo.email": { $regex: query, $options: "i" } },
  ];

  if (mongoose.Types.ObjectId.isValid(query)) {
    conditions.push({ _id: query });
  }

  const filter = {
    $or: conditions,
    companyId: companyId,
  };

  if (fromManagerId && mongoose.Types.ObjectId.isValid(fromManagerId)) {
    filter.managerId = fromManagerId;
  }

  const employees = await Onboarding.find(filter).select(
    "_id jobInfo.name jobInfo.email"
  );

  const formatted = employees.map((emp) => ({
    _id: emp._id,
    name: emp.jobInfo.name,
    email: emp.jobInfo.email,
  }));

  res.status(200).json({ success: true, data: formatted });
});

export const searchManagers = CatchAsyncError(async (req, res, next) => {
  const { query } = req.query;
  const companyId = req.admin._id;

  if (!query) {
    return res
      .status(400)
      .json({ success: false, message: "Query is required" });
  }

  const conditions = [
    { name: { $regex: query, $options: "i" } },
    { email: { $regex: query, $options: "i" } },
  ];

  if (mongoose.Types.ObjectId.isValid(query)) {
    conditions.push({ _id: query });
  }

  const managers = await Manager.find({
    $or: conditions,
    companyId: companyId,
  }).select("_id name email");

  res.status(200).json({ success: true, data: managers });
});

// super admin function here:-

export const getDashboardData = CatchAsyncError(async (req, res, next) => {
  // Count all
  const totalCompanies = await Admin.countDocuments();
  const activeCompanies = await Admin.countDocuments({ isActive: true });

  const totalManagers = await Manager.countDocuments();
  const activeManagers = await Manager.countDocuments({ isActive: true });

  const totalEmployees = await Onboarding.countDocuments();
  const activeEmployees = await Onboarding.countDocuments({ status: "active" });

  const managerDepartments = await Manager.find({}, "department");
  const onboardingDepartments = await Onboarding.find({}, "jobInfo.department");

  const departmentSet = new Set();

  managerDepartments.forEach((mgr) => {
    if (mgr.department) departmentSet.add(mgr.department);
  });

  onboardingDepartments.forEach((emp) => {
    if (emp.jobInfo?.department) {
      departmentSet.add(emp.jobInfo.department);
    }
  });

  const totalDepartments = departmentSet.size;

  const dashboardData = {
    overview: {
      companies: {
        total: totalCompanies,
        active: activeCompanies,
        trend: "+12%",
        trendType: "increase",
      },
      managers: {
        total: totalManagers,
        active: activeManagers,
        trend: "+8%",
        trendType: "increase",
      },
      employees: {
        total: totalEmployees,
        active: activeEmployees,
        trend: "+3.4%",
        trendType: "increase",
      },
      departments: {
        total: totalDepartments,
        trend: "+5%",
        trendType: "increase",
      },
    },
  };

  res.status(200).json({
    success: true,
    data: dashboardData,
  });
});

export const getRecentCompanies = CatchAsyncError(async (req, res, next) => {
  const companies = await Admin.find({ role: "company" })
    .sort({ createdAt: -1 })
    .limit(5)
    .select("companyName status createdAt _id image");

  const result = await Promise.all(
    companies.map(async (company) => {
      const managerCount = await Manager.countDocuments({
        companyId: company._id,
      });

      const employeeCount = await Onboarding.countDocuments({
        companyId: company._id,
      });

      return {
        companyName: company.companyName,
        status: company.status,
        createdAt: new Date(company.createdAt).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        managerCount,
        employeeCount,
        image: company.image?.url || "",
      };
    })
  );

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getInactiveCompanies = CatchAsyncError(async (req, res, next) => {
  const companies = await Admin.find({ role: "company", status: "suspended" })
    .sort({ createdAt: -1 })
    .select("companyName status createdAt image email contact");

  res.status(200).json({
    success: true,
    data: companies.map((company) => ({
      companyName: company.companyName,
      status: company.status,
      image: company.image?.url || "",
      email: company.email || "",
      contactPhone: company.contact || "",
      createdAt: new Date(company.createdAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    })),
  });
});

export const getAllCompaniesWithStats = CatchAsyncError(
  async (req, res, next) => {
    const {
      search = "",
      page = 1,
      limit = 4,
      status = "all",
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const query = {
      role: "company",
      companyName: { $regex: search, $options: "i" },
    };

    if (status !== "all") {
      query.status = status;
    }

    const sortFieldMap = {
      name: "companyName",
      createdDate: "createdAt",
      employees: "employeeCount",
    };

    const sortField = sortFieldMap[sortBy] || "createdAt";
    const sortOption = { [sortField]: sortOrder === "asc" ? 1 : -1 };

    const companies = await Admin.find(query)
      .sort(sortField === "employeeCount" ? {} : sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalCompanies = await Admin.countDocuments(query);

    const result = await Promise.all(
      companies.map(async (company) => {
        const companyId = company._id;

        const managerCount = await Manager.countDocuments({ companyId });
        const employeeDocs = await Onboarding.find({ companyId });
        const employeeCount = employeeDocs.length;

        const departments = new Set();
        employeeDocs.forEach((emp) => {
          if (emp.jobInfo?.department) departments.add(emp.jobInfo.department);
        });

        const managerDocs = await Manager.find({ companyId }, "department");
        managerDocs.forEach((mgr) => {
          if (mgr.department) departments.add(mgr.department);
        });

        const totalCount = 1 + managerCount + employeeCount;

        return {
          _id: companyId,
          companyName: company.companyName,
          image: company.image?.url || "",
          status: company.status,
          employeeCount,
          managerCount,
          departmentCount: departments.size,
          totalCount, // 👈 Added HOC
        };
      })
    );

    if (sortField === "employeeCount") {
      result.sort((a, b) =>
        sortOrder === "asc"
          ? a.employeeCount - b.employeeCount
          : b.employeeCount - a.employeeCount
      );
    }

    res.status(200).json({
      success: true,
      total: totalCompanies,
      page: Number(page),
      limit: Number(limit),
      data: result,
    });
  }
);

export const getCompanyDetailsById = CatchAsyncError(async (req, res, next) => {
  const { id } = req.params;

  const company = await Admin.findOne({ _id: id, role: "company" }).lean();

  if (!company) {
    return res
      .status(404)
      .json({ success: false, message: "Company not found" });
  }

  const managers = await Manager.find({ companyId: id }).lean();
  const employees = await Onboarding.find({ companyId: id }).lean();

  const departmentMap = {};

  managers.forEach((mgr) => {
    if (mgr.department) {
      departmentMap[mgr.department] = departmentMap[mgr.department] || {
        managers: 0,
        employees: 0,
      };
      departmentMap[mgr.department].managers++;
    }
  });

  employees.forEach((emp) => {
    const dept = emp.jobInfo?.department;
    if (dept) {
      departmentMap[dept] = departmentMap[dept] || {
        managers: 0,
        employees: 0,
      };
      departmentMap[dept].employees++;
    }
  });

  const departmentStats = Object.entries(departmentMap).map(
    ([department, counts]) => ({
      department,
      ...counts,
    })
  );

  res.status(200).json({
    success: true,
    data: {
      id: company._id,
      name: company.companyName,
      logo: company.image?.url || "",
      email: company.email || "",
      phone: company.contact || "",
      address: company.address || "",
      createdDate: company.createdAt,
      description: company.description || "",
      website: company.website || "",
      industry: company.industry || "",
      totalEmployees: employees.length,
      totalManagers: managers.length,
      departmentCount: departmentStats.length,
      departments: departmentStats,
    },
  });
});

const getMonthName = (date) => dayjs(date).format("MMM");

export const getDashboardAnalytics = CatchAsyncError(async (req, res, next) => {
  const currentYear = new Date().getFullYear();

  const employees = await Onboarding.find({
    createdAt: {
      $gte: new Date(`${currentYear}-01-01`),
      $lte: new Date(`${currentYear}-12-31`),
    },
  });

  const exited = await Onboarding.find({
    exitDate: { $exists: true },
    exitDate: {
      $gte: new Date(`${currentYear}-01-01`),
      $lte: new Date(`${currentYear}-12-31`),
    },
  });

  const managers = await Manager.find({
    createdAt: {
      $gte: new Date(`${currentYear}-01-01`),
      $lte: new Date(`${currentYear}-12-31`),
    },
  });

  if (!employees || !managers) {
    return next(new ErrorHandler("Failed to fetch dashboard data", 500));
  }

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const growthStats = months.map((month) => ({
    month,
    employees: employees.filter((e) => getMonthName(e.createdAt) === month)
      .length,
    managers: managers.filter((m) => getMonthName(m.createdAt) === month)
      .length,
  }));

  const activityStats = months.map((month) => ({
    month,
    joined: employees.filter((e) => getMonthName(e.createdAt) === month).length,
    exited: exited.filter((e) => getMonthName(e.exitDate) === month).length,
    managers: managers.filter((m) => getMonthName(m.createdAt) === month)
      .length,
  }));

  res.status(200).json({
    success: true,
    data: {
      growthStats,
      activityStats,
    },
  });
});

// Get managers for a specific company
export const getCompanyManagers = CatchAsyncError(async (req, res, next) => {
  try {
    const companyId = req.admin?.companyId || req.admin?._id;
    
    if (!companyId) {
      return res.status(400).json({ 
        success: false, 
        message: "Company ID not found." 
      });
    }

    const managers = await Manager.find({ companyId })
      .select("name email department managerId managerProfile.url")
      .lean();

    res.status(200).json({
      success: true,
      data: managers.map(manager => ({
        id: manager._id,
        name: manager.name,
        email: manager.email,
        department: manager.department,
        managerId: manager.managerId,
        profileImage: manager.managerProfile?.url || null
      }))
    });
  } catch (error) {
    console.error("Get Company Managers Error:", error);
    return next(new ErrorHandler("Internal server error", 500));
  }
});

// Get employees for a specific company
export const getCompanyEmployees = CatchAsyncError(async (req, res, next) => {
  try {
    const companyId = req.admin?.companyId || req.admin?._id;
    
    if (!companyId) {
      return res.status(400).json({ 
        success: false, 
        message: "Company ID not found." 
      });
    }

    const employees = await Onboarding.find({ companyId })
      .select("jobInfo.name jobInfo.email jobInfo.department jobInfo.employeeId profileImage.url")
      .lean();

    res.status(200).json({
      success: true,
      data: employees.map(employee => ({
        id: employee._id,
        name: employee.jobInfo?.name,
        email: employee.jobInfo?.email,
        department: employee.jobInfo?.department,
        employeeId: employee.jobInfo?.employeeId,
        profileImage: employee.profileImage?.url || null
      }))
    });
  } catch (error) {
    console.error("Get Company Employees Error:", error);
    return next(new ErrorHandler("Internal server error", 500));
  }
});
