import path from "path";
import { fileURLToPath } from "url";
import logger from "../utils/logger.js";
import { getLocationFromIP } from "../utils/geo/geoService.js";
import { getDeviceInfo } from "../utils/parseUserAgent.js";
import LoginLog from "../models/loginLogModal.js";
import Admin from "../models/adminModal.js";
import { sendMail } from "../utils/sendMail.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function notifySuperAdminsOnSuspiciousLogin(logEntry) {
  try {
    const superAdmins = await Admin.find({ role: "super_admin" }).select(
      "email"
    );

    if (!superAdmins.length) {
      logger.warn("No super_Admin users found to notify.");
      return;
    }

    const subject = "Suspicious Login Attempt Detected";

    const notificationPromises = superAdmins.map((admin) =>
      sendMail({
        email: admin.email,
        subject,
        template: "suspiciousLogin.ejs",
        data: {
          user: logEntry.user,
          role: logEntry.userModel,
          time: new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          }),
          ip: logEntry.ipAddress,
          city: logEntry.location?.city || "Unknown",
          country: logEntry.location?.country || "Unknown",
          browser: logEntry.deviceInfo?.browser || "Unknown",
          os: logEntry.deviceInfo?.os || "Unknown",
          device: logEntry.deviceInfo?.device || "Desktop",
        },
      })
    );

    await Promise.all(notificationPromises);
    logger.info("SuperAdmins successfully notified about suspicious login.");
  } catch (error) {
    logger.error({
      event: "NOTIFY_SUPER_ADMIN_FAILED",
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
    });
  }
}

export async function logLoginAttempt({
  user,
  userModel,
  status,
  ipAddress,
  userAgent = "",
  reason = "other",
  accountStatus = "active",
}) {
  try {
    const location = await getLocationFromIP(ipAddress);
    const deviceInfo = getDeviceInfo({ headers: { "user-agent": userAgent } });

    let isSuspicious = false;

    if (user?._id) {
      const recentLogs = await LoginLog.find({ user: user._id })
        .sort({ createdAt: -1 })
        .limit(5);

      isSuspicious = recentLogs.some((log) => {
        return (
          log.ipAddress !== ipAddress ||
          log.location?.country !== location?.country ||
          log.deviceInfo?.device !== deviceInfo.device
        );
      });
    }

    const logEntry = {
      user: user?._id || null,
      userModel,
      status,
      accountStatus,
      ipAddress,
      location,
      userAgent,
      reason,
      deviceInfo,
      isSuspicious,
    };

    await LoginLog.create(logEntry);

    logger.info({
      event: "LOGIN_ATTEMPT",
      timestamp: new Date().toISOString(),
      ...logEntry,
    });

    if (isSuspicious) {
      await notifySuperAdminsOnSuspiciousLogin(logEntry);
    }
  } catch (error) {
    logger.error({
      event: "LOGIN_LOG_FAILED",
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      userId: user?._id?.toString() || "unknown",
      userModel,
      status,
      ipAddress,
    });
  }
}
