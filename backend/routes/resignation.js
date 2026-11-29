import express from 'express';  




import { submitResignation,
          approveResignation,
  rejectResignation,
  resubmitResignation,
  getResignationByEmployee,
  getAllResignations,
  getEmployeeResignationStatus,
  pendingTask,
  pendingApprovals,
   getAllResignationsForCompany,
   getAllPendingApprovals


 } from '../controllers/resignation.js';
import { authorizeRoles, isAdminAuthenticated, isAuthenticated, isManagerAuthenticated } from '../middleware/auth.js';

const resignationRouter = express.Router();

// Submit a new resignation
resignationRouter.post('/submit',isAuthenticated, submitResignation);

resignationRouter.get('/status', isAuthenticated, getEmployeeResignationStatus);




resignationRouter.get("/pending-approvals", isManagerAuthenticated,pendingTask);



resignationRouter.get("/reporting-approvals", isAuthenticated,pendingApprovals);




// Approve a resignation
resignationRouter.put('/approve/:id', approveResignation);

// Reject a resignation
resignationRouter.put('/reject/:id', rejectResignation);


// Resubmit a rejected resignation
resignationRouter.put('/resubmit/:id', resubmitResignation);

// Get resignations by employee ID
resignationRouter.get('/employee/:employeeId', getResignationByEmployee);

// Get all resignations ( HR use)
resignationRouter.get('/all', isManagerAuthenticated, getAllResignations);

//get all for Company
resignationRouter.get('/company-all', isAdminAuthenticated, authorizeRoles("company"), getAllResignationsForCompany);
resignationRouter.get('/company/pending-approvals', isAdminAuthenticated, authorizeRoles("company"), getAllPendingApprovals);


export default resignationRouter;

