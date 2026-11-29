import { io } from "../index.js";
import Notification from "../models/notificationModal.js";

export const createNotification = async (employeeId, message) => {
    try {
        const notification = new Notification({
            employeeId,
            message,
        });

        await notification.save();
        console.log('Notification created', notification);
        io.to(employeeId).emit("newNotification", { message });
    } catch (error) {
        console.error(error.message);
    }
};

export const getNotifications = async (employeeId) => {
    try {
        const notifications = await Notification.find({ employeeId }).sort({ createdAt: -1 });
        console.log('Notifications', notifications);
        return notifications;
    } catch (error) {
        console.error(error.message);
    }
};
