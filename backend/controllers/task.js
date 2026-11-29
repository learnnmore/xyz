import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Manager from "../models/managerModal.js";
import Onboarding from "../models/onboardingModal.js";
import Task from "../models/taskModel.js";


export const createTask = CatchAsyncError(
  async (req, res, next) =>{
    console.log(req.body)
    try {
    const {
      title,
      description,
      assignedBy, // just the ObjectId
      assignedTo,
      dueDate,
    } = req.body;

    // Step 1: Try to find assignedBy in Manager collection
    let assignedByModel = null;

    const manager = await Manager.findById(assignedBy);
    
    if (manager) {
      assignedByModel = "Manager";
    } else {
      const employee = await Onboarding.findById(assignedBy);
      if (employee) {
        assignedByModel = "Onboarding";
      } else {
        return res.status(404).json({ error: "AssignedBy user not found in either collection." });
      }
    }

    // Step 2: Create task
    const newTask = new Task({
      title,
      description,
      assignedBy,
      assignedByModel,
      assignedTo,
      dueDate,
    });

    await newTask.save();
   
    res.status(201).json({
      message: "Task created successfully",
      task: newTask,
    });


  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ error: "Server error while creating task" });
  } 
  }
);


export const getAllTasks = CatchAsyncError(
  async (req, res, next) => {
    const { managerId } = req.params;
  try {
    const tasks = await Task.find({ assignedBy: managerId })
      .populate("assignedTo", "jobInfo.name jobInfo.designation") 
      .sort({ dueDate: 1 }); // optional: sort by due date

   

    if (!tasks || tasks.length === 0) {
      return res.status(404).json({ success: true, message: "No tasks found for this manager" });
    }
      console.log(tasks)

    res.status(200).json({success:true,message:"fetched successfully",tasks});
  } catch (error) {
    console.error("Error fetching assigned tasks:", error);
    res.status(500).json({success:false, message: "Failed to fetch assigned tasks" });
  }
  }
);

export const getTasks = CatchAsyncError(
  async (req, res, next) => {
    console.log(req.params)
 
  const { employeeId } = req.params;
  try {
    const tasks = await Task.find({ assignedTo: employeeId })
      .populate("assignedBy", "jobInfo.name jobInfo.designation") 
      .sort({ dueDate: 1 }); // optional: sort by due date

    if (!tasks || tasks.length === 0) {
      return res.status(404).json({ success: true, message: "No tasks found for this employee" });
    }

    res.status(200).json({success:true,message:"fetched successfully",tasks});
  } catch (error) {
    console.error("Error fetching assigned tasks:", error);
    res.status(500).json({success:false, message: "Failed to fetch assigned tasks" });
  }
  }
);


export const updateTask = CatchAsyncError(
  async (req, res, next) => {
    const { taskId } = req.params;
    const { status } = req.body;
try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await Task.findByIdAndUpdate(
      taskId,
      { status },
      { new: true }
    );

    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.status(200).json({ message: 'Status updated', task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while updating status' });
  }
}
); 


export const submitTask = CatchAsyncError(async (req, res, next) => {
  try {
    console.log("Request received");
    console.log(req.body, "Body");
    console.log(req.params, "Params");

    const { taskId } = req.params;
    const { text } = req.body;
    const files = req.files;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.responses.push({
      text,
      attachments: files.map((file) => ({
        filename: file.filename,
        path: file.path,
      })),
      submittedAt: new Date(),
    });

    await task.save();

    res.status(200).json({ message: 'Response submitted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error submitting response' });
  }
});
