import {
  managerAttendanceCheckIn,
  managerAttendanceCheckOut,
  getAllManagerAttendance,
  getTodayManagerAttendance,
} from "../controllers/managerAttendence.js";
import express from "express";
import { isManagerAuthenticated } from "../middleware/auth.js";
const managerAttendenceRouter = express.Router();

managerAttendenceRouter.post("/check-in", isManagerAuthenticated, managerAttendanceCheckIn);
managerAttendenceRouter.post("/check-out", isManagerAuthenticated, managerAttendanceCheckOut);
managerAttendenceRouter.get("/me", isManagerAuthenticated, getAllManagerAttendance);
managerAttendenceRouter.get("/today", isManagerAuthenticated, getTodayManagerAttendance);


export default managerAttendenceRouter;