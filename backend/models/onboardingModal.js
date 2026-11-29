import mongoose from "mongoose";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const onboardingSchema = new mongoose.Schema(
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

    reportingTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Onboarding",
      default: null,
    },

    reportingBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Onboarding",
      },
    ],

    jobInfo: {
      employeeId: {
        type: String,
        unique: true,
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/.+@.+\..+/, "Please fill a valid email address"],
      },
      name: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 100,
      },
      designation: {
        type: String,
      },
      department: {
        type: String,
      },
      joiningDate: {
        type: Date,
      },
      baseSalary: {
        type: Number,
        min: [0, "Salary cannot be negative"],
      },
      workLocation: {
        type: String,
      },
    },

    personalInfo: {
      birthDate: {
        type: Date,
      },
      gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
      },
      phoneNumber: {
        type: Number,
      },
    },

    addressInfo: {
      streetAddress: {
        type: String,
        minlength: 5,
      },
      city: {
        type: String,
      },
      state: {
        type: String,
      },
      pincode: {
        type: String,
      },
    },

    emergencyContact: {
      name: {
        type: String,
      },
      phone: {
        type: String,
        match: [/^[6-9]\d{9}$/, "Invalid emergency contact phone number"],
      },
    },
    auth: {
      password: {
        type: String,
        required: false,
      },
      securityQuestion: {
        type: String,
        required: false,
      },
      securityAnswer: {
        type: String,
        required: false,
      },
    },

    documents: {
      govtId: {
        type: String,
      },
      resume: {
        type: String,
      },
      offerLetter: {
        type: String,
      },
      certificates: {
        type: [String],
        default: [],
      },
    },

    payrollInfo: {
      salary: {
        type: Number,
        min: [0, "Salary cannot be negative"],
      },
      bankAccountDetails: {
        accountNumber: {
          type: String,
        },
        ifscCode: {
          type: String,
        },
      },
      taxInfo: {
        taxNumber: {
          type: String,
        },
      },
      healthInsurancePlan: {
        type: String,
      },
      retirementPlan: {
        type: String,
      },
      otherBenefits: {
        type: [String],
        default: [],
      },
    },

    status: {
      type: String,
      enum: [
        "pending_from_employee",
        "completed_from_employee",
        "pending_from_manager",
        "completed_from_manager",
      ],
      default: "pending_from_employee",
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

    stepsCompleted: {
      type: Number,
      default: 0,
      min: 0,
      max: 6,
    },

    employeeFormCompleted: {
      type: Boolean,
      default: false,
    },

    managerFormCompleted: {
      type: Boolean,
      default: false,
    },

    uniqueToken: {
      type: String,
      required: true,
      unique: true,
      default: () => crypto.randomBytes(32).toString("hex"),
    },
    refreshToken: {
      type: String,
    },
    profileImage: {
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
  {
    timestamps: true,
  }
);

onboardingSchema.pre("save", async function (next) {
  if (!this.isModified("auth.password") || !this.auth.password) {
    return next();
  }

  this.auth.password = await bcrypt.hash(this.auth.password, 10);
  next();
});

onboardingSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.auth.password);
};

onboardingSchema.methods.generateAccessToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      employeeId: this.jobInfo.employeeId,
      name: this.jobInfo.name,
      email: this.jobInfo.email,
      modelName: "Onboarding",
      companyId: this.companyId,
      managerId: this.managerId,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );
};

onboardingSchema.methods.generateRefreshToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      employeeId: this.jobInfo.employeeId,
      companyId: this.companyId,
      managerId: this.managerId,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    }
  );
};

const Onboarding = mongoose.model("Onboarding", onboardingSchema);
export default Onboarding;
