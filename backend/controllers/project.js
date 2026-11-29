import Project from "../models/projectModel.js";
import { CatchAsyncError } from "../middleware/CatchAsyncError.js";
import Work from "../models/workModel.js";
import { createNotification } from "./notifiy.js";
import Onboarding from "../models/onboardingModal.js";
import Manager from "../models/managerModal.js";
import Attachment from "../models/AttachmentModel.js";

import fs from "fs";
import path from "path";

import cloudinary from "../utils/cloudinaryConfig.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import mongoose from "mongoose";

export const createProject = CatchAsyncError(async (req, res, next) => {
  const { name, startDate, endDate, description, teamMembers } = req.body;

  const { _id, companyId } = req.user;

  const company = companyId;
  const manager = _id;
  if (!name || !company || !manager || !teamMembers) {
    return res
      .status(400)
      .json({ message: "All required fields must be filled." });
  }

  if (!Array.isArray(teamMembers) || teamMembers.length === 0) {
    return res
      .status(400)
      .json({ message: "At least one team member is required." });
  }

  const teamLeader = teamMembers.find((emp) => emp.isTeamLeader);

  const newProject = new Project({
    name,
    company,
    manager,
    startDate,
    endDate,
    description,
    teamLeader: teamLeader ? teamLeader._id : null,
    teamMembers: teamMembers.map((emp) => emp._id),
  });

  await newProject.save();

  res.status(201).json({
    message: "Project created and employees assigned successfully",
    project: newProject,
  });
});

export const getAllProjects = CatchAsyncError(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = { manager: req.user._id };

  const totalProjects = await Project.countDocuments(query);
  const projects = await Project.find(query)
    .sort({ createdAt: -1 })
    // .populate("works", "title status dueDate")
    .populate("company", "name")
    .populate("manager", "name")
    .populate("teamLeader", "jobInfo.name profileImage.url")
    .populate("teamMembers", "jobInfo.name role profileImage.url")
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    message: "Projects fetched successfully",
    projects,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalProjects / limit),
      totalProjects,
    },
  });
});

// added newly
export const updateProject = CatchAsyncError(async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      status,
      startDate,
      endDate,
      progress,
      teamLeader, // optional
      teamMembers, // required
    } = req.body;

    // Validate required fields
    if (!name || !teamMembers || teamMembers.length === 0) {
      return res
        .status(400)
        .json({ message: "Name and team members are required." });
    }

    // Build update object
    const updateFields = {
      name,
      description,
      status,
      startDate,
      endDate,
      progress,
      teamMembers,
    };

    // Only add teamLeader if it's provided
    if (teamLeader) {
      updateFields.teamLeader = teamLeader;
    }

    if (teamLeader !== undefined) {
      updateFields.teamLeader = teamLeader || null;
    }

    const updatedProject = await Project.findByIdAndUpdate(id, updateFields, {
      new: true,
    })
      .populate("teamLeader", "name")
      .populate("teamMembers", "name")
      .populate("manager", "name")
      .populate("company", "name");

    if (!updatedProject) {
      return next(new ErrorHandler("Project not found.", 400));
    }

    res.status(200).json({
      message: "Project updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    console.error("Update Project Error:", error);
    return next(new ErrorHandler("Internal server error", 500));
  }
});

//delete pro
export const deleteProject = CatchAsyncError(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (project.manager.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("Unauthorized.", 403));
  }
  await project.deleteOne();
  res.status(200).json({ message: "Deleted" });
});

export const getTeamLeaderProjects = CatchAsyncError(async (req, res, next) => {
  const projects = await Project.find({ teamLeader: req.user._id })
    .populate("company", "name")
    .populate("manager", "name")
    .populate("teamLeader", "jobInfo.name profileImage.url")
    .populate("teamMembers", "jobInfo.name profileImage.url");

  // Return empty array with 200 status if no projects found
  res.status(200).json({
    message:
      projects.length > 0
        ? "Projects fetched successfully"
        : "No projects found for this team leader",
    projects: projects || [],
  });
});

