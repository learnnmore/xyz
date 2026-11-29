import express from "express";
import {
  authorizeRoles,
  currentChatUser,
  isAdminAuthenticated,
  universalAuth,
} from "../middleware/auth.js";
import { upload } from "../utils/multerConfig.js";
import {
  changePasswordCompany,
  getAllEmployeeDetailsWithManager,
  getCompanyDashboardSummary,
  getCompanyMonthlyAttendanceReport,
  getCompanyProfile,
  getManagerAndEmployeeDetails,
  onboardManager,
  updateCompanyProfile,
  getAllPayrollsForCompany,
  updateLeavePolicy,
  getAllUsers,
  getLoginLogsByUserId,
  suspendUser,
  activeUser,
  getAllPlans,
  generateId,
  getEmployeesUnderManager,
  getCompanyManagers,
  getCompanyEmployees,
  verifyEmailOtp,
  getAttendanceSummary,
  transferEmployee,
  searchEmployees,
  searchManagers,
  // getDashboardData,
  getRecentCompanies,
  getInactiveCompanies,
  getAllCompaniesWithStats,
  getCompanyDetailsById,
  getDashboardAnalytics,
} from "../controllers/company.js";

const companyRouter = express.Router();

// Manager

companyRouter.post(
  "/manager-onboarding",
  isAdminAuthenticated,
  authorizeRoles("company"),
  onboardManager
);

// profile

companyRouter.put(
  "/update-profile",
  isAdminAuthenticated,
  authorizeRoles("company"),
  upload.single("image"),
  updateCompanyProfile
);

companyRouter.post(
  "/verify-mail-otp",
  isAdminAuthenticated,
  authorizeRoles("company"),
  verifyEmailOtp
);

companyRouter.get(
  "/get-profile",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getCompanyProfile
);

companyRouter.patch(
  "/leave-policy",
  isAdminAuthenticated,
  authorizeRoles("company"),
  updateLeavePolicy
);

// payroll

companyRouter.get(
  "/dashboard",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getCompanyDashboardSummary
);

companyRouter.get(
  "/manager-employee-details",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getManagerAndEmployeeDetails
);

companyRouter.get(
  "/employee-details-manager",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getAllEmployeeDetailsWithManager
);

// employee under manager
companyRouter.get(
  "/employee-under-manager/:managerId",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getEmployeesUnderManager
);

companyRouter.get(
  "/managers",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getCompanyManagers
);

companyRouter.get(
  "/employees",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getCompanyEmployees
);

companyRouter.get(
  "/monthly-report",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getCompanyMonthlyAttendanceReport
);

companyRouter.put(
  "/change-password",
  isAdminAuthenticated,
  authorizeRoles("company"),
  changePasswordCompany
);

companyRouter.get(
  "/all-payrolls",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getAllPayrollsForCompany
);

companyRouter.get(
  "/login-log/:userId",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getLoginLogsByUserId
);

companyRouter.get(
  "/all-users",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getAllUsers
);

companyRouter.put(
  "/suspend/:id",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  suspendUser
);

companyRouter.put(
  "/active/:id",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  activeUser
);

companyRouter.get(
  "/all-plan",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getAllPlans
);

companyRouter.get(
  "/dept-wise-attendance",
  isAdminAuthenticated,
  authorizeRoles("company"),
  getAttendanceSummary
);

companyRouter.post(
  "/transfer-emp",
  isAdminAuthenticated,
  authorizeRoles("company"),
  transferEmployee
);

companyRouter.get(
  "/search-employee",
  isAdminAuthenticated,
  authorizeRoles("company"),
  searchEmployees
);

companyRouter.get(
  "/search-manager",
  isAdminAuthenticated,
  authorizeRoles("company"),
  searchManagers
);

companyRouter.get("/generate-id", universalAuth, currentChatUser, generateId);

// companyRouter.get(
//   "/employees",
//   isAdminAuthenticated,
//   authorizeRoles("company"),
//   getCompanyEmployees
//   "/dashboard-stats",
//   isAdminAuthenticated,
//   authorizeRoles("super_admin"),
//   getDashboardData
// );

companyRouter.get(
  "/recent-companies",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getRecentCompanies
);

companyRouter.get(
  "/Inactive-companies",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getInactiveCompanies
);

companyRouter.get(
  "/all-companies-stats",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getAllCompaniesWithStats
);

companyRouter.get(
  "/company-detail/:id",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getCompanyDetailsById
);

companyRouter.get(
  "/analytics",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getDashboardAnalytics
);

export default companyRouter;
