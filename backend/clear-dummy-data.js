import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "./models/adminModal.js";
import Manager from "./models/managerModal.js";
import Onboarding from "./models/onboardingModal.js";
import Attendance from "./models/attendanceModal.js";
import { LeaveRequest } from "./models/leaveRequestModal.js";
import LoginLog from "./models/loginLogModal.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bgt-people";

export async function clearDummyData() {
  try {
    console.log("Connecting to database at:", MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB!");

    console.log("Clearing dummy data collections...");
    const adminRes = await Admin.deleteMany({});
    const mgrRes = await Manager.deleteMany({});
    const empRes = await Onboarding.deleteMany({});
    const attRes = await Attendance.deleteMany({});
    const leaveRes = await LeaveRequest.deleteMany({});
    const logRes = await LoginLog.deleteMany({});

    console.log(`Deleted Admins: ${adminRes.deletedCount}`);
    console.log(`Deleted Managers: ${mgrRes.deletedCount}`);
    console.log(`Deleted Employees / Onboardings: ${empRes.deletedCount}`);
    console.log(`Cleared Attendance records: ${attRes.deletedCount}`);
    console.log(`Cleared Leave requests: ${leaveRes.deletedCount}`);
    console.log(`Cleared Login logs: ${logRes.deletedCount}`);

    console.log("\n=======================================================");
    console.log("✅ All dummy data and test logs completely removed!");
    console.log("Database is clean and ready for real production data.");
    console.log("=======================================================\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Clearing failed:", error);
    process.exit(1);
  }
}

clearDummyData();
