import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import { sendMail } from "../utils/sendMail.js";
import { fileURLToPath } from "url";
import path, { dirname } from "path";
import ejs from "ejs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import crypto from "crypto";
import Admin from "../models/adminModal.js";
import { logLoginAttempt } from "../services/logLoginAttempt.js";
import { getClientIP } from "../utils/getClientIP.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import fs from "fs";
import { getDeviceInfo } from "../utils/parseUserAgent.js";
dotenv.config();

export const adminAuthSecretKey = CatchAsyncError(async (req, res, next) => {
       
    console.log("BODY:", req.body);
    console.log("SECRET:", process.env.ADMIN_SECRET_KEY);

  
   const { secretKey } = req.body;

  if (!secretKey || secretKey.trim() !== process.env.ADMIN_SECRET_KEY.trim()) {
    return next(new ErrorHandler("Invalid Admin Secret Key", 401));
  }

  const token = jwt.sign(
    { access: "admin_auth_granted" },
    process.env.ADMIN_ROUTE_TOKEN_SECRET,
    {
      expiresIn: process.env.ADMIN_ROUTE_TOKEN_EXPIRY,
    }
  );

  res
    .cookie("admin_auth_access_token", token, {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "lax",
      maxAge: 2 * 60 * 60 * 1000,
    })
    .status(200)
    .json({
      success: true,
      message: "Admin route access granted!",
    });
});

