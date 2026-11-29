import express from "express";
import {
  createSprint,
  getProjectSprints,
  getSprintById,
  updateSprint,
  deleteSprint,
  assignWorkToSprint,
  removeWorkFromSprint,
  getSprintStats,
  getCurrentSprint,
} from "../controllers/sprint.js";
import { isEitherAuthenticated } from "../middleware/auth.js";

const sprintRouter = express.Router();

// Create a new sprint (no authentication required for now)
sprintRouter.post("/create", createSprint);

// Get all sprints for a project
sprintRouter.get("/project/:projectId", isEitherAuthenticated, getProjectSprints);

// Get current active sprint for a project
sprintRouter.get("/project/:projectId/current", isEitherAuthenticated, getCurrentSprint);

// Get sprint statistics for a project
sprintRouter.get("/project/:projectId/stats", isEitherAuthenticated, getSprintStats);

// Get sprint by ID
sprintRouter.get("/:sprintId", isEitherAuthenticated, getSprintById);

// Update sprint
sprintRouter.put("/:sprintId", isEitherAuthenticated, updateSprint);

// Delete sprint
sprintRouter.delete("/:sprintId", isEitherAuthenticated, deleteSprint);

// Assign work to sprint
sprintRouter.post("/assign-work", isEitherAuthenticated, assignWorkToSprint);

// Remove work from sprint
sprintRouter.post("/remove-work", isEitherAuthenticated, removeWorkFromSprint);

export default sprintRouter;
