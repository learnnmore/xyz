import express from "express";
import { authorizeRoles, isAdminAuthenticated } from "../middleware/auth.js";
import {
  createPlan,
  deletePlan,
  getAllPlans,
  getPlanById,
  updatePlan,
} from "../controllers/plan.js";

const planRouter = express.Router();

planRouter.post(
  "/create-plan",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  createPlan
);

planRouter.get(
  "/all-plan",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getAllPlans
);

planRouter.get(
  "/get-plan/:id",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getPlanById
);

planRouter.patch(
  "/update-plan/:id",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  updatePlan
);

planRouter.delete(
  "/delete-plan/:id",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  deletePlan
);

export default planRouter;
