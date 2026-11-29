import express from "express";
import {
  isAdminAuthenticated,
  isAuthenticated,
  isEitherAuthenticated,
  isManagerAuthenticated,
} from "../middleware/auth.js";
import {
  addTask,
  createProject,
  getAllProjects,
  getTeamLeaderProjects,
  getAllTasks,
  getTasks,
  updateTaskStatus,
  getAllManagerTasks,
  getMyProjects,
  submitTaskComment,
  addCommentReply,
  getDocs,
  allWorks,
  updateProject,
  deleteProject,
  getProjectDetailsWithPerformance,
  updateTaskPriority,
  deleteTask,
  updateTask,
  getProjectById,
  getTasksBySprint,
  getSprintComments,
  addSprintComment,
  updateComment,
  deleteComment,
  getCompanyAllProjects,
  getCompanyUnassignedProjects,
  assignProjectToManager,
  assignProjectToEmployees,
  deleteCompanyProject,
  assignCompanyProject,
  createCompanyProject,
  updateCompanyProject,
  getWorkById,
} from "../controllers/project.js";
import { upload } from "../utils/multerConfig.js";

const projectRouter = express.Router();

projectRouter.post("/create", isManagerAuthenticated, createProject);

projectRouter.get("/get-all", isManagerAuthenticated, getAllProjects);

//tl
projectRouter.get("/leader", isAuthenticated, getTeamLeaderProjects);

//tm
projectRouter.get("/my-projects", isAuthenticated, getMyProjects);

projectRouter.get("/get-all-tasks", isManagerAuthenticated, getAllManagerTasks);

projectRouter.get("/sprint/:sprintId/tasks", isAuthenticated, getTasksBySprint);
projectRouter.get(
  "/sprint/:sprintId/comments",
  isAuthenticated,
  getSprintComments
);
projectRouter.post(
  "/sprint/:sprintId/comment",
  upload.array("files"),
  isAuthenticated,
  addSprintComment
);

// Get a single task/work by ID - must be before /:projectId routes
projectRouter.get("/work/:taskId", isEitherAuthenticated, getWorkById);

projectRouter.get("/:projectId", isAuthenticated, getProjectById);

projectRouter.get("/:projectId/tasks", isAuthenticated, getAllTasks);

projectRouter.put("/edit-project/:id", isManagerAuthenticated, updateProject);
projectRouter.delete(
  "/delete-project/:id",
  isManagerAuthenticated,
  deleteProject
);

projectRouter.post("/:projectId/add-task", isEitherAuthenticated, addTask);
projectRouter.put(
  "/:projectId/task/:taskId",
  isEitherAuthenticated,
  updateTask
);

projectRouter.get("/get-all/:projectId", isEitherAuthenticated, getAllTasks);

projectRouter.put(
  "/update-task-status/:taskId",
  isEitherAuthenticated,
  updateTaskStatus
);
projectRouter.put(
  "/update-task-priority/:taskId",
  isEitherAuthenticated,
  updateTaskPriority
);

projectRouter.delete(
  "/delete-task/:taskId",
  isManagerAuthenticated,
  deleteTask
);

projectRouter.get("/get-all-tasks/:projectId", isAuthenticated, getTasks);

projectRouter.post(
  "/:taskId/comment",
  upload.array("files"),
  isEitherAuthenticated,
  submitTaskComment
);

projectRouter.post(
  "/:taskId/comment/:commentId/reply",
  upload.array("files"),
  isEitherAuthenticated,
  addCommentReply
);

projectRouter.post("/comments/docs", isAuthenticated, getDocs);

// routes/workRoutes.js
projectRouter.post("/works/bulk", isManagerAuthenticated, allWorks);

projectRouter.get(
  "/:id/details-with-performance",
  isManagerAuthenticated,
  getProjectDetailsWithPerformance
);

projectRouter.put("/comment/:commentId", isAuthenticated, updateComment);
projectRouter.delete("/comment/:commentId", isAuthenticated, deleteComment);

// Company Project Management Routes
projectRouter.post(
  "/company/create",
  isAdminAuthenticated,
  createCompanyProject
);
projectRouter.get("/company/all", isAdminAuthenticated, getCompanyAllProjects);
projectRouter.get(
  "/company/unassigned",
  isAdminAuthenticated,
  getCompanyUnassignedProjects
);
projectRouter.post(
  "/company/assign-manager",
  isAdminAuthenticated,
  assignProjectToManager
);
projectRouter.post(
  "/company/assign-employees",
  isAdminAuthenticated,
  assignProjectToEmployees
);
projectRouter.post(
  "/company/:projectId/assign",
  isAdminAuthenticated,
  assignCompanyProject
);
projectRouter.put(
  "/company/edit/:id",
  isAdminAuthenticated,
  updateCompanyProject
);
projectRouter.delete(
  "/company/:projectId",
  isAdminAuthenticated,
  deleteCompanyProject
);

// Test route to verify assignment endpoint
projectRouter.get("/company/test-assign", isAdminAuthenticated, (req, res) => {
  res.json({ message: "Assignment endpoint is accessible", admin: req.admin });
});

// projectRouter.put("/comment/:")
export default projectRouter;
