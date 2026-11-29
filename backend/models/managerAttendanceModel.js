import mongoose from "mongoose";

const managerAttendanceSchema = new mongoose.Schema({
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
  attendance: [
    {
      date: {
        type: String,
        required: true,
      },
      checkInCheckOut: [
        {
          checkIn: {
            type: Date,
            required: true,
          },
          checkInLocation: {
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
            address: { type: String },
          },
          checkOut: {
            type: Date,
          },
          checkOutLocation: {
            lat: { type: Number },
            lng: { type: Number },
            address: { type: String },
          },
        },
      ],
      workingHours: {
        type: Number,
        default: 0,
      },
      remarks: {
        type: String,
        enum: ["on Time", "late Login", "leave"],
        default: "on Time",
      },
      status: {
        type: String,
        enum: ["present", "absent"],
        default: "absent",
      },
    },
  ],
});

const ManagerAttendance = mongoose.model("ManagerAttendance", managerAttendanceSchema);

export default ManagerAttendance;