export const addTask = CatchAsyncError(async (req, res, next) => {
  try {
    const { projectId } = req.params;
    console.log(req.body);
    const { name, assignedTo, status, priority, labels, dueDate, progress } =
      req.body;

    const sender = {
      _id: req.user._id,
      role: req.user.roles, // assumed set by auth middleware
    };
    console.log(sender);
    console.log(req.body);

    if (
      !name ||
      !assignedTo ||
      !status ||
      !priority ||
      !Array.isArray(assignedTo) ||
      assignedTo.length === 0
    ) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // Filter out invalid assignedTo entries
    const validAssignees = assignedTo.filter(
      (item) => item && item._id && item.model
    );

    if (validAssignees.length === 0) {
      return res
        .status(400)
        .json({ message: "AssignedTo must contain valid members." });
    }

    const assignedToIds = validAssignees.map((item) => item._id);
    const assignedToModels = validAssignees.map((item) => item.model);

    const newWork = new Work({
      title: name,
      assignedTo: assignedToIds,
      assignedToModel: assignedToModels,
      project: project._id,
      priority,
      dueDate,
      status,
      labels,
      progress: progress || 0,
    });

    const savedWork = await newWork.save();

    project.works.push(savedWork._id);
    await project.save();

    const message = `New task "${name}" has been assigned to you.`;
    for (const receiver of validAssignees) {
      await createNotification(receiver._id, message, sender);
    }

    res.status(201).json({
      message: "Task added successfully",
      task: savedWork,
    });
  } catch (error) {
    console.error("Error adding task:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export const getAllTasks = CatchAsyncError(async (req, res, next) => {
  const tasks = await Work.find({ project: req.params.projectId }).populate(
    "project",
    "name assignedTo assignedToModel"
  );

  if (!tasks || tasks.length === 0) {
    return res.status(200).json({ message: "No tasks found.", tasks: [] });
  }

  // Gather all assigned user IDs
  const onboardingIds = new Set();
  const managerIds = new Set();

  tasks.forEach((task) => {
    task.assignedTo?.forEach((userId, index) => {
      const model = task.assignedToModel?.[index];
      if (model === "Manager") managerIds.add(userId.toString());
      else if (model === "Onboarding") onboardingIds.add(userId.toString());
    });
  });

  // Fetch all related users
  const [onboardingUsers, managerUsers] = await Promise.all([
    Onboarding.find({ _id: { $in: Array.from(onboardingIds) } }).select(
      "jobInfo.name jobInfo.email profileImage.url"
    ),
    Manager.find({ _id: { $in: Array.from(managerIds) } }).select(
      "name email managerProfile.url"
    ),
  ]);

  const onboardingMap = new Map(
    onboardingUsers.map((u) => [u._id.toString(), u])
  );
  const managerMap = new Map(managerUsers.map((u) => [u._id.toString(), u]));

  const enrichedTasks = tasks.map((task) => {
    const assignedTo = (task.assignedTo || [])
      .map((userId, index) => {
        const model = task.assignedToModel?.[index];
        const idStr = userId.toString();

        if (model === "Manager") {
          const manager = managerMap.get(idStr);
          if (!manager) return null;
          return {
            _id: manager._id,
            name: manager.name,
            email: manager.email,
            profileImage: manager.managerProfile?.url || null,
            role: "Manager",
          };
        }

        if (model === "Onboarding") {
          const onboarding = onboardingMap.get(idStr);
          if (!onboarding) return null;
          return {
            _id: onboarding._id,
            name: onboarding.jobInfo?.name || "",
            email: onboarding.jobInfo?.email || "",
            profileImage: onboarding.profileImage?.url || null,
            role: "Onboarding",
          };
        }

        return null;
      })
      .filter(Boolean);

    return {
      _id: task._id,
      title: task.title,
      status: task.status,
      dueDate: task.dueDate,
      priority: task.priority,
      progress: task.progress,
      project: task.project,
      comments: task.comments || [],
      subtasks: task.subtasks || [],
      assignedTo,
    };
  });

  res.status(200).json({
    message: "Tasks fetched successfully",
    tasks: enrichedTasks,
  });
});

export const getAllManagerTasks = CatchAsyncError(async (req, res, next) => {
  const { page = 1, limit = 3 } = req.query;

  const projects = await Project.find({ manager: req.user._id })
    .populate("company", "name")
    .populate("manager", "name")
    .populate({
      path: "works",
      select:
        "title status labels dueDate priority progress assignedTo assignedToModel",
      populate: {
        path: "project",
        select: "name",
      },
    });

  if (!projects || projects.length === 0) {
    return res
      .status(200)
      .json({ message: "No projects found for this manager.", tasks: [] });
  }

  const allTasks = projects.flatMap((project) =>
    project.works.map((task) => ({
      ...task.toObject(),
      projectName: project.name,
      projectId: project._id,
    }))
  );

  if (allTasks.length === 0) {
    return res
      .status(200)
      .json({ message: "No tasks found for this manager.", tasks: [] });
  }

  // Enrich assignedTo users
  const onboardingIds = new Set();
  const managerIds = new Set();

  allTasks.forEach((task) => {
    task.assignedTo?.forEach((userId, index) => {
      const model = task.assignedToModel?.[index];
      if (model === "Manager") managerIds.add(userId.toString());
      else if (model === "Onboarding") onboardingIds.add(userId.toString());
    });
  });

  const [onboardingUsers, managerUsers] = await Promise.all([
    Onboarding.find({ _id: { $in: Array.from(onboardingIds) } }).select(
      "jobInfo.name jobInfo.email profileImage.url"
    ),
    Manager.find({ _id: { $in: Array.from(managerIds) } }).select(
      "name email managerProfile.url"
    ),
  ]);

  const onboardingMap = new Map(
    onboardingUsers.map((u) => [u._id.toString(), u])
  );
  const managerMap = new Map(managerUsers.map((u) => [u._id.toString(), u]));

  const enrichedTasks = allTasks.map((task) => {
    const populatedAssignedTo = task.assignedTo
      ?.map((userId, index) => {
        const model = task.assignedToModel?.[index];
        const idStr = userId.toString();

        if (model === "Manager") {
          const user = managerMap.get(idStr);
          if (!user) return null;
          return {
            _id: user._id,
            name: user.name,
            email: user.email,
            profileImage: user.managerProfile?.url || null,
            role: "Manager",
          };
        } else if (model === "Onboarding") {
          const user = onboardingMap.get(idStr);
          if (!user) return null;
          return {
            _id: user._id,
            name: user.jobInfo?.name || "",
            email: user.jobInfo?.email || "",
            profileImage: user.profileImage?.url || null,
            role: "Onboarding",
          };
        }

        return null;
      })
      .filter(Boolean);

    return {
      _id: task._id,
      title: task.title,
      assignedTo: populatedAssignedTo,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      progress: task.progress || 0,
      projectName: task.projectName,
      labels: task.labels,
      projectId: task.projectId,
    };
  });

  // ✅ Pagination
  const startIndex = (parseInt(page) - 1) * parseInt(limit);
  const paginatedTasks = enrichedTasks.slice(
    startIndex,
    startIndex + parseInt(limit)
  );

  res.status(200).json({
    message: "Tasks fetched successfully",
    totalTasks: enrichedTasks.length,
    currentPage: parseInt(page),
    totalPages: Math.ceil(enrichedTasks.length / limit),
    tasks: paginatedTasks,
  });
});

export const updateTaskStatus = CatchAsyncError(async (req, res, next) => {
  const { taskId } = req.params;
  const { status, sprintId } = req.body;

  if (!taskId || !status) {
    return res
      .status(400)
      .json({ message: "Task ID and status are required." });
  }

  const task = await Work.findById(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  task.status = status;

  // Update sprintId if provided
  if (sprintId !== undefined) {
    task.sprintId = sprintId;
  }

  await task.save();

  res.status(200).json({
    message: "Task status updated successfully",
    task,
  });
});

export const updateTaskPriority = CatchAsyncError(async (req, res, next) => {
  const { taskId } = req.params;
  const { priority } = req.body;

  if (!taskId || !priority) {
    return res
      .status(400)
      .json({ message: "Task ID and priority are required." });
  }

  const task = await Work.findById(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  task.priority = priority;
  await task.save();

  res.status(200).json({
    message: "Task priority updated successfully",
    task,
  });
});

export const deleteTask = CatchAsyncError(async (req, res) => {
  const { taskId } = req.params;

  try {
    if (!taskId) {
      return res.status(400).json({ message: "Task ID is required." });
    }

    const task = await Work.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    await task.deleteOne();

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting task:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
});

export const getMyProjects = CatchAsyncError(async (req, res, next) => {
  const userId = req.user._id;

  const projects = await Project.find({
    teamMembers: userId,
    teamLeader: { $ne: userId },
  })
    .populate("company", "name")
    .populate("manager", "name")
    .populate("teamLeader", "jobInfo.name")
    .populate("teamMembers", "jobInfo.name");

  // Return empty array with 200 status if no projects found
  res.status(200).json({
    message:
      projects.length > 0
        ? "Projects fetched successfully"
        : "No projects found for this user",
    projects: projects || [],
  });
});

export const getTasks = CatchAsyncError(async (req, res, next) => {
  const { projectId } = req.params;
  const userId = req.user._id;

  console.log(projectId);
  if (!projectId) {
    return res.status(400).json({ message: "Project ID is required" });
  }

  // Find tasks for this project assigned to the current user
  const tasks = await Work.find({
    project: projectId,
    assignedTo: req.user._id,
  })
    .populate("comments.byManager", "name")
    .populate("comments.byOnboarding", "jobInfo.name")
    .exec();

  // console.log(tasks)

  res.json(tasks);
});

export const submitTaskComment = CatchAsyncError(async (req, res) => {
  const { taskId } = req.params;
  const { text } = req.body;
  const userId = req.user._id;
  const userRole = req.user.roles;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Comment text is required." });
  }

  const work = await Work.findById(taskId);
  if (!work) {
    return res.status(404).json({ message: "Task not found." });
  }

  let attachmentIds = [];
  if (req.files && req.files.length > 0) {
    const attachments = await Promise.all(
      req.files.map(async (file) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const isImage = [".jpg", ".jpeg", ".png"].includes(ext);

        const uploadResult = await cloudinary.uploader.upload(file.path, {
          folder: "bgt-comments",
          resource_type: isImage ? "image" : "raw",
          type: "upload",
          access_mode: "public",
        });

        fs.unlinkSync(file.path); // clean up local file

        const attachmentDoc = await Attachment.create({
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          fileUrl: uploadResult.secure_url,
          uploadedById: userId,
          uploadedByModel: userRole === "Manager" ? "Manager" : "Onboarding",
          category: "Report",
        });

        return attachmentDoc;
      })
    );

    attachmentIds = attachments.map((a) => a._id);

    // Optional: store attachments in work.documents
    attachmentIds.forEach((id) => {
      if (!work.documents.includes(id)) {
        work.documents.push(id);
      }
    });
  }

  // Create comment object based on user role
  const comment = {
    text: text.trim(),
    createdAt: new Date(),
    attachments: attachmentIds,
  };

  // Set the appropriate user reference based on role
  if (userRole === "Manager") {
    comment.byManager = userId;
  } else if (userRole === "Onboarding") {
    comment.byOnboarding = userId;
  } else {
    // Handle other roles or default to Onboarding
    comment.byOnboarding = userId;
  }

  work.comments.push(comment);
  await work.save();

  // Populate the comment with user details for response
  const populatedWork = await Work.findById(taskId)
    .populate("comments.byOnboarding", "jobInfo.name profileImage.url")
    .populate("comments.byManager", "name managerProfile.url")
    .populate("comments.attachments", "fileName fileUrl");

  const savedComment =
    populatedWork.comments[populatedWork.comments.length - 1];

  // Ensure we have the proper name for the response
  let commentWithName = { ...savedComment.toObject() };

  if (savedComment.byOnboarding) {
    commentWithName.authorName =
      savedComment.byOnboarding.jobInfo?.name || "Unknown Team Member";
    commentWithName.authorType = "Team Member";
  } else if (savedComment.byManager) {
    commentWithName.authorName =
      savedComment.byManager.name || "Unknown Manager";
    commentWithName.authorType = "Manager";
  }

  res.status(201).json({
    message: "Comment and attachments saved",
    comment: commentWithName,
  });
});

export const getDocs = CatchAsyncError(async (req, res, next) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "No IDs provided." });
    }

    const files = await Attachment.find({ _id: { $in: ids } });

    const responseMap = {};
    files.forEach((file) => {
      responseMap[file._id.toString()] = file.fileUrl;
    });

    res.json({ responseMap, success: "true" });
  } catch (err) {
    console.error("Error in bulk file fetch:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export const getProjectDetailsWithPerformance = CatchAsyncError(
  async (req, res) => {
    const project = await Project.findById(req.params.id)
      .populate("teamMembers", "jobInfo.name")
      .populate("works");

    const allWorks = await Work.find({ project: project._id });

    const performanceData = await Promise.all(
      project.teamMembers.map(async (member) => {
        // Tasks assigned to this member
        const tasksForMember = allWorks.filter((task) =>
          task.assignedTo.some((id) => id.toString() === member._id.toString())
        );

        // Tasks marked as done
        const completedTasks = tasksForMember.filter(
          (task) => task.status === "Done"
        );

        // Count hours from comments if applicable (e.g., hours stored in comment text or another field)
        // Placeholder: you can customize this to actually read hours from commentSchema if you log hours
        let totalHours = 0;
        for (const task of tasksForMember) {
          for (const comment of task.comments || []) {
            if (comment.byOnboarding?.toString() === member._id.toString()) {
              const match = comment.text.match(/(\d+)\s*hrs/); // e.g., "Logged 3 hrs"
              if (match) totalHours += parseInt(match[1]);
            }
          }
        }

        return {
          _id: member._id,
          name: member.jobInfo.name,
          tasksCompleted: completedTasks.length,
          hoursLogged: totalHours,
        };
      })
    );

    res.json({
      ...project.toObject(),
      teamPerformance: performanceData,
    });
  }
);

export const updateTask = CatchAsyncError(async (req, res, next) => {
  try {
    const { projectId, taskId } = req.params;
    const { name, assignedTo, status, priority, labels, dueDate, progress } =
      req.body;

    // Validate required fields
    if (
      !name ||
      !assignedTo ||
      !Array.isArray(assignedTo) ||
      assignedTo.length === 0
    ) {
      return res
        .status(400)
        .json({ message: "Name and assignedTo are required." });
    }

    // Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // Check if task exists
    const task = await Work.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    // Filter out invalid assignedTo entries
    const validAssignees = assignedTo.filter(
      (item) => item && item._id && item.model
    );

    if (validAssignees.length === 0) {
      return res
        .status(400)
        .json({ message: "AssignedTo must contain valid members." });
    }

    const assignedToIds = validAssignees.map((item) => item._id);
    const assignedToModels = validAssignees.map((item) => item.model);

    // Update task
    const updatedTask = await Work.findByIdAndUpdate(
      taskId,
      {
        title: name,
        assignedTo: assignedToIds,
        assignedToModel: assignedToModels,
        status,
        priority,
        labels,
        dueDate,
        progress,
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export const allWorks = CatchAsyncError(async (req, res) => {
  try {
    const { workIds } = req.body;

    if (!Array.isArray(workIds) || !workIds.length) {
      return res.status(400).json({ message: "Invalid work IDs" });
    }

    let works = await Work.find({ _id: { $in: workIds } })
      .populate("documents", "fileUrl fileName")
      .populate("comments.byOnboarding", "jobInfo.name ")
      .populate("comments.attachments")
      .lean(); // ✅ lean() gives plain JS objects we can mutate

    // Manual population for assignedTo
    for (const work of works) {
      if (!work.assignedTo || !work.assignedToModel) continue;

      const populatedAssignees = await Promise.all(
        work.assignedTo.map(async (id, index) => {
          const model = work.assignedToModel[index];
          if (model === "Onboarding") {
            return await Onboarding.findById(id)
              .select("jobInfo.name profileImage.url")
              .lean();
          } else if (model === "Manager") {
            return await Manager.findById(id)
              .select("name managerProfile.url")
              .lean();
          } else {
            return null;
          }
        })
      );

      // Replace assignedTo with populated values
      work.assignedTo = populatedAssignees.filter(Boolean); // Remove any nulls
    }

    res.status(200).json({ works });
  } catch (error) {
    console.error("Error fetching works in bulk:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export const getProjectById = CatchAsyncError(async (req, res, next) => {
  const { projectId } = req.params;
  const userId = req.user._id;

  if (!projectId) {
    return res.status(400).json({ message: "Project ID is required" });
  }

  const project = await Project.findById(projectId)
    .populate("company", "name")
    .populate("manager", "name")
    .populate("teamLeader", "jobInfo.name profileImage.url")
    .populate("teamMembers", "jobInfo.name role profileImage.url");

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  // Check if user has access to this project (either as team leader, team member, or manager)
  const isTeamLeader = project.teamLeader?._id.toString() === userId.toString();
  const isTeamMember = project.teamMembers.some(
    (member) => member._id.toString() === userId.toString()
  );
  const isManager = project.manager._id.toString() === userId.toString();

  if (!isTeamLeader && !isTeamMember && !isManager) {
    return res.status(403).json({ message: "Access denied to this project" });
  }

  res.status(200).json({
    message: "Project fetched successfully",
    project,
  });
});

export const getTasksBySprint = CatchAsyncError(async (req, res, next) => {
  const { sprintId } = req.params;
  const userId = req.user._id;

  if (!sprintId) {
    return res.status(400).json({ message: "Sprint ID is required" });
  }

  // Find tasks for this sprint assigned to the current user
  const tasks = await Work.find({
    sprintId: sprintId,
    assignedTo: userId,
  })
    .populate("comments.byManager", "name")
    .populate("comments.byOnboarding", "jobInfo.name")
    .exec();

  // Enrich assignedTo users
  const onboardingIds = new Set();
  const managerIds = new Set();

  tasks.forEach((task) => {
    task.assignedTo?.forEach((userId, index) => {
      const model = task.assignedToModel?.[index];
      if (model === "Manager") managerIds.add(userId.toString());
      else if (model === "Onboarding") onboardingIds.add(userId.toString());
    });
  });

  const [onboardingUsers, managerUsers] = await Promise.all([
    Onboarding.find({ _id: { $in: Array.from(onboardingIds) } }).select(
      "jobInfo.name jobInfo.email profileImage.url"
    ),
    Manager.find({ _id: { $in: Array.from(managerIds) } }).select(
      "name email managerProfile.url"
    ),
  ]);

  const onboardingMap = new Map(
    onboardingUsers.map((u) => [u._id.toString(), u])
  );
  const managerMap = new Map(managerUsers.map((u) => [u._id.toString(), u]));

  const enrichedTasks = tasks.map((task) => {
    const assignedTo = (task.assignedTo || [])
      .map((userId, index) => {
        const model = task.assignedToModel?.[index];
        const idStr = userId.toString();

        if (model === "Manager") {
          const manager = managerMap.get(idStr);
          if (!manager) return null;
          return {
            _id: manager._id,
            name: manager.name,
            email: manager.email,
            profileImage: manager.managerProfile?.url || null,
            role: "Manager",
          };
        }

        if (model === "Onboarding") {
          const onboarding = onboardingMap.get(idStr);
          if (!onboarding) return null;
          return {
            _id: onboarding._id,
            name: onboarding.jobInfo?.name || "",
            email: onboarding.jobInfo?.email || "",
            profileImage: onboarding.profileImage?.url || null,
            role: "Onboarding",
          };
        }

        return null;
      })
      .filter(Boolean);

    return {
      _id: task._id,
      title: task.title,
      status: task.status,
      dueDate: task.dueDate,
      priority: task.priority,
      progress: task.progress,
      project: task.project,
      sprintId: task.sprintId,
      comments: task.comments || [],
      subtasks: task.subtasks || [],
      assignedTo,
    };
  });

  res.status(200).json({
    message: "Tasks fetched successfully",
    tasks: enrichedTasks,
  });
});

export const getSprintComments = CatchAsyncError(async (req, res, next) => {
  const { sprintId } = req.params;
  const userId = req.user._id;

  if (!sprintId) {
    return res.status(400).json({ message: "Sprint ID is required" });
  }

  // Find comments for this sprint
  const comments = await Work.find({
    sprintId: sprintId,
    "comments.byOnboarding": userId,
  })
    .populate("comments.byManager", "name")
    .populate("comments.byOnboarding", "jobInfo.name")
    .select("comments")
    .exec();

  // Flatten and filter comments
  const allComments = comments.flatMap((work) =>
    work.comments.filter(
      (comment) =>
        comment.byOnboarding?.toString() === userId.toString() ||
        comment.byManager?.toString() === userId.toString()
    )
  );

  res.status(200).json({
    message: "Comments fetched successfully",
    comments: allComments,
  });
});

export const addSprintComment = CatchAsyncError(async (req, res, next) => {
  const { sprintId } = req.params;
  const { text, projectId } = req.body;
  const userId = req.user._id;
  const userRole = req.user.roles;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Comment text is required." });
  }

  // Find a task in this sprint to add the comment to
  const work = await Work.findOne({
    sprintId: sprintId,
    assignedTo: userId,
  });

  if (!work) {
    return res
      .status(404)
      .json({ message: "No task found in this sprint for you." });
  }

  let attachmentIds = [];
  if (req.files && req.files.length > 0) {
    const attachments = await Promise.all(
      req.files.map(async (file) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const isImage = [".jpg", ".jpeg", ".png"].includes(ext);

        const uploadResult = await cloudinary.uploader.upload(file.path, {
          folder: "bgt-comments",
          resource_type: isImage ? "image" : "raw",
          type: "upload",
          access_mode: "public",
        });

        fs.unlinkSync(file.path); // clean up local file

        const attachmentDoc = await Attachment.create({
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          fileUrl: uploadResult.secure_url,
          uploadedById: userId,
          uploadedByModel: userRole === "Manager" ? "Manager" : "Onboarding",
          category: "Report",
        });

        return attachmentDoc;
      })
    );

    attachmentIds = attachments.map((a) => a._id);
  }

  const comment = {
    text: text.trim(),
    createdAt: new Date(),
    byOnboarding: userRole === "Onboarding" ? userId : undefined,
    byManager: userRole === "Manager" ? userId : undefined,
    attachments: attachmentIds,
  };

  work.comments.push(comment);
  await work.save();

  res.status(201).json({
    message: "Comment added successfully",
    comment,
  });
});

export const updateComment = CatchAsyncError(async (req, res, next) => {
  const { commentId } = req.params;
  const { text } = req.body;
  const userId = req.user._id;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Comment text is required." });
  }

  // Find the work that contains this comment
  const work = await Work.findOne({
    "comments._id": commentId,
  });

  if (!work) {
    return res.status(404).json({ message: "Comment not found." });
  }

  // Find the specific comment
  const comment = work.comments.id(commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found." });
  }

  // Check if user owns this comment
  const isOwner =
    (comment.byOnboarding &&
      comment.byOnboarding.toString() === userId.toString()) ||
    (comment.byManager && comment.byManager.toString() === userId.toString());

  if (!isOwner) {
    return res
      .status(403)
      .json({ message: "You can only edit your own comments." });
  }

  // Update the comment
  comment.text = text.trim();
  comment.updatedAt = new Date();
  await work.save();

  res.status(200).json({
    message: "Comment updated successfully",
    updated: comment,
  });
});

export const deleteComment = CatchAsyncError(async (req, res, next) => {
  const { commentId } = req.params;
  const userId = req.user._id;

  // Find the work that contains this comment
  const work = await Work.findOne({
    "comments._id": commentId,
  });

  if (!work) {
    return res.status(404).json({ message: "Comment not found." });
  }

  // Find the specific comment
  const comment = work.comments.id(commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found." });
  }

  // Check if user owns this comment
  const isOwner =
    (comment.byOnboarding &&
      comment.byOnboarding.toString() === userId.toString()) ||
    (comment.byManager && comment.byManager.toString() === userId.toString());

  if (!isOwner) {
    return res
      .status(403)
      .json({ message: "You can only delete your own comments." });
  }

  // Remove the comment
  work.comments.pull(commentId);
  await work.save();

  res.status(200).json({
    message: "Comment deleted successfully",
  });
});

// Company Project Management Functions
export const getCompanyAllProjects = CatchAsyncError(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  // Handle both admin (company) and user authentication
  const companyId = req.admin?.companyId || req.user?.companyId;

  if (!companyId) {
    return res.status(400).json({ message: "Company ID not found." });
  }

  const query = { company: companyId };

  const totalProjects = await Project.countDocuments(query);
  const projects = await Project.find(query)
    .sort({ createdAt: -1 })
    .populate("company", "name")
    .populate("manager", "name")
    .populate("teamLeader", "jobInfo.name profileImage.url")
    .populate("teamMembers", "jobInfo.name role profileImage.url")
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    message: "Company projects fetched successfully",
    projects,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalProjects / limit),
      totalProjects,
    },
  });
});

