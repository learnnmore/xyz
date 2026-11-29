import express from "express";
import {  isAuthenticated, isManagerAuthenticated } from "../middleware/auth.js";
import { applyLeaveRequest, cancelLeaveRequest, getAllLeaveRequests,getLeaves } from "../controllers/leaveRequest.js";
import { upload } from "../utils/multerConfig.js";

const leaveRequestRouter = express.Router();

leaveRequestRouter.post("/apply", isAuthenticated, upload.single("document"), applyLeaveRequest);

leaveRequestRouter.get("/my-leaves", isAuthenticated, getAllLeaveRequests);

leaveRequestRouter.put("/cancel/:leaveId", isAuthenticated, cancelLeaveRequest);


leaveRequestRouter.get("/all-leaves/:employeeId/:companyId", isManagerAuthenticated,getLeaves,  getAllLeaveRequests); // Assuming this is for managers or admins to see all leave requests


export default leaveRequestRouter;
