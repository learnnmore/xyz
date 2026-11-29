import QuickLinkModal from "../models/quickLinkModal.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";

export const getQuickLinks = async (req, res, next) => {
  try {
    const userId = req.user._id;
    console.log(userId);

    const quickLinks = await QuickLinkModal.find({
      $or: [{ employeeId: userId }, { managerId: userId }],
    });

    if (!quickLinks || quickLinks.length === 0) {
      return res.status(200).json({
        message: "No quick links found for this user",
        quickLinks: [],
      });
    }

    res.status(200).json({
      message: "Quick links retrieved successfully",
      quickLinks,
    });
  } catch (error) {
    console.error("Error fetching quick links:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createQuickLink = async (req, res, next) => {
  try {
    const { title, url } = req.body;

    const newLinkData = {
      title,
      url,
    };

    if (req.user.role === "manager") {
      newLinkData.managerId = req.user._id;
    } else {
      newLinkData.employeeId = req.user._id;
    }

    const newLink = await QuickLinkModal.create(newLinkData);

    res.status(201).json({
      message: "Quick link created successfully",
      quickLink: newLink,
    });
  } catch (error) {
    console.error("Error creating quick link:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
export const updateQuickLink = async (req, res, next) => {
  try {
    const quickLinkId = req.params.id;
    const { title, url } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;

    const quickLink = await QuickLinkModal.findById(quickLinkId);

    if (!quickLink) {
      return res.status(404).json({ message: "Quick link not found" });
    }

    if (
      (userRole === "employee" &&
        quickLink.employeeId?.toString() !== userId.toString()) ||
      (userRole === "manager" &&
        quickLink.managerId?.toString() !== userId.toString())
    ) {
      return res
        .status(403)
        .json({ message: "Unauthorized to update this quick link" });
    }

    if (title) quickLink.title = title;
    if (url) quickLink.url = url;

    const updatedQuickLink = await quickLink.save();

    res.status(200).json({
      message: "Quick link updated successfully",
      quickLink: updatedQuickLink,
    });
  } catch (error) {
    console.error("Error updating quick link:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
export const deleteQuickLink = async (req, res, next) => {
  try {
    const quickLinkId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    const quickLink = await QuickLinkModal.findById(quickLinkId);

    if (!quickLink) {
      return res.status(404).json({ message: "Quick link not found" });
    }

    if (
      (userRole === "employee" &&
        quickLink.employeeId?.toString() !== userId.toString()) ||
      (userRole === "manager" &&
        quickLink.managerId?.toString() !== userId.toString())
    ) {
      return res
        .status(403)
        .json({ message: "Unauthorized to delete this quick link" });
    }

    await QuickLinkModal.findByIdAndDelete(quickLinkId);

    res.status(200).json({
      message: "Quick link deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting quick link:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
