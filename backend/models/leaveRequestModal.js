import mongoose from "mongoose";

const leaveRequestSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Onboarding", 
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin", 
      required: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
      required: true,
    },
    leaveRequests: [
      {
        leaveType: {
          type: String,
          enum: ["casual", "sick", "personal"],
          required: true,
        },
        fromDate: {
          type: Date,
          required: true,
        },
        toDate: {
          type: Date,
          required: true,
        },
        reason: {
          type: String,
          required: true,
        },
        document: {
          public_id: String,
          url: String,
        },
        status: {
          type: String,
          enum: ["Pending", "Approved", "Rejected", "Cancelled"],
          default: "Pending",
        },
        totalLeaveDays: {
          type: Number,
          required: true,
        },
        adminNote: {
          type: String,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);
