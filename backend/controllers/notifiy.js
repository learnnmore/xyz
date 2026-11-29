import { io } from "../index.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Admin from "../models/adminModal.js";
import Manager from "../models/managerModal.js";
import Notify from "../models/notifyModal.js";
import Onboarding from "../models/onboardingModal.js";


export const createNotification = async (receiverId, message, sender) => {
  try {
    // Step 1: Save notification
    const notification = new Notify({
      senderId: sender._id,
      senderModel: sender.role, // 'Admin', 'Manager', 'Onboarding'
      receiverId,
      receiverModel: "Onboarding",
      message,
    });

    await notification.save();

    // Step 2: Populate sender details
    const modelMap = {
      Admin,
      Manager,
      Onboarding,
    };

    const SenderModel = modelMap[sender.role];
    let senderDetails = {
      name: "System",
      email: "system@example.com",
    };

    if (SenderModel) {

      if(sender.role === "Onboarding") 
      {
        const senderDoc = await Onboarding.findById(sender._id).select("jobInfo.name jobInfo.email");
         if (senderDoc) {
        senderDetails = {
          name: senderDoc.jobInfo.name,
          email: senderDoc.jobInfo.email,
          
        };
      }
      }
        

      else if (sender.role === "Manager")

     {
     const senderDoc = await SenderModel.findById(sender._id).select("name email");
 if (senderDoc) {
        senderDetails = {
          name: senderDoc.name,
          email: senderDoc.email,
          
        };
      }
     }
        
      
     

    }

    console.log(notification)

    // Step 3: Emit real-time notification
    io.to(receiverId.toString()).emit("newNotification", {
      _id: notification._id,
      message: notification.message,
      title: "new notification",
      sender: senderDetails,
      createdAt: notification.createdAt,
      unread: true,
    });

  } catch (error) {
    console.error("Create Notification Error:", error.message);
    throw error;
  }
};




//get notifications

export const getNotifications = async (receiverId, receiverModel) => {
  try {
    const notifications = await Notify.find({
      receiverId,
      receiverModel,
    })
      .sort({ createdAt: -1 })
      .lean();

    const modelMap = {
      Admin,
      Manager,
      Onboarding,
    };

    for (let note of notifications) {
      const modelName = note.senderModel;
      const model = modelMap[modelName];

      if (!model) {
        console.warn(`Model not found for senderModel: ${modelName}`);
        note.sender = null;
        continue;
      }

      const senderData = await model.findById(note.senderId).select("jobInfo.name name email");
      note.sender = senderData;
    }

    return notifications;
  } catch (error) {
    console.error("Fetch Notifications Error:", error.message);
    throw error;
  }
};

// MARK as Read
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notify.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

   
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// UNREAD COUNT
export const countNotification = CatchAsyncError(async (req, res) => {
  const receiverId = req.user._id;
  const receiverModel = req.user.roles;

  const count = await Notify.countDocuments({
    receiverId,
    receiverModel,
    isRead: false,
  });

  res.json({ count });
});
