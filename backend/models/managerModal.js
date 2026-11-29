import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const emailRegexPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const managerSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: [true, "Company ID is required"],
    },

    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: true,
      unique: true,
      validate: {
        validator: function (value) {
          return emailRegexPattern.test(value);
        },
        message: "Please enter a valid email",
      },
    },
    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      match: [/^[6-9]\d{9}$/, "Please enter a valid 10-digit phone number"],
    },

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      minlength: [2, "Department name must be at least 2 characters long"],
    },

    domain: {
      type: String,
      required: [true, "Domain is required"],
      trim: true,
      minlength: [2, "Domain must be at least 2 characters long"],
    },
    managerId: {
      type: String,
      unique: true,
      trim: true,
      required: true,
    },

    leaveBalances: {
      sick: { type: Number, default: 10 },
      casual: { type: Number, default: 10 },
      personal: { type: Number, default: 10 },
    },
    leaveTaken: {
      sick: { type: Number, default: 0 },
      casual: { type: Number, default: 0 },
      personal: { type: Number, default: 0 },
    },
    leaveRecords: [
      {
        leaveType: {
          type: String,
          enum: ["sick", "casual", "personal"],
          required: true,
        },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        numberOfDays: { type: Number, required: true },
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
        appliedAt: { type: Date, default: Date.now },
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Manager" },
      },
    ],

    password: {
      type: String,
      required: function () {
        return !this.googleAuth;
      },
      validate: {
        validator: function (value) {
          const strongPasswordRegex =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

          return strongPasswordRegex.test(value);
        },
        message:
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
      },
    },
    googleAuth: {
      type: Boolean,
      default: false,
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      minlength: [2, "Location must be at least 2 characters long"],
    },

    role: {
      type: String,
      enum: ["manager"],
      default: "manager",
    },

    assignedEmployees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Onboarding",
      },
    ],
    refreshToken: {
      type: String,
      default: "",
    },
    managerProfile: {
      public_id: {
        type: String,
        required: false,
      },
      url: {
        type: String,
        required: false,
      },
    },
  },
  { timestamps: true }
);

managerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

managerSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

managerSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      role: this.role,
      email: this.email,
      managerProfile: this.managerProfile,
      name: this.name,
      companyId: this.companyId,
      modelName: "Manager",
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );
};

managerSchema.methods.generateRefreshToken = async function () {
  return jwt.sign({ _id: this._id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
  });
};

const Manager = mongoose.model("Manager", managerSchema);
export default Manager;
