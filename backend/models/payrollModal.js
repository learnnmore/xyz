import mongoose from "mongoose";

const fieldSchema = new mongoose.Schema({
  label: String,
  type: String,
  key: String,
  required: Boolean,
  placeholder: String,
  defaultValue: mongoose.Schema.Types.Mixed,
});

const payrollSchema = new mongoose.Schema({
  countryName: { type: String, required: true },
  schemaName: String,
  fields: [fieldSchema],
  createdBy: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const PayrollInput = mongoose.model("PayrollInput", payrollSchema);
export default PayrollInput;
