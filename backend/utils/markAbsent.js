import moment from "moment";
import Attendance from "../models/attendanceModal.js";
import Onboarding from "../models/onboardingModal.js";

export const markAbsentForToday = async () => {
  try {
    const today = moment().format("YYYY-MM-DD");
    const allEmployees = await Onboarding.find({ role: "employee" });

    for (const employee of allEmployees) {
      let attendanceDoc = await Attendance.findOne({
        employeeId: employee._id,
      });

      if (!attendanceDoc) {
        attendanceDoc = new Attendance({
          employeeId: employee._id,
          attendance: [
            {
              date: today,
              checkInCheckOut: [],
              workingHours: 0,
              remarks: "not present",
              status: "absent",
            },
          ],
        });
      } else {
        const alreadyMarked = attendanceDoc.attendance.some(
          (att) => att.date === today
        );

        if (!alreadyMarked) {
          attendanceDoc.attendance.push({
            date: today,
            checkInCheckOut: [],
            workingHours: 0,
            remarks: "not present",
            status: "absent",
          });
        }
      }

      await attendanceDoc.save();
    }

    console.log("Absent marking done", today);
  } catch (error) {
    console.error("Error marking absent", error.message);
  }
};
