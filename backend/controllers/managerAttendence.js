
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import ManagerAttendance from "../models/managerAttendanceModel.js";
import ErrorHandler from "../utils/ErrorHandler.js";

//  CHECK-IN for Manager
export const managerAttendanceCheckIn = CatchAsyncError(async (req, res, next) => {
    console.log("req recieved")
  const { user } = req;

  const { location } = req.body;
  const today = new Date().toISOString().split("T")[0];

  if (!user._id) {
    return next(new ErrorHandler("Manager ID missing in token", 400));
  }

  let attendanceDoc = await ManagerAttendance.findOne({ managerId: user._id });

  if (!attendanceDoc) {
    attendanceDoc = await ManagerAttendance.create({
      managerId: user._id,
      companyId: user.companyId,
      attendance: [],
    });
  }

  let todayAttendance = attendanceDoc.attendance.find(att => att.date === today);

  if (!todayAttendance) {
    attendanceDoc.attendance.push({
      date: today,
      checkInCheckOut: [],
      status: "present",
    });
    todayAttendance = attendanceDoc.attendance.find(att => att.date === today);
  }

  const lastEntry = todayAttendance.checkInCheckOut.slice(-1)[0];
  if (lastEntry && !lastEntry.checkOut) {
    return next(new ErrorHandler("Already checked In! Please check out first.", 400));
  }

  const normalizedLocation = location?.lat && location?.lon
    ? {
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lon),
        address: location.address || "",
      }
    : undefined;

  todayAttendance.checkInCheckOut.push({
    checkIn: new Date(),
    checkInLocation: normalizedLocation,
  });

  attendanceDoc.markModified("attendance");
  await attendanceDoc.save();

  res.status(200).json({
    success: true,
    message: "Manager check-in successful",
  });
});

//  CHECK-OUT for Manager
export const managerAttendanceCheckOut = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  const { location } = req.body;
  const today = new Date().toISOString().split("T")[0];

  if (!user._id) {
    return next(new ErrorHandler("Manager ID is missing", 400));
  }

  const attendanceDoc = await ManagerAttendance.findOne({ managerId: user._id });
  if (!attendanceDoc) {
    return next(new ErrorHandler("Attendance not found", 404));
  }

  const todayAttendance = attendanceDoc.attendance.find(att => att.date === today);
  if (!todayAttendance) {
    return next(new ErrorHandler("Check-In not found for today", 404));
  }

  const lastEntry = todayAttendance.checkInCheckOut.slice(-1)[0];
  if (!lastEntry || lastEntry.checkOut) {
    return next(new ErrorHandler("Please Check-In First!", 400));
  }

  lastEntry.checkOut = new Date();

  const normalizedLocation = location?.lat && location?.lon
    ? {
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lon),
        address: location.address || "",
      }
    : undefined;

  lastEntry.checkOutLocation = normalizedLocation;

  const checkInTime = new Date(lastEntry.checkIn).getTime();
  const checkOutTime = new Date(lastEntry.checkOut).getTime();
  const hoursWorked = (checkOutTime - checkInTime) / (1000 * 60 * 60);
  todayAttendance.workingHours += parseFloat(hoursWorked.toFixed(2));

  attendanceDoc.markModified("attendance");
  await attendanceDoc.save();

  res.status(200).json({
    success: true,
    message: "Manager check-out successful",
    workingHours: todayAttendance.workingHours,
  });
});

//  GET all Manager Attendance History
export const getAllManagerAttendance = CatchAsyncError(async (req, res, next) => {
  const { user } = req;

  const attendanceDoc = await ManagerAttendance.findOne({ managerId: user._id });
  if (!attendanceDoc) {
    return next(new ErrorHandler("Attendance not found", 404));
  }

  const attendanceHistory = attendanceDoc.attendance.map(att => ({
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

//  GET Today's Manager Attendance
export const getTodayManagerAttendance = CatchAsyncError(async (req, res, next) => {
  const { user } = req;
  const today = new Date().toISOString().split("T")[0];

  const attendanceDoc = await ManagerAttendance.findOne({ managerId: user._id });
  if (!attendanceDoc) return next(new ErrorHandler("Attendance not found", 404));

  const todayAttendance = attendanceDoc.attendance.find(att => att.date === today);

  res.status(200).json({ attendance: todayAttendance || null });
});
