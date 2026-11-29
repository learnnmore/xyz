import mongoose from "mongoose";
import attachmentSchema from "./AttachmentModel.js";

const { Schema, model } = mongoose;

const projectSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    company: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },

    manager: {
      type: Schema.Types.ObjectId,
      ref: "Manager",
      required: false,
      index: true,
    },

    teamLeader: {
      type: Schema.Types.ObjectId,
      ref: "Onboarding",
      index: true,
    },

    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      validate: {
        validator: Number.isInteger,
        message: "Progress must be an integer",
      },
    },

    startDate: {
      type: Date,
      validate: {
        validator: function (value) {
          return !this.endDate || value <= this.endDate;
        },
        message: "Start date must be before or equal to end date",
      },
    },

    endDate: {
      type: Date,
      validate: {
        validator: function (value) {
          return !this.startDate || value >= this.startDate;
        },
        message: "End date must be after or equal to start date",
      },
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["assign", "In Progress", "OnHold", "Completed", "Cancelled"],
      default: "assign",
      index: true,
    },

    teamMembers: [
      {
        type: Schema.Types.ObjectId,
        ref: "Onboarding",
        validate: {
          validator: function (v) {
            return v && v.toString().match(/^[0-9a-fA-F]{24}$/);
          },
          message: "Invalid team member ID format",
        },
      },
    ],

    works: [
      {
        type: Schema.Types.ObjectId,
        ref: "Work",
        validate: {
          validator: function (v) {
            return v && v.toString().match(/^[0-9a-fA-F]{24}$/);
          },
          message: "Invalid work ID format",
        },
      },
    ],

    documents: [
      {
        type: Schema.Types.ObjectId,
        ref: "Attachment",
        validate: {
          validator: function (v) {
            return v && v.toString().match(/^[0-9a-fA-F]{24}$/);
          },
          message: "Invalid document ID format",
        },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index for better query performance
projectSchema.index({ company: 1, status: 1 });
projectSchema.index({ manager: 1, status: 1 });
projectSchema.index({ startDate: 1, endDate: 1 });

// Virtual for project duration
projectSchema.virtual("duration").get(function () {
  if (this.startDate && this.endDate) {
    return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for checking if project is overdue
projectSchema.virtual("isOverdue").get(function () {
  if (
    this.endDate &&
    this.status !== "completed" &&
    this.status !== "cancelled"
  ) {
    return new Date() > this.endDate;
  }
  return false;
});

// Pre-save middleware to ensure unique team members
projectSchema.pre("save", function (next) {
  if (this.teamMembers) {
    this.teamMembers = [...new Set(this.teamMembers)];
  }
  next();
});

const Project = model("Project", projectSchema);

export default Project;
