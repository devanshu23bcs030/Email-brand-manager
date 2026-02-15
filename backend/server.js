import express from "express";
import http from "http";
import { Server } from "socket.io";
import authRoutes from "./routes/auth.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import "./passport/passport.js";
import passport from "passport";
import mongoose from "mongoose";
import { profileRouter } from "./routes/profileRoutes.js";
import { config } from "dotenv";
import { schedule } from "./Reply/Scheduler.js";
import { router as conversationRoutes } from "./routes/conversationRoutes.js";

import { router as onboardingRoutes } from "./routes/onboardingRoutes.js";

config();


const app = express();
const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.use(cookieParser());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(passport.initialize());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });

// --- ROUTE REGISTRATION ---
app.use("/", authRoutes);

// This makes your conversation route specific.
app.use('/api/conversations', conversationRoutes);

// Register your other routes here. For example:
// app.use('/api', onboardingRoutes);

// app.use("/gmail", fetchMailRoutes);
app.use('/api', onboardingRoutes);
app.use("/api", profileRouter);

const PORT = 5000;
server.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  schedule();
});