import express from "express";
import {
  getQuickLinks,
  createQuickLink,
  updateQuickLink,
  deleteQuickLink,
} from "../controllers/quickLinkController.js";
import { isEitherAuthenticated } from "../middleware/auth.js";

const quickLinksRouter = express.Router();

quickLinksRouter.get("/", isEitherAuthenticated, getQuickLinks);
quickLinksRouter.post("/", isEitherAuthenticated, createQuickLink);
quickLinksRouter.put("/:id", isEitherAuthenticated, updateQuickLink);
quickLinksRouter.delete("/:id", isEitherAuthenticated, deleteQuickLink);

export default quickLinksRouter;

// iseitherautheicated
