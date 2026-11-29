import ErrorHandler from "../utils/ErrorHandler.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Attendance from "../models/attendanceModal.js";
import Onboarding from "../models/onboardingModal.js";

export const attendanceCheckIn = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  const { location } = req.body;

  const today = new Date().toISOString().split("T")[0];

  if (!user.employeeId) {
    return next(new ErrorHandler("Employee ID missing in token", 400));
  }

  let attendanceDoc = await Attendance.findOne({ employeeId: user._id });

  if (!attendanceDoc) {
    attendanceDoc = await Attendance.create({
      employeeId: user._id,
      companyId: user.companyId,
      managerId: user.managerId,
      attendance: [],
    });
  }

  let todayAttendance = attendanceDoc.attendance.find(
    (att) => att.date === today
  );

  if (!todayAttendance) {
    attendanceDoc.attendance.push({
      date: today,
      checkInCheckOut: [],
      status: "present",
    });

    todayAttendance = attendanceDoc.attendance.find(
      (att) => att.date === today
    );
  }

  const lastEntry = todayAttendance.checkInCheckOut.slice(-1)[0];

  if (lastEntry && !lastEntry.checkOut) {
    return next(
      new ErrorHandler("Already checked In! Please check out first.", 400)
    );
  }

  let normalizedLocation;
  if (location && location.lat && location.lon) {
    normalizedLocation = {
      lat: parseFloat(location.lat),
      lng: parseFloat(location.lon),
      address: location.address || "",
    };
  }

  todayAttendance.checkInCheckOut.push({
    checkIn: new Date(),
    checkInLocation: normalizedLocation,
  });

  attendanceDoc.markModified("attendance");

  try {
    await attendanceDoc.save();

    res.status(200).json({
      success: true,
      message: "Check-In Successful",
    });
  } catch (err) {
    return next(new ErrorHandler("Failed to save attendance", 500));
  }
});

export const attendanceCheckOut = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  const { location } = req.body;
  const today = new Date().toISOString().split("T")[0];

  if (!user.employeeId) {
    return next(new ErrorHandler("Employee ID missing in token", 400));
  }

  const attendanceDoc = await Attendance.findOne({ employeeId: user._id });
  if (!attendanceDoc) {
    return next(new ErrorHandler("Attendance not found", 404));
  }

  const todayAttendance = attendanceDoc.attendance.find(
    (att) => att.date === today
  );
  if (!todayAttendance) {
    return next(new ErrorHandler("Check-In not found for today", 404));
  }

  const lastEntry = todayAttendance.checkInCheckOut.slice(-1)[0];
  if (!lastEntry || lastEntry.checkOut) {
    return next(new ErrorHandler("Please Check-In First!", 400));
  }

  lastEntry.checkOut = new Date();

  //  Normalize location
  let normalizedLocation;
  if (location && location.lat && location.lon) {
    normalizedLocation = {
      lat: parseFloat(location.lat),
      lng: parseFloat(location.lon),
      address: location.address || "",
    };
  }
  lastEntry.checkOutLocation = normalizedLocation;

  // ✅ Calculate worked hours
  const checkInTime = new Date(lastEntry.checkIn).getTime();
  const checkOutTime = new Date(lastEntry.checkOut).getTime();
  const hoursWorked = (checkOutTime - checkInTime) / (1000 * 60 * 60); // Convert ms to hours

  todayAttendance.workingHours += parseFloat(hoursWorked.toFixed(2));

  attendanceDoc.markModified("attendance");
  await attendanceDoc.save();

  res.status(200).json({
    success: true,
    message: "Check-Out successful",
    workingHours: todayAttendance.workingHours,
  });
});

export const getAllAttendance = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  const employee = await Onboarding.findById(user._id);

  if (!employee) {
    return next(new ErrorHandler("Employee not found", 404));
  }

  const attendanceDoc = await Attendance.findOne({ employeeId: user._id });
  if (!attendanceDoc) {
    return next(new ErrorHandler("Attendance not found", 404));
  }

  const attendanceHistory = attendanceDoc.attendance.map((att) => ({
    date: att.date,
    checkInCheckOut: att.checkInCheckOut,
    workingHours: att.workingHours,
    status: att.status,
  }));

  res.status(200).json({
    success: true,
    attendanceHistory,
  });
});

export const getTodayAttendance = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  const today = new Date().toISOString().split("T")[0];

  const attendanceDoc = await Attendance.findOne({ employeeId: user._id });
  if (!attendanceDoc)
    return next(new ErrorHandler("Attendance not found", 404));

  const todayAttendance = attendanceDoc.attendance.find(
    (att) => att.date === today
  );
  if (!todayAttendance) return res.status(200).json({ attendance: null });

  res.status(200).json({ attendance: todayAttendance });
});

export const getEmployeeAttendance = CatchAsyncError(async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    if (!employeeId) {
      return next(new ErrorHandler("Employee ID is required", 400));
    }
    req.user = { _id: employeeId };

    next();
  } catch (error) {
    return next(new ErrorHandler("Failed to get employee attendance", 500));
  }
});
