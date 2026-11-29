import mongoose from "mongoose";

const PlanSchema = new mongoose.Schema(
  {
    planName: { type: String, required: true, unique: true },
    planDescription: { type: String },

    monthlyPrice: { type: Number, required: true },
    yearlyPrice: { type: Number, required: true },

    userLimit: { type: Number, required: true },
    modulesIncluded: [
      {
        moduleName: { type: String, required: true },
        enabled: { type: Boolean, default: true },
      },
    ],

    trialAvailable: { type: Boolean, default: false },
    trialDays: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

const planModel = mongoose.model("Plan", PlanSchema);
export default planModel;
