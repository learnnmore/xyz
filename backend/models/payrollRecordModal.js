import mongoose from "mongoose";

const payrollRecordSchema = new mongoose.Schema(
  {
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
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Onboarding",
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    finalSalary: { type: String, required: true },
  },
  { timestamps: true }
);

const PayrollRecord = mongoose.model("PayrollRecord", payrollRecordSchema);
export default PayrollRecord;
