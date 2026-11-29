import mongoose from "mongoose";

const quickLinkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
      match: [/^(https?:\/\/)[^\s/$.?#].[^\s]*$/, "Please enter a valid URL"],
    },

    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Onboarding",
      default: null,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("QuickLink", quickLinkSchema);
