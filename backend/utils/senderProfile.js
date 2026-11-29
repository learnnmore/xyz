import Admin from "../models/adminModal.js";
import Manager from "../models/managerModal.js";
import Onboarding from "../models/onboardingModal.js";

const senderProfile = async (id, model) => {
  if (model === "Onboarding") {
    const onboardingUser = await Onboarding.findById(id).lean();
    if (!onboardingUser) return { name: "Unknown", avatarUrl: "" };
    return {
      name: onboardingUser.jobInfo?.name || "Unknown",
      avatarUrl: onboardingUser.profileImage || "",
    };
  } else if (model === "Manager") {
    const managerUser = await Manager.findById(id).lean();
    if (!managerUser) return { name: "Unknown", avatarUrl: "" };
    return {
      name: managerUser?.name || "Unknown",
      avatarUrl: managerUser?.managerProfile || "",
    };
  } else if (model === "Admin") {
    const adminUser = await Admin.findById(id).lean();
    if (!adminUser) return { name: "Unknown", avatarUrl: "" };
    return {
      name: adminUser.name || "Unknown",
      avatarUrl: adminUser.image || "",
    };
  } else {
    return { name: "Unknown", avatarUrl: "" };
  }
};

export default senderProfile
