import express from "express";
import { isAuthenticated, isManagerAuthenticated } from "../middleware/auth.js";
import { attendanceCheckIn, attendanceCheckOut, getAllAttendance ,getTodayAttendance,getEmployeeAttendance} from "../controllers/attendance.js";

const attendanceRouter = express.Router();

attendanceRouter.post("/check-in",isAuthenticated,attendanceCheckIn);

attendanceRouter.post("/check-out",isAuthenticated,attendanceCheckOut);

attendanceRouter.get("/all-attendance",isAuthenticated,getAllAttendance);

attendanceRouter.get("/me/today",isAuthenticated,getTodayAttendance);



attendanceRouter.get("/all-attendance/:employeeId", isManagerAuthenticated, getEmployeeAttendance,getAllAttendance); // For manager to get specific employee's attendance


export default attendanceRouter;
