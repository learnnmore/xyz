import express from "express";
import {
  employeeAddress,
  employeeDocuments,
  employeeEmergencyInfo,
  employeeLogin,
  employeeLogout,
  employeePersonalInfo,
  getEmployeeProfile,
  getPayrollsByEmployee,
  securityAndPassword,
  updateEmployeeProfile,
  changePasswordEmployee,
  employeeRefreshAccessToken,
  workingData,
  getLeaves,
  workAnniversary,
  getRecentHires,
  getTodayBirthdays,
  verifyEmployee,
} from "../controllers/onboarding.js";
import { upload, uploadDocuments } from "../utils/multerConfig.js";
import { isAuthenticated, isEitherAuthenticated } from "../middleware/auth.js";
import { downloadSalarySlip } from "../controllers/payrollRecord.js";
import multer from "multer";

const onBoardingRouter = express.Router();

onBoardingRouter.post("/emp-login", employeeLogin);

onBoardingRouter.post("/emp-logout", isAuthenticated, employeeLogout);

onBoardingRouter.get("/verify-emp", isEitherAuthenticated, verifyEmployee);

onBoardingRouter.post("/employee-refresh", employeeRefreshAccessToken);

onBoardingRouter.post("/employee/:token/step1", employeePersonalInfo);

onBoardingRouter.post("/employee/:token/step2", employeeAddress);

onBoardingRouter.post("/employee/:token/step3", employeeEmergencyInfo);

onBoardingRouter.post("/employee/:token/step4", securityAndPassword);

onBoardingRouter.get("/employee/:token/info", workingData);

onBoardingRouter.post(
  "/employee/:token/step5",
  (req, res, next) => {
    uploadDocuments(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: "File size should not exceed 5MB",
          });
        }

        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return res.status(400).json({
            success: false,
            message:
              "Only image or document files (jpg, jpeg, png, pdf, doc, docx) are allowed",
          });
        }

        return res.status(400).json({
          success: false,
          message: "Multer error: " + err.message,
        });
      } else if (err) {
        return res.status(500).json({
          success: false,
          message: "Upload failed: " + err.message,
        });
      }
      next();
    });
  },
  employeeDocuments
);

onBoardingRouter.get("/employee-profile", isAuthenticated, getEmployeeProfile);

onBoardingRouter.put(
  "/update-employee-profile",
  isAuthenticated,
  upload.single("profileImage"),
  updateEmployeeProfile
);

onBoardingRouter.get("/payrolls", isAuthenticated, getPayrollsByEmployee);

onBoardingRouter.get("/download-slip/:id", downloadSalarySlip);

onBoardingRouter.get("/leave-count", isAuthenticated, getLeaves);

onBoardingRouter.put(
  "/emp-change-password",
  isAuthenticated,
  changePasswordEmployee
);

onBoardingRouter.get(
  "/workAnniversary",
  isEitherAuthenticated,
  workAnniversary
);
onBoardingRouter.get("/getRecentHires", isEitherAuthenticated, getRecentHires);
onBoardingRouter.get(
  "/getTodayBirthday/today",
  isEitherAuthenticated,
  getTodayBirthdays
);

export default onBoardingRouter;
