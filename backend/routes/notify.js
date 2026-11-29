import express from "express";
import {
  createNotification,
  getNotifications,
  markAsRead,
  countNotification,
} from "../controllers/notifiy.js";
import { isAuthenticated, isEitherAuthenticated } from "../middleware/auth.js";

const notifyRouter = express.Router();

// SEND notification
notifyRouter.post("/send", isEitherAuthenticated, async (req, res) => {
  const { receiverId, message } = req.body;
  const sender = {
    _id: req.user._id,
    role: req.user.roles, // must be set in auth middleware
  };

  try {
    await createNotification(receiverId, message, sender);
    res.status(200).json({ success: true, message: "Notification sent." });
  } catch (error) {
    console.error("Notification error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to send notification." });
  }
});


// GET all notifications
notifyRouter.get("/see", isEitherAuthenticated, async (req, res) => {
  const receiverId = req.user._id;
  const receiverModel = req.user.roles;

  try {
    const notifications = await getNotifications(receiverId, receiverModel);
    res.status(200).json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error.message);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
});

// GET unread count
notifyRouter.get("/unread-count", isEitherAuthenticated, countNotification);

// PATCH mark as read
notifyRouter.patch("/mark-as-read/:id", isEitherAuthenticated, markAsRead);

export default notifyRouter;