export const getCompanyUnassignedProjects = CatchAsyncError(
  async (req, res, next) => {
    // Handle both admin (company) and user authentication
    const companyId = req.admin?.companyId || req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({ message: "Company ID not found." });
    }

    const query = {
      company: companyId,
      $or: [
        { manager: { $exists: false } },
        { manager: null },
        { teamMembers: { $size: 0 } },
      ],
    };

    const projects = await Project.find(query)
      .populate("company", "name")
      .populate("manager", "name")
      .populate("teamLeader", "jobInfo.name profileImage.url")
      .populate("teamMembers", "jobInfo.name role profileImage.url");

    res.status(200).json({
      message: "Unassigned projects fetched successfully",
      projects: projects || [],
    });
  }
);

export const assignProjectToManager = CatchAsyncError(
  async (req, res, next) => {
    const { projectId, managerId } = req.body;

    if (!projectId || !managerId) {
      return res
        .status(400)
        .json({ message: "Project ID and Manager ID are required." });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // Handle both admin (company) and user authentication
    const companyId = req.admin?.companyId || req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({ message: "Company ID not found." });
    }

    // Verify the project belongs to the company
    if (project.company.toString() !== companyId.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized access to this project." });
    }

    // Check if project is already assigned
    if (project.manager && project.status !== "assign") {
      return res
        .status(400)
        .json({ message: "Project is already assigned to a manager." });
    }

    // Update manager if provided
    if (managerId) {
      // Validate manager ID
      if (!mongoose.Types.ObjectId.isValid(managerId)) {
        return res.status(400).json({ message: "Invalid manager ID format." });
      }
      
      // Check if manager exists
      const manager = await Manager.findById(managerId);
      if (!manager) {
        return res.status(404).json({ message: "Manager not found." });
      }
      
      console.log("Updating manager from", project.manager, "to", managerId);
      project.manager = managerId;
      // Update status to "In Progress" when manager is assigned
      if (project.status === "assign") {
        project.status = "In Progress";
      }
    }

    await project.save();

    res.status(200).json({
      message: "Project assigned to manager successfully",
      project,
    });
  }
);

