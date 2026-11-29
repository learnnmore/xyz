import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Resignation from "../models/resignationModel.js";





// submitResignation
export const submitResignation =

CatchAsyncError(
         async (req, res) => {
  try {
    console.log(req.body)
    console.log(req.user)
    const {  resignationReason, resignationDate } = req.body;
    const { reportingTo, managerId, companyId} = req.user;
    const employeeId = req.user._id;

    let currentApprover = managerId;
    let approvalLevel = 'manager';

    if (reportingTo && reportingTo !== employeeId) {
      currentApprover = reportingTo;
      approvalLevel = 'reporting';
    }

    const resignation = new Resignation({
      employeeId,
      reportingTo,
      managerId,
      companyId,
      resignationReason,
      resignationDate,
      status: "submitted",
      currentApprover,
      approvalLevel
    });

    const saved = await resignation.save();
    res.status(201).json({ message: 'Resignation submitted successfully', resignation: saved });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting resignation', error });
  }
});


// Get current employee's latest resignation
export const getEmployeeResignationStatus = CatchAsyncError(async (req, res) => {
  const employeeId = req.user._id;

  const resignation = await Resignation.findOne({ employeeId }).sort({ createdAt: -1 });

  if (!resignation) {
    return res.status(200).json({ exists: false });
  }

  res.status(200).json({ exists: true, resignation });
});


// approveResignation
export const approveResignation = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;

    const resignation = await Resignation.findById(id);
    if (!resignation) {
      return res.status(404).json({ message: 'Resignation not found' });
    }

    const currentApprovalLevel = resignation.approvalLevel;

    let newStatus = resignation.status;
    let nextApprover = null;
    let nextApprovalLevel = null;

    // === Approval Flow ===
    if (
     (!resignation.approvalLevel || resignation.approvalLevel === 'reporting') &&
      resignation.status === 'submitted' &&
      resignation.reportingTo
    ) {
      // Reporting approval step
      newStatus = 'approved_by_reporting';
      nextApprover = resignation.managerId;
      nextApprovalLevel = 'manager';

    } else if (
      (resignation.status === 'submitted' && !resignation.reportingTo) ||
      (resignation.status === 'approved_by_reporting' && resignation.approvalLevel === 'manager')
    ) {
      // Manager approval step (either reporting not present, or already approved by reporting)
      newStatus = 'approved_by_manager';
      nextApprover = resignation.companyId;
      nextApprovalLevel = 'company';

    }
     else if (
      resignation.status === 'approved_by_manager' &&
      resignation.approvalLevel === 'company'
    ) {
      // Final company approval
      newStatus = 'approved_by_company';
      nextApprover = null;
      nextApprovalLevel = null;

    } else {
      return res.status(400).json({ message: 'Approval not allowed at this stage' });
    }

    resignation.status = newStatus;
    resignation.currentApprover = nextApprover;
    resignation.approvalLevel = nextApprovalLevel;

    resignation.history.push({
      actionBy: currentApprovalLevel || 'reporting',
      status: newStatus,
      comment,
    });

    await resignation.save();

    res.status(200).json({ message: 'Resignation approved', resignation });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error approving resignation', error });
  }
};


export const pendingTask =  async (req, res) => {
  try {
    
   

    const pendingResignations = await Resignation.find({
      currentApprover: req.user._id
    }).populate("employeeId");
     
   

    res.status(200).json({ pending: pendingResignations });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Failed to fetch pending resignations", details: error.message });
  }
}


export const pendingApprovals =  async (req, res) => {
  try {
    
   

    const pendingResignations = await Resignation.find({
      currentApprover: req.user._id
    }).populate("employeeId");
    console.log(pendingResignations)
     
   

    res.status(200).json({ pending: pendingResignations });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Failed to fetch pending resignations", details: error.message });
  }
}



