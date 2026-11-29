import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin", // Or your company model name
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Onboarding",
    },

    title: { type: String, required: true },

    start: { type: Date, required: true },
    end: { type: Date }, // optional

    type: {
      type: String,
      enum: ["attendance", "leave", "holiday", "working"],
      required: true,
    },

    allDay: { type: Boolean, default: true },

    description: { type: String }, // optional extra info
    createdByRole: {
      type: String,
      enum: ["admin", "manager", "employee"],
    },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);
export default Event;
