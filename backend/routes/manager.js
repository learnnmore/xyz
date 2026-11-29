import express from "express";
import {
  completedFromEmployeeInfo,
  decideLeaveRequest,
  finalizePayroll,
  getAllEmployees,
  getAllEmployeesAttendance,
  getAllEmployeesLeaves,
  getDashboardSummary,
  getManagerProfile,
  ManagerJobInfo,
  managerLogin,
  managerLogout,
  pendingEmployeeInfo,
  sendWelcomeMail,
  updateAttendanceStatusByManager,
  updateManagerProfile,
  verifyEmployeeDetails,
  createPayroll,
  getAllEmployeePayrolls,
  managerRefreshAccessToken,
  changePasswordManager,
  employeeDetails,
  updateTeamStructure,
  deletePayroll,
  verifyManager,
} from "../controllers/manager.js";
import { isManagerAuthenticated } from "../middleware/auth.js";
import { upload } from "../utils/multerConfig.js";

const managerRouter = express.Router();

managerRouter.post("/manager-login", managerLogin);

managerRouter.post("/manager-logout", isManagerAuthenticated, managerLogout);

managerRouter.post("/manager-refresh", managerRefreshAccessToken);

// manager profile :-

managerRouter.get("/my-profile", isManagerAuthenticated, getManagerProfile);

managerRouter.put(
  "/update-profile",
  isManagerAuthenticated,
  upload.single("managerProfile"),
  updateManagerProfile
);

// employee onboarding from manager side :-

managerRouter.post("/onboarding/step1", isManagerAuthenticated, ManagerJobInfo);

managerRouter.get(
  "/pending-employee",
  isManagerAuthenticated,
  pendingEmployeeInfo
);

managerRouter.get(
  "/complete-employee",
  isManagerAuthenticated,
  completedFromEmployeeInfo
);

managerRouter.get(
  "/verify-onboarded-employee/:id",
  isManagerAuthenticated,
  verifyEmployeeDetails
);

managerRouter.post(
  "/send-welcome-mail",
  isManagerAuthenticated,
  sendWelcomeMail
);

managerRouter.post(
  "/finalize-payroll",
  isManagerAuthenticated,
  finalizePayroll
);

// leave request route :-

managerRouter.patch(
  "/:leaveId/decision",
  isManagerAuthenticated,
  decideLeaveRequest
);

managerRouter.get(
  "/all-emp-leaves",
  isManagerAuthenticated,
  getAllEmployeesLeaves
);

// attendace route :-

managerRouter.put(
  "/update-attendance/:employeeId/:date",
  isManagerAuthenticated,
  updateAttendanceStatusByManager
);

managerRouter.get(
  "/all-emp-attendance",
  isManagerAuthenticated,
  getAllEmployeesAttendance
);

// all onboarded employee

managerRouter.get("/get-all-employee", isManagerAuthenticated, getAllEmployees);

managerRouter.get("/all-count", isManagerAuthenticated, getDashboardSummary);

// Payroll Routes :-

managerRouter.post("/create-payroll", isManagerAuthenticated, createPayroll);

managerRouter.delete(
  "/delete-payroll/:payrollId",
  isManagerAuthenticated,
  deletePayroll
);

managerRouter.get(
  "/all-emp-payroll",
  isManagerAuthenticated,
  getAllEmployeePayrolls
);

managerRouter.get("/verify-manager", isManagerAuthenticated, verifyManager);

managerRouter.put(
  "/manager-change-password",
  isManagerAuthenticated,
  changePasswordManager
);

managerRouter.get("/employee/:id", isManagerAuthenticated, employeeDetails);

managerRouter.post(
  "/update-team-structure",
  isManagerAuthenticated,
  updateTeamStructure
);
export default managerRouter;
