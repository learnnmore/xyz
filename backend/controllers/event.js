// controllers/eventController.js
import mongoose from "mongoose";
import Event from "../models/eventModel.js";

// Get all events (admin overview)
export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Get events by company (for company calendar)
export const getEventsByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;
    const events = await Event.find({ companyId });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Get events by manager (for manager calendar)
export const getEventsByManager = async (req, res) => {
  try {
    const { managerId } = req.params;
    const events = await Event.find({ managerId });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Get events by employee (for employee calendar)
export const getEventsByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const events = await Event.find({ employeeId });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Create event
export const createEvent = async (req, res) => {
  try {
    const newEvent = new Event(req.body);
    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(400).json({ message: "Failed to create event", error });
  }
};

// Update event
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedEvent = await Event.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    res.json(updatedEvent);
  } catch (error) {
    res.status(400).json({ message: "Failed to update event", error });
  }
};

// Delete event
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    await Event.findByIdAndDelete(id);
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete event", error });
  }
};

// Get all holidays
export const upcomingHolidays = async (req, res) => {
  try {
    // console.log("Company id", req.params.companyId);
    const companyId = new mongoose.Types.ObjectId(req.user.companyId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const oneMonthLater = new Date();
    oneMonthLater.setMonth(today.getMonth() + 1);
    oneMonthLater.setHours(23, 59, 59, 999);
    console.log("Company id", {
      start: {
        $gte: today,
        $lte: oneMonthLater,
      },
    });
    const holidays = await Event.find({
      companyId,
      type: "holiday",
      start: {
        $gte: today,
        $lte: oneMonthLater,
      },
    }).sort({ start: 1 });

    // console.log(holidays);
    // res.json(holidays);
    res.status(200).json({ message: "Success", data: holidays });
  } catch (error) {
    res.status(500).json({ message: error.message, error });
  }
};
