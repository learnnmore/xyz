import Sprint from "../models/sprintModel.js";
import Work from "../models/workModel.js";
import Project from "../models/projectModel.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import ErrorHandler from "../utils/ErrorHandler.js";

// Create a new sprint
export const createSprint = CatchAsyncError(async (req, res, next) => {
  console.log("=== Sprint Creation Debug ===");
  console.log("Request body:", req.body);
  console.log("User:", req.user);

  const { name, projectId, startDate, endDate, description, goal, status } =
    req.body;

  console.log("Extracted data:", {
    name,
    projectId,
    startDate,
    endDate,
    description,
    goal,
    status,
  });

  // Validate required fields
  if (!name || !projectId || !startDate || !endDate) {
    console.log("Validation failed - missing fields");
    return next(new ErrorHandler("Missing required fields", 400));
  }

  try {
    // Check if project exists
    console.log("Checking if project exists:", projectId);
    const project = await Project.findById(projectId);
    if (!project) {
      console.log("Project not found");
      return next(new ErrorHandler("Project not found", 404));
    }
    console.log("Project found:", project.name);

    // Create sprint - handle case where user might not be authenticated
    console.log("Creating sprint...");
    const sprintData = {
      name,
      project: projectId,
      startDate,
      endDate,
      description,
      goal,
      status: status || "planned",
      createdBy: req.user?._id || project.manager || null, // Use project manager as fallback
    };
    console.log("Sprint data:", sprintData);

    const sprint = await Sprint.create(sprintData);
    console.log("Sprint created successfully:", sprint._id);

    res.status(201).json({
      success: true,
      message: "Sprint created successfully",
      sprint,
    });
  } catch (error) {
    console.log("Error creating sprint:", error.message);
    console.log("Error details:", error);
    return next(new ErrorHandler(error.message, 500));
  }
});

// Get all sprints for a project
export const getProjectSprints = CatchAsyncError(async (req, res, next) => {
  console.log("=== Get Project Sprints Debug ===");
  console.log("Project ID:", req.params.projectId);
  console.log("User:", req.user);
  
  const { projectId } = req.params;

  try {
    const sprints = await Sprint.find({ project: projectId })
      .populate("works", "title status priority dueDate")
      .populate("createdBy", "name email")
      .sort({ startDate: 1 });

    console.log("Found sprints:", sprints.length);
    console.log("Sprints:", sprints);

    res.status(200).json({
      success: true,
      sprints,
    });
  } catch (error) {
    console.log("Error fetching sprints:", error);
    return next(new ErrorHandler(error.message, 500));
  }
});

// Get sprint by ID with details
export const getSprintById = CatchAsyncError(async (req, res, next) => {
  const { sprintId } = req.params;

  const sprint = await Sprint.findById(sprintId)
    .populate({
      path: "works",
      populate: {
        path: "assignedTo",
        select: "name email profileImage",
      },
    })
    .populate("createdBy", "name email")
    .populate("project", "name");

  if (!sprint) {
    return next(new ErrorHandler("Sprint not found", 404));
  }

  res.status(200).json({
    success: true,
    sprint,
  });
});

// Update sprint
export const updateSprint = CatchAsyncError(async (req, res, next) => {
  const { sprintId } = req.params;
  const updateData = req.body;

  const sprint = await Sprint.findByIdAndUpdate(
    sprintId,
    {
      ...updateData,
      updatedBy: req.user._id,
    },
    { new: true, runValidators: true }
  ).populate("works", "title status priority dueDate");

  if (!sprint) {
    return next(new ErrorHandler("Sprint not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Sprint updated successfully",
    sprint,
  });
});

// Delete sprint
export const deleteSprint = CatchAsyncError(async (req, res, next) => {
  const { sprintId } = req.params;

  const sprint = await Sprint.findById(sprintId);
  if (!sprint) {
    return next(new ErrorHandler("Sprint not found", 404));
  }

  // Remove sprintId from all works assigned to this sprint
  await Work.updateMany({ sprintId: sprintId }, { $unset: { sprintId: 1 } });

  await Sprint.findByIdAndDelete(sprintId);

  res.status(200).json({
    success: true,
    message: "Sprint deleted successfully",
  });
});

// Assign work to sprint
export const assignWorkToSprint = CatchAsyncError(async (req, res, next) => {
  const { workId, sprintId } = req.body;

  if (!workId || !sprintId) {
    return next(new ErrorHandler("Work ID and Sprint ID are required", 400));
  }

  // Check if sprint exists
  const sprint = await Sprint.findById(sprintId);
  if (!sprint) {
    return next(new ErrorHandler("Sprint not found", 404));
  }

  // Check if work exists
  const work = await Work.findById(workId);
  if (!work) {
    return next(new ErrorHandler("Work not found", 404));
  }

  // Update work with sprint assignment
  const updatedWork = await Work.findByIdAndUpdate(
    workId,
    { sprintId },
    { new: true }
  ).populate("assignedTo", "name email profileImage");

  // Add work to sprint's works array if not already there
  if (!sprint.works.includes(workId)) {
    sprint.works.push(workId);
    await sprint.save();
  }

  res.status(200).json({
    success: true,
    message: "Work assigned to sprint successfully",
    work: updatedWork,
  });
});

// Remove work from sprint
export const removeWorkFromSprint = CatchAsyncError(async (req, res, next) => {
  const { workId, sprintId } = req.body;

  if (!workId || !sprintId) {
    return next(new ErrorHandler("Work ID and Sprint ID are required", 400));
  }

  // Update work to remove sprint assignment
  const updatedWork = await Work.findByIdAndUpdate(
    workId,
    { $unset: { sprintId: 1 } },
    { new: true }
  ).populate("assignedTo", "name email profileImage");

  // Remove work from sprint's works array
  await Sprint.findByIdAndUpdate(sprintId, {
    $pull: { works: workId },
  });

  res.status(200).json({
    success: true,
    message: "Work removed from sprint successfully",
    work: updatedWork,
  });
});

// Get sprint statistics
export const getSprintStats = CatchAsyncError(async (req, res, next) => {
  const { projectId } = req.params;

  const sprints = await Sprint.find({ project: projectId }).populate(
    "works",
    "status priority"
  );

  const stats = sprints.map((sprint) => {
    const totalWorks = sprint.works.length;
    const completedWorks = sprint.works.filter(
      (work) => work.status === "Done"
    ).length;
    const inProgressWorks = sprint.works.filter(
      (work) => work.status === "In Progress"
    ).length;
    const todoWorks = sprint.works.filter(
      (work) => work.status === "To Do"
    ).length;

    return {
      sprintId: sprint._id,
      sprintName: sprint.name,
      status: sprint.status,
      totalWorks,
      completedWorks,
      inProgressWorks,
      todoWorks,
      progress:
        totalWorks > 0 ? Math.round((completedWorks / totalWorks) * 100) : 0,
      startDate: sprint.startDate,
      endDate: sprint.endDate,
    };
  });

  res.status(200).json({
    success: true,
    stats,
  });
});

// Get current active sprint for a project
export const getCurrentSprint = CatchAsyncError(async (req, res, next) => {
  const { projectId } = req.params;

  const currentSprint = await Sprint.findOne({
    project: projectId,
    status: "active",
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() },
  }).populate("works", "title status priority dueDate assignedTo");

  res.status(200).json({
    success: true,
    currentSprint,
  });
});
