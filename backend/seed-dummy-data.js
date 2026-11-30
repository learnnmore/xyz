import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Admin from "./models/adminModal.js";
import Manager from "./models/managerModal.js";
import Onboarding from "./models/onboardingModal.js";
import Attendance from "./models/attendanceModal.js";
import { LeaveRequest } from "./models/leaveRequestModal.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bgt-people";

export async function seedDummyData() {
  try {
    console.log("Connecting to database at:", MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB!");

    // 1. Clear existing credentials and related records
    console.log("Resetting existing user collections...");
    await Admin.deleteMany({});
    await Manager.deleteMany({});
    await Onboarding.deleteMany({});
    await Attendance.deleteMany({});
    await LeaveRequest.deleteMany({});
    console.log("Old data cleared successfully!");

    const sharedPasswordHash = await bcrypt.hash("Password@123", 10);

    // 2. Create Dummy Company / SuperAdmin
    console.log("Creating dummy Company / Admin...");
    const dummyAdmin = new Admin({
      name: "BGT Administrator",
      email: "admin@bgtpeople.com",
      password: "Password@123", // Pre-save hook will hash this, or we can save directly
      role: "company",
      status: "active",
      companyName: "BGT People Technologies",
      industry: "Software & Technology",
      address: "100 Innovation Park, Tech City",
      contact: "9876543200",
      website: "https://bgtpeople.com",
      leavePolicy: {
        sick: 12,
        casual: 12,
        personal: 15,
      },
    });
    await dummyAdmin.save();
    console.log("Admin created:", dummyAdmin.email);

    // 3. Create Dummy HR Manager
    console.log("Creating dummy HR Manager...");
    const dummyManager = new Manager({
      companyId: dummyAdmin._id,
      name: "Priya Nair",
      email: "hr@bgtpeople.com",
      phoneNumber: "9876543210",
      department: "Human Resources",
      domain: "HR & People Operations",
      managerId: "MGR001",
      location: "Bangalore HQ",
      password: "Password@123",
      role: "manager",
      status: "active",
    });
    await dummyManager.save();
    console.log("Manager created:", dummyManager.email, `(ID: ${dummyManager.managerId})`);

    // 4. Create Dummy Employees
    console.log("Creating dummy Employees...");
    const dummyEmployee1 = new Onboarding({
      companyId: dummyAdmin._id,
      managerId: dummyManager._id,
      jobInfo: {
        employeeId: "EMP001",
        email: "employee@bgtpeople.com",
        name: "Alex Sharma",
        designation: "Senior Software Engineer",
        department: "Engineering",
        joiningDate: new Date("2024-01-15"),
        baseSalary: 85500,
        workLocation: "Bangalore HQ",
      },
      auth: {
        password: "Password@123",
        securityQuestion: "What is your primary tech stack?",
        securityAnswer: "React and Node.js",
      },
      personalInfo: {
        phoneNumber: 9876543211,
        gender: "Male",
        birthDate: new Date("1995-06-20"),
      },
      addressInfo: {
        city: "Bangalore",
        state: "Karnataka",
        pincode: "560001",
      },
      status: "completed_from_employee",
    });
    await dummyEmployee1.save();

    const dummyEmployee2 = new Onboarding({
      companyId: dummyAdmin._id,
      managerId: dummyManager._id,
      jobInfo: {
        employeeId: "EMP002",
        email: "sneha@bgtpeople.com",
        name: "Sneha Patel",
        designation: "Product Designer",
        department: "Design",
        joiningDate: new Date("2024-03-01"),
        baseSalary: 78000,
        workLocation: "Bangalore HQ",
      },
      auth: {
        password: "Password@123",
      },
      personalInfo: {
        phoneNumber: 9876543212,
        gender: "Female",
      },
      status: "completed_from_employee",
    });
    await dummyEmployee2.save();

    const dummyEmployee3 = new Onboarding({
      companyId: dummyAdmin._id,
      managerId: dummyManager._id,
      jobInfo: {
        employeeId: "EMP003",
        email: "rahul@bgtpeople.com",
        name: "Rahul Verma",
        designation: "QA Engineer",
        department: "Quality Assurance",
        joiningDate: new Date("2024-04-10"),
        baseSalary: 65000,
        workLocation: "Remote",
      },
      auth: {
        password: "Password@123",
      },
      personalInfo: {
        phoneNumber: 9876543213,
        gender: "Male",
      },
      status: "completed_from_employee",
    });
    await dummyEmployee3.save();

    // Assign employees to manager
    dummyManager.assignedEmployees = [dummyEmployee1._id, dummyEmployee2._id, dummyEmployee3._id];
    await dummyManager.save();
    console.log("Employees created: EMP001 (Alex Sharma), EMP002 (Sneha Patel), EMP003 (Rahul Verma)");

    // 5. Create Sample Attendance records
    console.log("Creating dummy Attendance records...");
    const today = new Date().toISOString().split("T")[0];
    const dummyAttendance = new Attendance({
      companyId: dummyAdmin._id,
      managerId: dummyManager._id,
      employeeId: dummyEmployee1._id,
      attendance: [
        {
          date: today,
          workingHours: 8.5,
          remarks: "on Time",
          status: "present",
          checkInCheckOut: [
            {
              checkIn: new Date(Date.now() - 6 * 3600 * 1000), // 6 hours ago
              checkInLocation: { lat: 12.9716, lng: 77.5946, address: "Bangalore Office" },
            },
          ],
        },
      ],
    });
    await dummyAttendance.save();

    // 6. Create Sample Leave Requests
    console.log("Creating dummy Leave Requests...");
    const dummyLeave = new LeaveRequest({
      employeeId: dummyEmployee1._id,
      managerId: dummyManager._id,
      companyId: dummyAdmin._id,
      leaveRequests: [
        {
          leaveType: "casual",
          fromDate: new Date("2026-12-10"),
          toDate: new Date("2026-12-12"),
          reason: "Family gathering",
          totalLeaveDays: 2,
          status: "Approved",
        },
      ],
    });
    await dummyLeave.save();

    console.log("\n=======================================================");
    console.log("🎉 DUMMY DATA SEEDING COMPLETE!");
    console.log("=======================================================");
    console.log("1. COMPANY / SUPER ADMIN:");
    console.log("   Email:    admin@bgtpeople.com");
    console.log("   Password: Password@123");
    console.log("-------------------------------------------------------");
    console.log("2. HR MANAGER:");
    console.log("   Email:      hr@bgtpeople.com");
    console.log("   Manager ID: MGR001");
    console.log("   Password:   Password@123");
    console.log("-------------------------------------------------------");
    console.log("3. EMPLOYEE:");
    console.log("   Email:       employee@bgtpeople.com");
    console.log("   Employee ID: EMP001");
    console.log("   Password:    Password@123");
    console.log("=======================================================\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seedDummyData();
