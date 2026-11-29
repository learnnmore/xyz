import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import cookie from "cookie";
dotenv.config();

export const socketAuthMiddleware = (socket, next) => {
  try {
    const cookies = socket.handshake.headers.cookie;
    if (!cookies) return next(new Error("Unauthorized. No cookies sent"));

    const parsedCookies = cookie.parse(cookies);

    const token = parsedCookies.accessToken;
    if (!token) return next(new Error("Unauthorized. Token missing"));

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    let currentUser;

    if (decoded.modelName === "Admin") {
      currentUser = {
        _id: decoded._id,
        companyId: decoded.companyId,
        image: decoded.image,
        email: decoded.email,
        name: decoded.name,
        modelName: "Admin",
      };
    } else if (decoded.modelName === "Manager") {
      currentUser = {
        _id: decoded._id,
        companyId: decoded.companyId,
        image: decoded.managerProfile,
        email: decoded.email,
        name: decoded.name,
        modelName: "Manager",
      };
    } else if (decoded.modelName === "Onboarding") {
      currentUser = {
        _id: decoded._id,
        companyId: decoded.companyId,
        image: decoded.profileImage,
        email: decoded.email,
        name: decoded.jobInfo ? decoded.jobInfo.name : decoded.name || "",
        modelName: "Onboarding",
      };
    } else {
      return next(new Error("Unauthorized. Invalid role"));
    }

    socket.user = currentUser;
    next();
  } catch (err) {
    return next(new Error("Unauthorized. Invalid token"));
  }
};
