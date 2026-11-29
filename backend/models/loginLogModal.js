import mongoose from "mongoose";

const allowedUserModels = ["Onboarding", "Manager", "Admin"];

const loginLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "userModel",
    },

    userModel: {
      type: String,
      required: true,
      enum: allowedUserModels,
    },

    status: {
      type: String,
      required: true,
      enum: ["success", "failed"],
    },

    accountStatus: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    ipAddress: {
      type: String,
      validate: {
        validator: function (v) {
          return (
            /^(\d{1,3}\.){3}\d{1,3}$/.test(v) || /^[a-fA-F0-9:]+$/.test(v)
          );
        },
        message: (props) => `${props.value} is not a valid IP address`,
      },
    },

    location: {
      city: { type: String },
      country: { type: String },
    },

    userAgent: {
      type: String,
    },

    deviceInfo: {
      browser: { type: String },
      os: { type: String },
      device: { type: String },
    },

    reason: {
      type: String,
      enum: [
        "user-not-found",
        "incorrect-password",
        "account-suspended",
        "success",
        "other",
      ],
    },

    isSuspicious: {
      type: Boolean,
      default: false,
    },

    suspiciousReason: {
      type: String,
      enum: [
        "new-location",
        "new-device",
        "geo-mismatch",
        "multiple-failed-attempts",
        "blacklisted-ip",
        "unusual-time",
        "other",
      ],
    },
  },
  {
    timestamps: true,
  }
);

loginLogSchema.index({ user: 1, createdAt: -1 });

loginLogSchema.pre("save", function (next) {
  if (this.userModel && !allowedUserModels.includes(this.userModel)) {
    return next(new Error(`Invalid user model: ${this.userModel}`));
  }
  next();
});

const LoginLog = mongoose.model("LoginLog", loginLogSchema);
export default LoginLog;
