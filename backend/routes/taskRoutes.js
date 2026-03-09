// =============================================
// routes/taskRoutes.js
// =============================================

const express = require("express");
const router = express.Router();

const {
  getTasksByProject,
  getTaskById,
  createTask,
  updateTask,
  reorderTasks,
  deleteTask,
} = require("../controllers/taskController");

// PUT /api/tasks/reorder
// MUST be defined before /:id to avoid route conflicts
// Called by api.ts after every drag-and-drop event
router.put("/reorder", reorderTasks);

// GET /api/tasks/single/:id → single task for edit modal
router.get("/single/:id", getTaskById);

// POST /api/tasks → create new task card
router.post("/", createTask);

// GET /api/tasks/:projectId → all tasks for a board (grouped by column)
router.get("/:projectId", getTasksByProject);

// PUT    /api/tasks/:id → update task / move to new column
// DELETE /api/tasks/:id → delete task card
router.route("/:id").put(updateTask).delete(deleteTask);

module.exports = router;