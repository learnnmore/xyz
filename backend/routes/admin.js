import express from "express";

import {
  activateAdmin,
  adminAuthSecretKey,
  loginAdmin,
  logoutAdmin,
  refreshAccessToken,
  registrationAdmin,
  verifyAdminToken,
  verifyTwoFAOTP,
  enableTwoFactorAuth,
  generateResetPasswordToken,
  resetPassword,
  checkTwoFactorStatus,
  disableTwoFactorAuth,
   getSuperAdmins,
   logoutAdminFromAllSessions,
} from "../controllers/admin.js";

import {
  adminAuthAccessCheck,
  authorizeRoles,
  isAdminAuthenticated,
} from "../middleware/auth.js";
import { upload } from "../utils/multerConfig.js";

const adminRouter = express.Router();

adminRouter.post("/admin-auth-secret", adminAuthSecretKey);

adminRouter.get("/verify-admin-token", verifyAdminToken);

adminRouter.post("/admin-register", adminAuthAccessCheck, upload.single("logo"),  registrationAdmin);

adminRouter.post("/activate-admin", adminAuthAccessCheck, activateAdmin);

adminRouter.post("/login-admin", adminAuthAccessCheck, loginAdmin);

adminRouter.post("/logout-admin", isAdminAuthenticated, logoutAdmin);

adminRouter.post("/logout-all-session", isAdminAuthenticated, logoutAdminFromAllSessions);

adminRouter.post("/refresh", refreshAccessToken);

adminRouter.patch("/enable-2fa",isAdminAuthenticated,enableTwoFactorAuth);

adminRouter.patch("/disable-2fa",isAdminAuthenticated,disableTwoFactorAuth);

adminRouter.get("/2fa-status",isAdminAuthenticated,checkTwoFactorStatus);

adminRouter.post("/verify-two-fa",verifyTwoFAOTP);

adminRouter.post("/forgot-password",adminAuthAccessCheck,generateResetPasswordToken);

adminRouter.patch("/new-password",adminAuthAccessCheck,resetPassword);

adminRouter.get("/all-super-admin", isAdminAuthenticated,authorizeRoles("super_admin"),getSuperAdmins);

import { resendOtp } from "../controllers/admin.js";

adminRouter.post("/resend-otp", resendOtp);

export default adminRouter;
