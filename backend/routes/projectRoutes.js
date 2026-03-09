// =============================================
// routes/projectRoutes.js
// =============================================

const express = require("express");
const router = express.Router();

const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// GET  /api/projects     → all projects (sidebar list)
// POST /api/projects     → create new project board
router.route("/").get(getAllProjects).post(createProject);

// GET    /api/projects/:id  → single project
// PUT    /api/projects/:id  → update name/emoji/color
// DELETE /api/projects/:id  → delete project + all its tasks
router
  .route("/:id")
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

// THIS LINE IS CRITICAL
module.exports = router;