// rejectResignation
export const rejectResignation = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment, rejectedById } = req.body; 
    // rejectedById should be passed from the frontend - the ObjectId of the user who is rejecting

    const resignation = await Resignation.findById(id);
    if (!resignation) {
      return res.status(404).json({ message: 'Resignation not found' });
    }

    const currentApprovalLevel = resignation.approvalLevel;

    let newStatus;
    let rejectedByModel;

    if (currentApprovalLevel === 'reporting') {
      newStatus = 'rejected_by_reporting';
      rejectedByModel = 'Onboarding';
    } else if (currentApprovalLevel === 'manager') {
      newStatus = 'rejected_by_manager';
      rejectedByModel = 'Manager';
    } else if (currentApprovalLevel === 'company') {
      newStatus = 'rejected_by_company';
      rejectedByModel = 'Admin';
    } else {
      return res.status(400).json({ message: 'Invalid rejection stage' });
    }

    resignation.status = newStatus;
    resignation.currentApprover = null;
    resignation.approvalLevel = null;
    resignation.isRejected = true;
    resignation.rejectedBy = rejectedById;          // Set the ID of the user who rejected
    resignation.rejectedByModel = rejectedByModel; // Set the model name dynamically

    resignation.history.push({
      actionBy: currentApprovalLevel,
      status: newStatus,
      comment,
    });

    await resignation.save();

    res.status(200).json({ message: 'Resignation rejected', resignation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error rejecting resignation', error });
  }
};


// resubmitResignation
export const resubmitResignation = async (req, res) => {
  try {
    const { id } = req.params;
    const resignation = await Resignation.findById(id);

    if (!resignation) {
      return res.status(404).json({ message: 'Resignation not found' });
    }

    const rejectedStatuses = ['rejected_by_reporting', 'rejected_by_manager', 'rejected_by_company'];

    if (!rejectedStatuses.includes(resignation.status)) {
      return res.status(400).json({ message: 'Only rejected resignations can be resubmitted' });
    }

    // Determine from where the rejection happened and resume from there
    let approvalLevel;
    let currentApprover;
    let newStatus;

    switch (resignation.status) {
      case 'rejected_by_reporting':
        approvalLevel = 'reporting';
        currentApprover = resignation.reportingTo;
        newStatus = 'submitted'; // Your approve logic handles this as reporting level
        break;

      case 'rejected_by_manager':
        approvalLevel = 'manager';
        currentApprover = resignation.managerId;
        newStatus = 'approved_by_reporting'; // since reporting already approved
        break;

      case 'rejected_by_company':
        approvalLevel = 'company';
        currentApprover = resignation.companyId;
        newStatus = 'approved_by_manager'; // manager already approved
        break;

      default:
        return res.status(400).json({ message: 'Unknown rejection status' });
    }

    resignation.status = newStatus;
    resignation.approvalLevel = approvalLevel;
    resignation.currentApprover = currentApprover;

    // Reset rejection flags
    resignation.isRejected = false;
    resignation.rejectedBy = undefined;
    resignation.rejectedByModel = undefined;

    resignation.resubmitted = true;

    resignation.history.push({
      actionBy: 'employee',
      status: 'resubmitted',
      comment: 'Resubmitted after rejection',
    });

    await resignation.save();

    res.status(200).json({ message: 'Resignation resubmitted successfully', resignation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error resubmitting resignation', error });
  }
};





// get resignation by employee
// Get resignation(s) by employee ID
export const getResignationByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const resignations = await Resignation.find({ employeeId })
      .populate('reportingTo', 'name email')  // Assuming Onboarding model
      .populate('managerId', 'name email')    // Assuming Manager model
      .populate('companyId', 'name email')    // Assuming Admin model
      .sort({ createdAt: -1 });

    if (!resignations || resignations.length === 0) {
      return res.status(404).json({ message: 'No resignation records found for this employee' });
    }

    res.status(200).json(resignations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching resignations for employee', error });
  }
};


// get all resignations
// Get all resignations (admin/dashboard view)
export const getAllResignations = async (req, res) => {
  try {

   
    const resignations = await Resignation.find({managerId:req.user._id})
      .populate('employeeId', 'jobInfo.name jobInfo.email')   // To identify who submitted
      .populate('reportingTo', 'name email')
      .populate('managerId', 'name email')
      .populate('companyId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(resignations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching all resignations', error });
  }
};


export const  getAllResignationsForCompany = async (req, res) => {
  try {

   
    const resignations = await Resignation.find({companyId:req.admin._id})
      .populate('employeeId', 'jobInfo.name jobInfo.email')   // To identify who submitted
      .populate('reportingTo', 'name email')
      .populate('managerId', 'name email')
      .populate('companyId', 'name email')
      .sort({ createdAt: -1 });

    

      console.log(resignations)
    res.status(200).json(resignations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching all resignations', error });
  }
};


export const getAllPendingApprovals =  async (req, res) => {
  try {
    
   

    const pendingResignations = await Resignation.find({
      currentApprover: req.admin._id
    }).populate("employeeId");
    console.log(pendingResignations)
     
   

    res.status(200).json({ pending: pendingResignations });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Failed to fetch pending resignations", details: error.message });
  }
}