export const assignProjectToEmployees = CatchAsyncError(
  async (req, res, next) => {
    const { projectId, teamMembers } = req.body;

    if (!projectId || !teamMembers || !Array.isArray(teamMembers)) {
      return res
        .status(400)
        .json({ message: "Project ID and team members array are required." });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // Handle both admin (company) and user authentication
    const companyId = req.admin?.companyId || req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({ message: "Company ID not found." });
    }

    // Verify the project belongs to the company
    if (project.company.toString() !== companyId.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized access to this project." });
    }

    // Validate team member IDs
    for (const memberId of teamMembers) {
      if (!mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({ message: `Invalid team member ID format: ${memberId}` });
      }
    }
    
    // Check if team members exist
    const teamMembersExist = await Onboarding.find({ _id: { $in: teamMembers } });
    if (teamMembersExist.length !== teamMembers.length) {
      return res.status(404).json({ message: "One or more team members not found." });
    }
    
    console.log("Updating team members from", project.teamMembers, "to", teamMembers);
    project.teamMembers = teamMembers;
    await project.save();

    res.status(200).json({
      message: "Project assigned to employees successfully",
      project,
    });
  }
);

// Delete a project as a company
export const deleteCompanyProject = CatchAsyncError(async (req, res, next) => {
  const { projectId } = req.params;
  const companyId = req.admin?.companyId || req.admin?._id;
  if (!companyId) {
    return res.status(400).json({ message: "Company ID not found." });
  }
  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ message: "Project not found." });
  }
  if (project.company.toString() !== companyId.toString()) {
    return res
      .status(403)
      .json({ message: "Unauthorized access to this project." });
  }
  await project.deleteOne();
  res.status(200).json({ message: "Project deleted successfully." });
});