export const verifyAdminToken = CatchAsyncError(async (req, res, next) => {
  const token = req.cookies.admin_auth_access_token;

  if (!token) {
    return next(new ErrorHandler("No token provided", 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.ADMIN_ROUTE_TOKEN_SECRET);

    if (decoded.access !== "admin_auth_granted") {
      return next(new ErrorHandler("Invalid token", 401));
    }

    res.status(200).json({
      success: true,
      message: "Token is valid",
    });
  } catch (err) {
    return next(new ErrorHandler("Token expired or invalid", 401));
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const registrationAdmin = CatchAsyncError(async (req, res, next) => {
  let imagePath;

  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      role,
      companyName,
      companyCode,
      superAdminCode,
    } = req.body;

    if (!email || !password || !confirmPassword || !role || !name) {
      return next(new ErrorHandler("All fields are required", 400));
    }

    const isEmailExist = await Admin.findOne({ email: email.toLowerCase() });
    if (isEmailExist) {
      return next(new ErrorHandler("Email already exists", 400));
    }

    if (password !== confirmPassword) {
      return next(new ErrorHandler("Passwords do not match", 400));
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

    if (!passwordRegex.test(password)) {
      return next(
        new ErrorHandler(
          "Password must be at least 8 characters long and include uppercase, lowercase, numbers, and special characters",
          400
        )
      );
    }

    if (!["company", "super_admin"].includes(role)) {
      return next(new ErrorHandler("Invalid Role", 400));
    }

    let image = null;

    if (role === "company") {
      const adminCode = process.env.COMPANY_SECRET_CODE;

      if (!companyCode || companyCode !== adminCode) {
        return next(new ErrorHandler("Invalid Company Secret Code", 400));
      }

      if (!companyName) {
        return next(new ErrorHandler("Company Name is required", 400));
      }

      if (!req.file) {
        return next(new ErrorHandler("Company logo is required", 400));
      }

      imagePath = req.file.path;

      try {
        const result = await cloudinary.uploader.upload(imagePath, {
          folder: "admin_profiles",
          width: 300,
          crop: "scale",
        });

        image = {
          public_id: result.public_id,
          url: result.secure_url,
        };
      } catch (cloudErr) {
        return next(new ErrorHandler("Image upload failed", 500));
      }
    }

    if (role === "super_admin") {
      const superCode = process.env.SUPER_ADMIN_SECRET_CODE;
      if (!superAdminCode || superAdminCode !== superCode) {
        return next(new ErrorHandler("Invalid Super Admin Secret Code", 400));
      }
    }

    const user = {
      name,
      email: email.toLowerCase(),
      password,
      role,
      companyName: role === "company" ? companyName : undefined,
      image: image || undefined,
    };

    const activationToken = createActivationToken(user);
    const activationCode = activationToken.activationCode;

    const html = await ejs.renderFile(
      path.join(__dirname, "../mails/activation-mail.ejs"),
      { user: { name: user.name }, activationCode }
    );

    await sendMail({
      email: user.email,
      subject: "Activate Your Account",
      template: "activation-mail.ejs",
      data: { user: { name: user.name }, activationCode },
    });

    res.cookie("activation_token", activationToken.token, {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "Strict",
      maxAge: 5 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      message: `Please check your email: ${user.email} to activate your account`,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  } finally {
    if (imagePath) {
      fs.unlink(imagePath, (err) => {
        if (err) {
          console.error("Failed to delete temp image:", err.message);
        } else {
          console.log("Temp image deleted:", imagePath);
        }
      });
    }
  }
});

export const createActivationToken = (user) => {
  const generateOTP = (length = 8) => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let otp = "";
    for (let i = 0; i < length; i++) {
      otp += chars[Math.floor(Math.random() * chars.length)];
    }
    return otp;
  };

  const activationCode = generateOTP();

  const token = jwt.sign(
    { user, activationCode },
    process.env.ACTIVATION_SECRET,
    {
      expiresIn: "5m",
    }
  );

  return { token, activationCode };
};

export const resendOtp = CatchAsyncError(async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return next(new ErrorHandler("Email is required", 400));
    }

    const user = await Admin.findOne({ email });

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    if (user.activationCodeExpires > Date.now()) {
      return next(
        new ErrorHandler("OTP is still valid. Please check your email.", 400)
      );
    }

    const { token, activationCode } = createActivationToken(user);

    user.activationToken = token;
    user.activationCode = activationCode;
    user.activationCodeExpires = Date.now() + 5 * 60 * 1000;
    await user.save();

    const data = { user: { name: user.name }, activationCode };

    await sendMail({
      email: user.email,
      subject: "Your OTP Code - BGT-People",
      template: "activation-mail.ejs",
      data,
    });

    res.status(200).json({
      success: true,
      message: "New OTP has been sent. Please check your email.",
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

export const activateAdmin = CatchAsyncError(async (req, res, next) => {
  try {
    const tokenFromCookie = req.cookies.activation_token;

    if (!tokenFromCookie) {
      return next(new ErrorHandler("Activation Token is missing", 400));
    }

    const decoded = jwt.verify(tokenFromCookie, process.env.ACTIVATION_SECRET);

    if (decoded.activationCode !== req.body.activation_code) {
      return next(new ErrorHandler("Invalid Activation Code", 400));
    }

    const { name, email, password, role, companyName, image } = decoded.user;

    const existUser = await Admin.findOne({ email });
    if (existUser) {
      return next(new ErrorHandler("Email already exists", 400));
    }

    const user = await Admin.create({
      name,
      email,
      password,
      role,
      companyName: role === "company" ? companyName : undefined,
      image,
    });

    user.password = undefined;

    res.clearCookie("activation_token");

    res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      user,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await Admin.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshTokens.push(refreshToken);
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.error("Error in generateAccessAndRefreshToken:", error.message);
    throw new Error("Failed to generate tokens");
  }
};

export const loginAdmin = CatchAsyncError(async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorHandler("Please Enter Email or Password", 400));
    }

    const ipAddress = getClientIP(req);
    const userAgent = req.headers["user-agent"] || "Unknown";
    const deviceInfo = getDeviceInfo(req);

    const user = await Admin.findOne({ email });

    if (!user) {
      await logLoginAttempt({
        user: null,
        userModel: "Admin",
        status: "failed",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "user-not-found",
      });

      return next(new ErrorHandler("Invalid User!", 400));
    }

    if (user.status === "suspended") {
      await logLoginAttempt({
        user,
        userModel: "Admin",
        status: "failed",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "account-suspended",
        accountStatus: user.status,
      });

      return next(
        new ErrorHandler(
          "Your account is suspended. Please contact support.",
          403
        )
      );
    }

    const isPasswordMatch = await user.isPasswordCorrect(password);

    if (!isPasswordMatch) {
      await logLoginAttempt({
        user,
        userModel: "Admin",
        status: "failed",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "incorrect-password",
        accountStatus: user.status,
      });

      return next(new ErrorHandler("Invalid Email or Password", 400));
    }

    if (user.isTwoFactorEnabled) {
      const otp = generateSecureOTP();

      user.twoFactorVerificationToken = otp;
      user.twoFactorVerificationExpires = Date.now() + 10 * 60 * 1000;
      await user.save();

      await sendMail({
        email: user.email,
        subject: "Your OTP for Admin Login",
        template: "enable-two-fa.ejs",
        data: {
          otp,
          email: user.email,
          name: user.name,
        },
      });

      res.cookie("twoFactorToken", otp, {
        httpOnly: true,
        secure: process.env.PRODUCTION,
        sameSite: "strict",
        maxAge: 10 * 60 * 1000,
      });

      await logLoginAttempt({
        user,
        userModel: "Admin",
        status: "2FA pending",
        ipAddress,
        userAgent,
        deviceInfo,
        reason: "2fa-initiation",
        accountStatus: user.status,
      });

      return res.status(200).json({
        success: true,
        message: "OTP sent successfully to your email. Please verify.",
        twoFactorRequired: true,
      });
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "strict",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    const loggedInUser = await Admin.findById(user._id).select(
      "-password -refreshToken"
    );

    await logLoginAttempt({
      user,
      userModel: "Admin",
      status: "success",
      ipAddress,
      userAgent,
      deviceInfo,
      reason: "success",
      accountStatus: user.status,
    });

    return res.status(200).json({
      message: "User LoggedIn Successfully",
      success: true,
      user: loggedInUser,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

export const verifyTwoFAOTP = CatchAsyncError(async (req, res, next) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return next(new ErrorHandler("OTP is required", 400));
    }

    const user = await Admin.findOne({
      twoFactorVerificationToken: otp,
      twoFactorVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(new ErrorHandler("Invalid or Expired OTP", 400));
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION, //change
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION, //change
      sameSite: "strict",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    const loggedInUser = await Admin.findById(user._id).select(
      "-password -refreshToken -twoFactorVerificationToken -twoFactorVerificationExpires"
    );
    return res.status(200).json({
      message: "OTP Verified and User Logged In Successfully",
      success: true,
      user: loggedInUser,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

function generateSecureOTP(length = 8) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charsLength = chars.length;
  let otp = "";
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    otp += chars[randomBytes[i] % charsLength];
  }

  return otp;
}

export const refreshAccessToken = CatchAsyncError(async (req, res, next) => {
  const incomingRefreshToken = req.cookies.refreshToken;

  if (!incomingRefreshToken) {
    return next(new ErrorHandler("Unauthorized Request!", 401));
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await Admin.findById(decodedToken._id);

    if (!user || !user.refreshTokens.includes(incomingRefreshToken)) {
      return next(new ErrorHandler("Invalid or Expired Token!", 401));
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshToken(user._id);

    await Admin.findByIdAndUpdate(user._id, {
      $pull: { refreshTokens: incomingRefreshToken },
    });

    await Admin.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: newRefreshToken },
    });

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION === "true",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION === "true",
      sameSite: "strict",
      maxAge: 2 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Token Refreshed Successfully",
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

export const logoutAdmin = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    const user = await Admin.findById(req.admin._id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    user.refreshTokens = user.refreshTokens.filter(
      (token) => token !== refreshToken
    );
    await user.save({ validateBeforeSave: false });

    res.cookie("accessToken", "", {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "strict",
      expires: new Date(0),
    });

    res.cookie("refreshToken", "", {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "strict",
      expires: new Date(0),
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully from current session",
    });
  } catch (error) {
    console.log("Error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const logoutAdminFromAllSessions = CatchAsyncError(
  async (req, res, next) => {
    const user = await Admin.findById(req.admin._id);

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    user.refreshTokens = [];
    await user.save({ validateBeforeSave: false });

    res.cookie("accessToken", "", {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "strict",
      expires: new Date(0),
    });

    res.cookie("refreshToken", "", {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "strict",
      expires: new Date(0),
    });

    res.status(200).json({
      success: true,
      message: "Logged out from all devices successfully",
    });
  }
);

export const generateResetPasswordToken = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await Admin.findOne({ email });

    if (!user) {
      return next(new ErrorHandler("User not found!", 404));
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    try {
      await user.save();
    } catch (saveErr) {
      console.error("Error saving reset token:", saveErr);
      return next(new ErrorHandler("Failed to save reset token", 500));
    }

    const resetLink = `${process.env.FRONTEND_URL}/reset-password-page?token=${resetToken}`;

    try {
      await sendMail({
        email: user.email,
        subject: "Reset Your Password",
        template: "reset-password.ejs",
        data: { user: { name: user.name }, resetLink },
      });
    } catch (mailErr) {
      console.error("Error sending reset email:", mailErr);
      return next(new ErrorHandler("Failed to send reset email", 500));
    }

    res.cookie("resetToken", resetToken, {
      httpOnly: true,
      secure: process.env.PRODUCTION,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: `Check your email (${user.email}) for the reset link`,
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return next(new ErrorHandler(err.message || "Something went wrong", 500));
  }
};

export const resetPassword = async (req, res, next) => {
  const { newPassword, confirmNewPassword } = req.body;
  const resetToken = req.cookies.resetToken;

  if (!resetToken) {
    return next(new ErrorHandler("Reset token is missing", 400));
  }

  if (!newPassword || !confirmNewPassword) {
    return next(new ErrorHandler("Both password fields are required", 400));
  }

  if (newPassword !== confirmNewPassword) {
    return next(new ErrorHandler("Passwords do not match", 400));
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

  if (!passwordRegex.test(newPassword)) {
    return next(
      new ErrorHandler(
        "Password must be at least 8 characters long and include uppercase, lowercase, numbers, and special characters",
        400
      )
    );
  }

  try {
    const user = await Admin.findOne({
      resetPasswordToken: resetToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(new ErrorHandler("Invalid or expired reset token", 404));
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.clearCookie("resetToken");

    res.status(200).json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.error(error.message);
    return next(new ErrorHandler("Failed to reset password", 500));
  }
};

export const enableTwoFactorAuth = CatchAsyncError(async (req, res, next) => {
  const adminId = req.admin._id;

  const user = await Admin.findById(adminId);

  if (!user) {
    return next(new ErrorHandler("Admin not found", 404));
  }

  if (user.isTwoFactorEnabled) {
    return next(
      new ErrorHandler("Two Factor Authentication is already enabled", 400)
    );
  }

  user.isTwoFactorEnabled = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Two Factor Authentication enabled successfully",
  });
});

export const checkTwoFactorStatus = CatchAsyncError(async (req, res, next) => {
  const adminId = req.admin._id;

  const user = await Admin.findById(adminId);

  if (!user) {
    return next(new ErrorHandler("Admin not found", 404));
  }

  res.status(200).json({
    success: true,
    isTwoFactorEnabled: user.isTwoFactorEnabled,
  });
});

export const disableTwoFactorAuth = CatchAsyncError(async (req, res, next) => {
  const adminId = req.admin._id;

  const user = await Admin.findById(adminId);

  if (!user) {
    return next(new ErrorHandler("Admin not found", 404));
  }

  if (!user.isTwoFactorEnabled) {
    return next(
      new ErrorHandler("Two Factor Authentication is already disabled", 400)
    );
  }

  user.isTwoFactorEnabled = false;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Two Factor Authentication disabled successfully",
  });
});

export const getSuperAdmins = CatchAsyncError(async (req, res, next) => {
  const superAdmins = await Admin.find(
    { role: "super_admin" },
    "name email role status"
  );

  if (!superAdmins || superAdmins.length === 0) {
    return next(new ErrorHandler("No super admins found", 404));
  }

  res.status(200).json({
    success: true,
    count: superAdmins.length,
    data: superAdmins,
  });
});
