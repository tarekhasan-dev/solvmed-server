import aiRoutes from "./routes/ai.routes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import doctorRoutes from "./routes/doctor.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
dotenv.config();
const app = express();
const PORT = Number(process.env.PORT) || 5000;
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "SolvMed API is running!",
  });
});
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "SolvMed server is healthy.",
  });
});
app.use("/api/ai", aiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SolvMed server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    process.exit(1);
  }
};
void startServer();