// Create a project as a company
export const createCompanyProject = CatchAsyncError(async (req, res, next) => {
  const { name, startDate, endDate, description, status } = req.body;
  const companyId = req.admin?.companyId || req.admin?._id;

  if (!companyId) {
    return res.status(400).json({ message: "Company ID not found." });
  }

  if (!name) {
    return res.status(400).json({ message: "Project name is required." });
  }

  const newProject = new Project({
    name,
    company: companyId,
    startDate,
    endDate,
    description,
    status: status || "assign",
    teamMembers: [], // Start with empty team
  });

  await newProject.save();

  res.status(201).json({
    message: "Project created successfully",
    project: newProject,
  });
});

// Assign a project as a company (manager and/or employees)
export const assignCompanyProject = CatchAsyncError(async (req, res, next) => {
  const { projectId } = req.params;
  const { managerId, teamMembers, teamLeader } = req.body;
  const companyId = req.admin?.companyId || req.admin?._id;

  console.log("Assign Company Project - Request Data:", {
    projectId,
    managerId,
    teamMembers,
    teamLeader,
    companyId
  });

  if (!companyId) {
    return res.status(400).json({ message: "Company ID not found." });
  }

  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ message: "Project not found." });
  }

  console.log("Found project:", {
    id: project._id,
    name: project.name,
    company: project.company,
    currentManager: project.manager
  });

  if (project.company.toString() !== companyId.toString()) {
    return res
      .status(403)
      .json({ message: "Unauthorized access to this project." });
  }

  // Check if project is already assigned
  if (project.manager && project.status !== "assign") {
    return res
      .status(400)
      .json({ message: "Project is already assigned to a manager." });
  }

  // Update manager if provided
  if (managerId) {
    // Validate manager ID
    if (!mongoose.Types.ObjectId.isValid(managerId)) {
      return res.status(400).json({ message: "Invalid manager ID format." });
    }
    
    // Check if manager exists
    const manager = await Manager.findById(managerId);
    if (!manager) {
      return res.status(404).json({ message: "Manager not found." });
    }
    
    console.log("Updating manager from", project.manager, "to", managerId);
    project.manager = managerId;
    // Update status to "In Progress" when manager is assigned
    if (project.status === "assign") {
      project.status = "In Progress";
    }
  }

  // Update team members if provided
  if (Array.isArray(teamMembers)) {
    // Validate team member IDs
    for (const memberId of teamMembers) {
      if (!mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({ message: `Invalid team member ID format: ${memberId}` });
      }
    }
    
    // Check if team members exist
    const teamMembersExist = await Onboarding.find({ _id: { $in: teamMembers } });
    if (teamMembersExist.length !== teamMembers.length) {
      return res.status(404).json({ message: "One or more team members not found." });
    }
    
    console.log("Updating team members from", project.teamMembers, "to", teamMembers);
    project.teamMembers = teamMembers;
  }

  // Update team leader if provided
  if (teamLeader) {
    project.teamLeader = teamLeader;
  }

  await project.save();
  console.log("Project saved successfully");

  // Populate the updated project
  const updatedProject = await Project.findById(projectId)
    .populate("company", "name")
    .populate("manager", "name")
    .populate("teamLeader", "jobInfo.name profileImage.url")
    .populate("teamMembers", "jobInfo.name role profileImage.url");

  console.log("Updated project:", {
    id: updatedProject._id,
    name: updatedProject.name,
    manager: updatedProject.manager,
    teamMembers: updatedProject.teamMembers
  });

  res.status(200).json({
    message: "Project assignment updated successfully.",
    project: updatedProject,
  });
});

