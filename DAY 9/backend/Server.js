import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import chatRoutes from "./routes/chatRoutes.js";
import aiLimiter from "./middleware/aiLimiter.js";
import aiRoutes from "./routes/temp.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "64kb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/chats", chatRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }

  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return res.status(400).json({ message: error.message });
  }

  console.error("Unhandled API error:", error);
  return res.status(500).json({ message: "Internal server error." });
});

async function startServer() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/user_api";
  await mongoose.connect(mongoUri);
  app.listen(port, () => {
    console.log(`Chat API listening on http://localhost:${port}`);
    console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
  });
}

startServer().catch((error) => {
  console.error("Failed to connect to MongoDB:", error);
  process.exitCode = 1;
});

export default app;
