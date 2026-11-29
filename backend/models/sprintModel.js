import mongoose from "mongoose";
const { Schema, model } = mongoose;

const sprintSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    startDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return !this.endDate || value <= this.endDate;
        },
        message: "Start date must be before or equal to end date",
      },
    },

    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return !this.startDate || value >= this.startDate;
        },
        message: "End date must be after or equal to start date",
      },
    },

    status: {
      type: String,
      enum: ["planned", "active", "completed"],
      default: "planned",
      index: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    goal: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    // Reference to works (tasks) assigned to this sprint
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

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "Manager",
      required: true,
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "Manager",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance
sprintSchema.index({ project: 1, status: 1 });
sprintSchema.index({ startDate: 1, endDate: 1 });
sprintSchema.index({ status: 1, startDate: 1 });

// Virtual for sprint duration in days
sprintSchema.virtual("duration").get(function () {
  if (this.startDate && this.endDate) {
    return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for checking if sprint is overdue
sprintSchema.virtual("isOverdue").get(function () {
  if (this.endDate && this.status !== "completed") {
    return new Date() > this.endDate;
  }
  return false;
});

// Virtual for sprint progress percentage
sprintSchema.virtual("progress").get(function () {
  if (!this.works || this.works.length === 0) return 0;
  
  // This will be populated when querying
  if (this.populated('works')) {
    const completedWorks = this.works.filter(work => work.status === "Done");
    return Math.round((completedWorks.length / this.works.length) * 100);
  }
  return 0;
});

// Virtual for checking if sprint is currently active
sprintSchema.virtual("isActive").get(function () {
  if (this.status !== "active") return false;
  
  const now = new Date();
  return now >= this.startDate && now <= this.endDate;
});

// Pre-save middleware to ensure unique works
sprintSchema.pre("save", function (next) {
  if (this.works) {
    this.works = [...new Set(this.works)];
  }
  next();
});

const Sprint = model("Sprint", sprintSchema);

export default Sprint; 