// Update a project as a company
export const updateCompanyProject = CatchAsyncError(async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      status,
      startDate,
      endDate,
      progress,
      teamMembers,
    } = req.body;

    // Handle both admin (company) and user authentication
    const companyId = req.admin?.companyId || req.admin?._id;

    if (!companyId) {
      return res.status(400).json({ message: "Company ID not found." });
    }

    // Validate required fields
    if (!name) {
      return res.status(400).json({ message: "Project name is required." });
    }

    // Check if project belongs to company
    const existingProject = await Project.findById(id);
    if (!existingProject) {
      return res.status(404).json({ message: "Project not found." });
    }

    if (existingProject.company.toString() !== companyId.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized access to this project." });
    }

    // Build update object
    const updateFields = {
      name,
      description,
      status,
      startDate,
      endDate,
      progress,
    };

    // Only update teamMembers if provided
    if (teamMembers && Array.isArray(teamMembers)) {
      updateFields.teamMembers = teamMembers;
    }

    const updatedProject = await Project.findByIdAndUpdate(id, updateFields, {
      new: true,
    })
      .populate("teamLeader", "jobInfo.name")
      .populate("teamMembers", "jobInfo.name")
      .populate("manager", "name")
      .populate("company", "name");

    if (!updatedProject) {
      return next(new ErrorHandler("Project not found.", 400));
    }

    res.status(200).json({
      message: "Project updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    console.error("Update Company Project Error:", error);
    return next(new ErrorHandler("Internal server error", 500));
  }
});

