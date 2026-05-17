import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";

import adminUserRouter from "./routes/adminUser.route.js";
import hospitalRouter from "./routes/hospital.route.js";
import modelTrainingRouter from "./routes/modelTraining.route.js";
import patientRecordRouter from "./routes/patientRecord.route.js";
import patientRouter from "./routes/patient.route.js";
import userRouter from "./routes/user.route.js";

const app = express();
const server = http.createServer(app);

const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.use("/api/v1/auth", userRouter);
app.use("/api/v1/hospitals", hospitalRouter);
app.use("/api/v1/patients", patientRouter);
app.use("/api/v1/patient-records", patientRecordRouter);
app.use("/api/v1/model-training", modelTrainingRouter);
app.use("/api/v1/admin", adminUserRouter);

app.get("/api/v1/healthcheck", (req, res) => {
  res.status(200).json({ message: "API is working" });
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
    errors: err.errors || []
  });
});

export default server;