import Onboarding from "../models/onboardingModal.js";

export const BirthdayWish = async (companyId) => {
  try {
    const today = new Date();
    const targetDay = today.getDate();
    const targetMonth = today.getMonth() + 1;

    const employees = await Onboarding.find({
      companyId,
      $expr: {
        $and: [
          { $eq: [{ $dayOfMonth: "$personalInfo.birthDate" }, targetDay] },
          { $eq: [{ $month: "$personalInfo.birthDate" }, targetMonth] },
        ],
      },
    }).select(
      "jobInfo.name jobInfo.employeeId jobInfo.email jobInfo.department  profileImage.url"
    );

    

    return employees;
  } catch (error) {
    console.error("Error in BirthdayWish:", error.message);
    throw error;
  }
};
