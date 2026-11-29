import mongoose from "mongoose";
import ManagerAttendance from "../models/managerAttendanceModel.js";

import dotenv from "dotenv";

dotenv.config();


const managerId = new mongoose.Types.ObjectId("683eeccf347990845f8395a9");
const companyId = new mongoose.Types.ObjectId("683eeae9347990845f83952c");

const bangaloreLocation = {
  lat: 12.9716,
  lng: 77.5946,
  address: "Bangalore, Karnataka, India",
};

function generateCheckInOut(date) {
  const checkInHour = 9 + Math.floor(Math.random() * 2); // 9 or 10 AM
  const checkIn = new Date(date);
  checkIn.setHours(checkInHour, 0, 0, 0);

  const workingHours = 9 + Math.random(); // between 9.00 and 10.00
  const checkOut = new Date(checkIn.getTime() + workingHours * 60 * 60 * 1000);

  return {
    checkIn,
    checkOut,
    workingHours: parseFloat(workingHours.toFixed(2)),
  };
}

export const connectDB = async () => {
  try {
    console.log(process.env.MONGO_URI)
    const url = await mongoose.connect("mongodb+srv://rishavraj1234:BGTPEOPLE123@bgt-people.a6bqcxy.mongodb.net/?retryWrites=true&w=majority&appName=BGT-People");
    console.log(`Database is connected ${url.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// const insertAttendance = async () => {
//   try {
   
//     await connectDB(); // uses your existing DB connection function

//     const existingDoc = await ManagerAttendance.findOne({ managerId, companyId });

//     if (!existingDoc) {
//       console.error(" Attendance document not found for manager");
//       return;
//     }

//     const newAttendance = [];

//     // Loop from June 1 to June 11 (inclusive)
//     for (let day = 1; day <= 11; day++) {
//       const date = new Date(`2025-06-${String(day).padStart(2, "0")}T00:00:00Z`);
//       const { checkIn, checkOut, workingHours } = generateCheckInOut(date);

//       newAttendance.push({
//         date: date.toISOString().split("T")[0],
//         checkInCheckOut: [
//           {
//             checkIn,
//             checkOut,
//             checkInLocation: bangaloreLocation,
//             checkOutLocation: bangaloreLocation,
//           },
//         ],
//         workingHours,
//         remarks: "on Time",
//         status: "present",
//       });
//     }

//     // Filter out duplicates if the dates already exist
//     const existingDates = new Set(existingDoc.attendance.map((a) => a.date));
//     const filteredAttendance = newAttendance.filter((entry) => !existingDates.has(entry.date));

//     existingDoc.attendance.push(...filteredAttendance);
//     await existingDoc.save();

//     console.log(`✅ Inserted ${filteredAttendance.length} days of attendance (June 1–11, 2025)`);
//   } catch (err) {
//     console.error("❌ Error inserting attendance:", err);
//   } finally {
//     mongoose.disconnect();
//   }
// };

// insertAttendance();


const deleteFirstAttendance = async () => {
  try {
    await connectDB();

    const doc = await ManagerAttendance.findOne({ managerId, companyId });

    if (!doc) {
      console.log(" Document not found");
      return;
    }

    if (doc.attendance.length === 0) {
      console.log("⚠️ Attendance array is already empty");
      return;
    }

    // Optional: log the date you're deleting
    console.log(" Deleting:", doc.attendance[0]);

    // Remove 0th index
    doc.attendance.splice(0, 1);

    await doc.save();
    console.log("✅ First attendance entry deleted");
  } catch (err) {
    console.error("❌ Error:", err);
  } finally {
    mongoose.disconnect();
  }
};

deleteFirstAttendance();