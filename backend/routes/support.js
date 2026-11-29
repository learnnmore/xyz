import express from "express";
import {
  authorizeRoles,
  extractCurrentUser,
  isAdminAuthenticated,
} from "../middleware/auth.js";
import {
  addSupportReply,
  closeSupportRequest,
  createSupport,
  deleteSupportRequest,
  getAllSupports,
} from "../controllers/support.js";

const supportRouter = express.Router();

supportRouter.post(
  "/create-support",
  isAdminAuthenticated,
  extractCurrentUser,
  createSupport
);

supportRouter.get(
  "/all-support",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  getAllSupports
);

supportRouter.post(
  "/:id/reply",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  extractCurrentUser,
  addSupportReply
);

supportRouter.patch(
  "/:id/close",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  closeSupportRequest
);

supportRouter.delete(
  "/:id/delete",
  isAdminAuthenticated,
  authorizeRoles("super_admin"),
  deleteSupportRequest
);

export default supportRouter;
