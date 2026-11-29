import express from "express";
import { connectDB } from "./utils/db.js";
import dotenv from "dotenv";
import cors from "cors";
import { ErrorMiddleware } from "./middleware/error.js";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import cron from "node-cron";
import companyRouter from "./routes/company.js";
import leaveRequestRouter from "./routes/leaveRequest.js";
import attendanceRouter from "./routes/attendance.js";
import { markAbsentForToday } from "./utils/markAbsent.js";
import onBoardingRouter from "./routes/onboarding.js";
import adminRouter from "./routes/admin.js";
import http from "http";
import { Server } from "socket.io";
import managerRouter from "./routes/manager.js";
import taskRouter from "./routes/task.js";
import countryRouter from "./routes/payroll.js";
import { initGeoIP } from "./utils/geo/geoService.js";
import planRouter from "./routes/plan.js";
import { stripeWebhook } from "./controllers/payment.js";
import paymentRouter from "./routes/payment.js";
import supportRouter from "./routes/support.js";

import resignationRouter from "./routes/resignation.js";
import managerResignRouter from "./routes/managerResignation.js";
import chatRouter from "./routes/chat.js";
import eventRouter from "./routes/events.js";

import projectRouter from "./routes/project.js";
import notifyRouter from "./routes/notify.js";
import sprintRouter from "./routes/sprint.js";

import { initializeSocket } from "./utils/socket.js";
import managerAttendenceRouter from "./routes/managerAttendence.js";
import locationRouter from "./routes/location.js";
import taskSummaryRouter from "./routes/taskSummary.js";
import postRouter from "./routes/post.js";

dotenv.config();

const app = express();

const server = http.createServer(app);
export const io = initializeSocket(server);

app.post(
  "/api/v1/payment/stripe-webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API WORKING",
  });
});

app.use(cookieParser());

const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: "GET,POST,PUT,DELETE,PATCH",
  allowedHeaders: "Content-Type, Authorization, Origin, Accept",
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(morgan("dev"));

app.use("/api/v1/company", companyRouter);
app.use("/api/v1/manager", managerRouter);
app.use("/api/v1/leave", leaveRequestRouter);
app.use("/api/v1/attendance", attendanceRouter);
app.use("/api/v1/onboarding", onBoardingRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/tasks", taskRouter);
app.use("/api/v1/country", countryRouter);
app.use("/api/v1/plan", planRouter);
app.use("/api/v1/payment", paymentRouter);
app.use("/api/v1/support", supportRouter);
app.use("/api/v1/resignation", resignationRouter);
app.use("/api/v1/manager-resign", managerResignRouter);
app.use("/api/v1/chat", chatRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/notifications", notifyRouter);
app.use("/api/v1/project", projectRouter);
app.use("/api/v1/managerAttendence", managerAttendenceRouter);
app.use("/api/v1/location", locationRouter);
app.use("/api/v1/sprint", sprintRouter);
app.use("/api/v1/taskSummary", taskSummaryRouter);
app.use("/api/v1/post", postRouter);

app.use(ErrorMiddleware);

cron.schedule("59 23 * * *", async () => {
  await markAbsentForToday();
});

app.all("*", (req, res, next) => {
  const err = new Error(`Route ${req.originalUrl} not found`);
  err.statusCode = 404;
  next(err);
});

async function startServer() {
  try {
    await initGeoIP();
    console.log("GeoIP Database initialized");

    await connectDB();
    console.log("MongoDB connected");

    server.listen(PORT, () => {
      console.log(`Server is running on PORT ${PORT}`);
    });
  } catch (error) {
    console.error("Server start failed:", error);
    process.exit(1);
  }
}

startServer();
