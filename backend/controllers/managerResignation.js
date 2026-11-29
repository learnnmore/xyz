import ManagerResignation from "./../models/ManagerResignationModel.js";


export const getMyResignation = async (req, res) => {
  try {
    const managerId = req.user._id;
   
    const resignation = await ManagerResignation.findOne({ managerId });


    if (!resignation) {
      return res.status(404).json({ message: "No resignation found" });
    }

    res.status(200).json(resignation);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch resignation", error });
  }
};

// 1. Submit resignation (Manager)
export const submitManagerResignation = async (req, res) => {
  try {
    const {
     
      resignationReason,
      resignationDate,
    } = req.body;


    const  managerId    = req.user._id;
    console.log(req.user)
    const companyId  = req.user.companyId;
    const resignation = new ManagerResignation({
      managerId,
      companyId,
      resignationReason,
      resignationDate,
      currentApprover: companyId, // Admin will approve
      history: [
        {
          actionBy: "manager",
          status: "submitted",
          comment: "",
        },
      ],
    });

    await resignation.save();
    res.status(201).json({ message: "Resignation submitted", resignation });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Failed to submit resignation", error });
  }
};

// 2. Get single resignation
export const getManagerResignationById = async (req, res) => {
  try {
    const resignation = await ManagerResignation.findById(req.params.id)
      .populate("managerId", "fullName email")
      .populate("companyId", "companyName");

    if (!resignation) return res.status(404).json({ message: "Not found" });

    res.status(200).json(resignation);
  } catch (error) {
    res.status(500).json({ message: "Error fetching resignation", error });
  }
};

// 3. Get all resignations for company (Admin)
export const getAllResignationsForCompany = async (req, res) => {
  try {
    const resignations = await ManagerResignation.find({ companyId: req.params.companyId })
      .populate("managerId", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json(resignations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching resignations", error });
  }
};

// 4. Admin approves/rejects resignation
export const updateManagerResignationStatus = async (req, res) => {
  try {
    const { status, comment, adminId } = req.body;

    const validStatuses = ["approved_by_company", "rejected_by_company"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status update" });
    }

    const resignation = await ManagerResignation.findById(req.params.id);
    if (!resignation) return res.status(404).json({ message: "Resignation not found" });

    resignation.status = status;
    resignation.isRejected = status === "rejected_by_company";
    resignation.rejectedBy = status === "rejected_by_company" ? adminId : null;

    resignation.history.push({
      actionBy: "company",
      status,
      comment,
    });

    await resignation.save();
    res.status(200).json({ message: "Resignation updated", resignation });
  } catch (error) {
    res.status(500).json({ message: "Failed to update resignation", error });
  }
};


//resubmi after rejection
// 5. Resubmit a rejected resignation
export const resubmitManagerResignation = async (req, res) => {
  try {
    const { resignationReason, resignationDate } = req.body;
    const { id } = req.params;

    const resignation = await ManagerResignation.findById(id);

    if (!resignation) return res.status(404).json({ message: "Resignation not found" });

    if (resignation.status !== "rejected_by_company") {
      return res.status(400).json({ message: "Only rejected resignations can be resubmitted" });
    }

    // Update fields
    resignation.resignationReason = resignationReason;
    resignation.resignationDate = resignationDate;
    resignation.status = "resubmitted";
    resignation.isRejected = false;
    resignation.rejectedBy = null;
    resignation.currentApprover = resignation.companyId;

    resignation.history.push({
      actionBy: "manager",
      status: "resubmitted",
      comment: "",
    });

    await resignation.save();
    res.status(200).json({ message: "Resignation resubmitted", resignation });
  } catch (error) {
    res.status(500).json({ message: "Failed to resubmit resignation", error });
  }
};

