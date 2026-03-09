// =============================================
// server.js
// Entry point for the Lovable TaskFlow backend
// Express + MongoDB — matches store.ts data shape
// =============================================

// Load environment variables FIRST before anything else
require("dotenv").config({ path: "./config/.env" });

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Route files
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes    = require("./routes/taskRoutes");

// Global error handler
const errorHandler = require("./middleware/errorHandler");

// ── Initialize Express ─────────────────────────
const app = express();

// ── Middleware ─────────────────────────────────

// CORS — allow your Lovable frontend to call this backend
// Without this, the browser will block all API requests
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:8080",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse incoming JSON bodies (needed for POST and PUT)
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Log every request — useful during development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Database Connection ────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected!"))
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

// ── Routes ────────────────────────────────────

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Lovable TaskFlow API is running 🚀",
    routes: {
      projects: "/api/projects",
      tasks:    "/api/tasks",
    },
  });
});

// /api/projects → GET all, POST create, GET/:id, PUT/:id, DELETE/:id
app.use("/api/projects", projectRoutes);

// /api/tasks    → GET /:projectId, POST, PUT/:id, DELETE/:id, PUT/reorder
app.use("/api/tasks", taskRoutes);

// 404 — no matching route found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.url}`,
  });
});

// Global error handler — must be last
app.use(errorHandler);

// ── Start Server ───────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌍 Accepting requests from: ${process.env.CLIENT_URL || "http://localhost:8080"}`);
});