export const addCommentReply = CatchAsyncError(async (req, res) => {
  const { taskId, commentId } = req.params;
  const { text } = req.body;
  const userId = req.user._id;
  const userRole = req.user.roles;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Reply text is required." });
  }

  const work = await Work.findById(taskId);
  if (!work) {
    return res.status(404).json({ message: "Task not found." });
  }

  // Find the specific comment
  const comment = work.comments.id(commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found." });
  }

  let attachmentIds = [];
  if (req.files && req.files.length > 0) {
    const attachments = await Promise.all(
      req.files.map(async (file) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const isImage = [".jpg", ".jpeg", ".png"].includes(ext);

        const uploadResult = await cloudinary.uploader.upload(file.path, {
          folder: "bgt-comment-replies",
          resource_type: isImage ? "image" : "raw",
          type: "upload",
          access_mode: "public",
        });

        fs.unlinkSync(file.path); // clean up local file

        const attachmentDoc = await Attachment.create({
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          fileUrl: uploadResult.secure_url,
          uploadedById: userId,
          uploadedByModel: userRole === "Manager" ? "Manager" : "Onboarding",
          category: "Report",
        });

        return attachmentDoc;
      })
    );

    attachmentIds = attachments.map((a) => a._id);
  }

  // Create reply object
  const reply = {
    text: text.trim(),
    createdAt: new Date(),
    attachments: attachmentIds,
  };

  // Set the appropriate user reference based on role
  if (userRole === "Manager") {
    reply.byManager = userId;
  } else if (userRole === "Onboarding") {
    reply.byOnboarding = userId;
  } else {
    // Handle other roles or default to Onboarding
    reply.byOnboarding = userId;
  }

  comment.replies.push(reply);
  await work.save();

  // Populate the work with reply details for response
  const populatedWork = await Work.findById(taskId)
    .populate("comments.byOnboarding", "jobInfo.name profileImage.url")
    .populate("comments.byManager", "name managerProfile.url")
    .populate("comments.replies.byOnboarding", "jobInfo.name profileImage.url")
    .populate("comments.replies.byManager", "name managerProfile.url")
    .populate("comments.replies.attachments", "fileName fileUrl");

  const updatedComment = populatedWork.comments.id(commentId);
  const savedReply = updatedComment.replies[updatedComment.replies.length - 1];

  // Ensure we have the proper name for the response
  let replyWithName = { ...savedReply.toObject() };

  if (savedReply.byOnboarding) {
    replyWithName.authorName =
      savedReply.byOnboarding.jobInfo?.name || "Unknown Team Member";
    replyWithName.authorType = "Team Member";
  } else if (savedReply.byManager) {
    replyWithName.authorName = savedReply.byManager.name || "Unknown Manager";
    replyWithName.authorType = "Manager";
  }

  res.status(201).json({
    message: "Reply added successfully",
    reply: replyWithName,
  });
});

