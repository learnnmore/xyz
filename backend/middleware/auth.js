import Onboarding from "../models/onboardingModal.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import jwt from "jsonwebtoken";
import { CatchAsyncError } from "./CatchAsyncError.js";
import Admin from "../models/adminModal.js";
import dotenv from "dotenv";
import Manager from "../models/managerModal.js";

dotenv.config();

export const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return next(
        new ErrorHandler("Please login to access this resource", 401)
      );
    }

    let decodedToken;
    try {
      decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (err) {
      return next(new ErrorHandler("Session expired or invalid token", 401));
    }

    const user = await Onboarding.findById(decodedToken?._id);

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    req.user = {
      _id: user._id,
      name: user.jobInfo?.name,
      email: user.jobInfo?.email,
      employeeId: user.jobInfo?.employeeId || null,
      companyId: user.companyId,
      managerId: user.managerId,
      roles: "Onboarding",
    };

    next();
  } catch (error) {
    return next(
      new ErrorHandler("Something went wrong in authentication", 500)
    );
  }
};

export const adminAuthAccessCheck = CatchAsyncError(async (req, res, next) => {
  const token = req.cookies.admin_auth_access_token;

  if (!token) {
    return next(new ErrorHandler("Admin Access Denied!", 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.ADMIN_ROUTE_TOKEN_SECRET);

    if (decoded.access !== "admin_auth_granted") {
      return next(new ErrorHandler("Invalid token", 401));
    }
    next();
  } catch (err) {
    return next(new ErrorHandler("Invalid or expired token", 401));
  }
});

export const isAdminAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return next(
        new ErrorHandler("Please login to access this resource", 401)
      );
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const admin = await Admin.findById(decoded._id);

    if (!admin) {
      return next(new ErrorHandler("Invalid token!", 404));
    }

    req.admin = {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      roles: "Admin",
      companyId: admin.role === "company" ? admin._id : null,
      companyName: admin.companyName || null,
    };

    next();
  } catch (error) {
    return next(new ErrorHandler("Unauthorized! " + error.message, 401));
  }
};

export const isManagerAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return next(
        new ErrorHandler("Please login to access this resource", 401)
      );
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await Manager.findById(decodedToken?._id);

    if (!user) {
      return next(new ErrorHandler("Invalid Token!", 404));
    }

    if (!user.refreshToken) {
      return next(
        new ErrorHandler("UnAuthorized Access. Please login again.", 401)
      );
    }

    req.user = {
      _id: user._id,
      name: user.name || null,
      email: user.email || null,
      companyId: user.companyId,
      role: user.role,
      roles: "Manager",
    };

    next();
  } catch (error) {
    return next(new ErrorHandler(error.message, 404));
  }
};

export const isEitherAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      console.log("No token found in cookies");
      return next(
        new ErrorHandler("Please login to access this resource", 401)
      );
    }

    console.log("Token found, decoding...");
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    console.log("Decoded token:", decodedToken);

    // Try Onboarding first
    console.log("Trying to find user in Onboarding collection with ID:", decodedToken._id);
    let user = await Onboarding.findById(decodedToken._id);

    if (user) {
      console.log("User found in Onboarding collection:", user._id);
      req.user = {
        _id: user._id,
        name: user.jobInfo?.name,
        email: user.jobInfo?.email,
        employeeId: user.jobInfo?.employeeId || null,
        companyId: user.companyId,
        managerId: user.managerId,
        roles: "Onboarding",
      };
      return next();
    }

    // If not found, try Manager (without refreshToken check for now)
    console.log("User not found in Onboarding, trying Manager collection with ID:", decodedToken._id);
    user = await Manager.findById(decodedToken._id);

    if (user) {
      console.log("User found in Manager collection:", user._id);
      req.user = {
        _id: user._id,
        name: user.name || null,
        email: user.email || null,
        companyId: user.companyId,
        role: user.role,
        roles: "Manager",
      };
      return next();
    }

    console.log("User not found in either collection");
    return next(new ErrorHandler("Invalid or unauthorized user", 401));
  } catch (error) {
    console.log("Authentication error:", error.message);
    return next(
      new ErrorHandler(error.message || "Authentication failed", 500)
    );
  }
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return next(
        new ErrorHandler(
          `Role (${req.admin.role}) is not allowed to access this resource`,
          403
        )
      );
    }
    next();
  };
};

export const extractCurrentUser = (req, res, next) => {
  if (req.user) {
    req.currentUser = {
      _id: req.user._id,
      role: req.user.role,
      companyId: req.user.companyId || null,
      modelName: "Manager",
    };
  } else if (req.admin) {
    req.currentUser = {
      _id: req.admin._id,
      role: req.admin.role,
      companyId: req.admin.companyId || null,
      modelName: "Admin",
    };
  } else {
    return next(new ErrorHandler("Unauthorized. User info missing", 401));
  }

  next();
};

export const currentChatUser = (req, res, next) => {
  let modelName;

  if (req.admin) modelName = "Admin";
  else if (req.user && req.user.modelName) modelName = req.user.modelName;
  else if (req.user) modelName = "Manager";
  else {
    return next(new ErrorHandler("Unauthorized. User info missing", 401));
  }

  if (modelName === "Admin" && req.admin) {
    req.currentUser = {
      _id: req.admin._id,
      companyId: req.admin._id,
      email: req.admin.email,
      name: req.admin?.name,
      modelName: "Admin",
    };
  } else if (modelName === "Manager" && req.user) {
    req.currentUser = {
      _id: req.user._id,
      companyId: req.user.companyId,
      email: req.user.email,
      name: req.user?.name,
      modelName: "Manager",
    };
  } else if (modelName === "Onboarding" && req.user) {
    req.currentUser = {
      _id: req.user._id,
      companyId: req.user.companyId,
      email: req.user.email,
      name: req.user.jobInfo ? req.user.jobInfo.name : req.user.name || "",
      modelName: "Onboarding",
    };
  } else {
    return next(new ErrorHandler("Unauthorized. User info missing", 401));
  }

  next();
};

export const universalAuth = (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return next(new ErrorHandler("Unauthorized. Token missing", 401));
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    if (decoded.modelName === "Admin") {
      req.admin = { ...decoded };
      req.admin.modelName = "Admin";
    } else if (decoded.modelName === "Manager") {
      req.user = { ...decoded };
      req.user.modelName = "Manager";
    } else if (decoded.modelName === "Onboarding") {
      req.user = { ...decoded };
      req.user.modelName = "Onboarding";
    } else {
      return next(new ErrorHandler("Unauthorized. Invalid role", 401));
    }

    next();
  } catch (error) {
    return next(new ErrorHandler("Unauthorized. Invalid token", 401));
  }
};

const modelMap = {
  Admin: Admin,
  Manager: Manager,
  Onboarding: Onboarding,
};

export async function getUserByIdAndModel(id, modelName) {
  const Model = modelMap[modelName];
  if (!Model) throw new Error("Invalid user model");

  let user;
  if (modelName === "Onboarding") {
    user = await Model.findById(id).select("jobInfo.name jobInfo.email").lean();
    if (!user) throw new Error("User not found");

    return {
      name: user.jobInfo?.name || null,
      email: user.jobInfo?.email || null,
      _id: user._id,
    };
  } else {
    user = await Model.findById(id).select("name email").lean();
    if (!user) throw new Error("User not found");
    return user;
  }
}
