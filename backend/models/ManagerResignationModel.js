import mongoose from "mongoose";

const managerResignationSchema = new mongoose.Schema({
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Manager",
    required: true,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
  },
  resignationReason: {
    type: String,
    required: true,
  },
  resignationDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: [
      "submitted",
      "rejected_by_company",
      "approved_by_company",
       "resubmitted" 
    ],
    default: "submitted"
  },
  comments: {
    type: String,
    default: ""
  },
  resubmitted: {
    type: Boolean,
    default: false
  },

  approvalLevel: {
    type: String,
    enum: ["company", null],
    default: "company"
  },

  currentApprover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    default: null
  },

  isRejected: {
    type: Boolean,
    default: false
  },
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
    default: null
  },
  history: [
    {
      actionBy: { type: String }, // "company"
      status: String,
      comment: String,
      timestamp: { type: Date, default: Date.now },
    },
  ]
}, { timestamps: true });

const ManagerResignation = mongoose.model("ManagerResignation", managerResignationSchema);
export default ManagerResignation;
