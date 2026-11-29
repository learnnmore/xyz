// routes/eventRoutes.js
import express from "express";
import { isAuthenticated } from "../middleware/auth.js";
import {
  getAllEvents,
  getEventsByEmployee,
  getEventsByManager,
  getEventsByCompany,
  createEvent,
  updateEvent,
  deleteEvent,
  upcomingHolidays,
} from "../controllers/event.js";

const eventRouter = express.Router();

// Get all events (admin)
eventRouter.get("/", getAllEvents);

// Get events by company (for company calendar)
eventRouter.get("/company/:companyId", getEventsByCompany);

// Get events by manager (for manager calendar)
eventRouter.get("/manager/:managerId", getEventsByManager);

// Get events by employee (for employee calendar)
eventRouter.get("/employee/:employeeId", getEventsByEmployee);

// Event CRUD
eventRouter.post("/create", createEvent);
eventRouter.put("/update/:id", updateEvent);
eventRouter.delete("/delete/:id", deleteEvent);

eventRouter.get("/upcomingHolidays",isAuthenticated, upcomingHolidays);

export default eventRouter;
