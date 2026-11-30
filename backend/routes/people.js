import express from "express";
import Person from "../models/person.js";

const router = express.Router();

// GET /api/v1/people - return all persons
router.get("/", async (req, res) => {
  try {
    const people = await Person.find();
    res.json(people);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