// Get a single work/task by ID with all details
export const getWorkById = CatchAsyncError(async (req, res, next) => {
  try {
    const { taskId } = req.params;

    if (!taskId) {
      return res.status(400).json({ message: "Task ID is required." });
    }

    console.log("getWorkById called with taskId:", taskId); // Debug log

    const work = await Work.findById(taskId)
      .populate("project", "name description")
      .populate("assignedTo", "jobInfo.name  profileImage.url name")
      .populate("comments.byOnboarding", "jobInfo.name profileImage.url")
      .populate("comments.byManager", "name managerProfile.url")
      .populate(
        "comments.replies.byOnboarding",
        "jobInfo.name profileImage.url"
      )
      .populate("comments.replies.byManager", "name managerProfile.url")
      .populate("comments.attachments", "fileName fileUrl fileType")
      .populate("comments.replies.attachments", "fileName fileUrl fileType")
      .populate("documents", "fileName fileUrl fileType");

    if (!work) {
      return res.status(404).json({ message: "Task not found." });
    }

    // Check if user has access to this task
    const userId = req.user._id;
    const userRole = req.user.roles;

    console.log("User ID:", userId, "User Role:", userRole); // Debug log

    // Get the project to check permissions
    const project = await Project.findById(work.project._id)
      .populate("manager", "_id")
      .populate("teamLeader", "_id")
      .populate("teamMembers", "_id");

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // Check if user has access to this project
    let hasAccess = false;

    if (userRole === "Manager") {
      // Manager can access if they are the project manager
      hasAccess =
        project.manager && project.manager._id.toString() === userId.toString();
    } else if (userRole === "Onboarding") {
      // Employee can access if they are assigned to the task, team leader, or team member
      hasAccess =
        work.assignedTo.some(
          (assignee) => assignee._id.toString() === userId.toString()
        ) ||
        (project.teamLeader &&
          project.teamLeader._id.toString() === userId.toString()) ||
        project.teamMembers.some(
          (member) => member._id.toString() === userId.toString()
        );
    }

    console.log("Has access:", hasAccess); // Debug log

    if (!hasAccess) {
      return res
        .status(403)
        .json({ message: "You don't have access to this task." });
    }

    res.status(200).json({
      message: "Task details fetched successfully",
      task: work,
    });
  } catch (error) {
    console.error("Get Work By ID Error:", error);
    return next(new ErrorHandler("Internal server error", 500));
  }
});
