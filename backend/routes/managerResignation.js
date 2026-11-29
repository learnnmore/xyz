import express from "express";
import {
  submitManagerResignation,
  getManagerResignationById,
  getAllResignationsForCompany,
  updateManagerResignationStatus,
  resubmitManagerResignation,
   getMyResignation
} from "./../controllers/managerResignation.js";
import { isManagerAuthenticated } from "../middleware/auth.js";

const managerResignRouter = express.Router();

// Manager submits resignation
managerResignRouter.post("/submit",isManagerAuthenticated, submitManagerResignation);

managerResignRouter.get("/me",isManagerAuthenticated, getMyResignation);

// Admin views all manager resignations
managerResignRouter.get("/company/:companyId", getAllResignationsForCompany);

// View single resignation (admin/manager)
managerResignRouter.get("/:id", getManagerResignationById);

// Admin approves/rejects
managerResignRouter.put("/update-status/:id", updateManagerResignationStatus);


//resubmit 
managerResignRouter.put("/resubmit/:id", resubmitManagerResignation);

export default managerResignRouter;
