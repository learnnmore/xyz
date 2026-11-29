import express from "express";
import { getReverseGeocode } from "../controllers/location.js";

const locationRouter = express.Router();

locationRouter.get("/reverse-geocode", getReverseGeocode);

export default locationRouter;
