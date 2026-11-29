import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const emailRegexPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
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
    password: {
      type: String,
      required: function () {
        return !this.googleAuth;
      },
    },
    googleAuth: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ["company", "super_admin"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
    companyName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "company";
      },
    },

    industry: { type: String, default: "" },
    address: { type: String, default: "" },
    contact: { type: String, default: "" },
    website: { type: String, default: "" },
    image: {
      public_id: { type: String, default: "" },
      url: { type: String, default: "" },
    },
    state: {
      type: String,
      default: "",
    },
    city: {
      type: String,
      default: "",
    },
    pin: {
      type: Number,
    },

    leavePolicy: {
      sick: { type: Number, default: 10 },
      casual: { type: Number, default: 10 },
      personal: { type: Number, default: 10 },
    },

    refreshTokens: {
      type: [String],
      default: [],
    },

    resetPasswordToken: String,
    resetPasswordExpires: Date,
    isTwoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorVerificationToken: String,
    twoFactorVerificationExpires: Date,
  },
  { timestamps: true }
);

adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

adminSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

adminSchema.methods.generateAccessToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      name: this.name,
      email: this.email,
      image: this.image,
      role: this.role,
      modelName: "Admin",
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );
};

adminSchema.methods.generateRefreshToken = async function () {
  return jwt.sign({ _id: this._id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
  });
};

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
