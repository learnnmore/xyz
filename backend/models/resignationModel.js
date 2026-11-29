import mongoose from "mongoose";


const resignationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Onboarding", required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: "Manager" },
  reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: "Onboarding", default: null },
  resignationReason: { type: String, required: true },
  resignationDate: { type: Date, required: true },
  status: {
    type: String,
    enum: [
      "submitted",
      "rejected_by_reporting",
      "approved_by_reporting",
      "rejected_by_manager",
      "approved_by_manager",
      "rejected_by_company",
      "approved_by_company"
    ],
    default: "submitted"
  },
  comments: { type: String, default: "" },
  resubmitted: { type: Boolean, default: false },

    approvalLevel: {
    type: String,
    enum: ["reporting", "manager", "company", null],
    default: "manager" // default is manager if reporting is not present
  },

  currentApprover: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "approvalLevel", 
    default: null
  },

    isRejected: {
      type: Boolean,
      default: false,
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "rejectedByModel",
      default: null,
    },
    rejectedByModel: {
      type: String,
      enum: ["Onboarding", "Manager", "Admin"],
      default: null,
    },

  history: [
    {
      actionBy: { type: String }, // reporting | manager | company
      status: String,
      comment: String,
      timestamp: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

const Resignation = mongoose.model("Resignation", resignationSchema);
export default Resignation;
