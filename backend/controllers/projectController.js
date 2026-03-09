// =============================================
// controllers/projectController.js
// CRUD logic for Projects
// =============================================

const Project = require("../models/Project");
const Task = require("../models/Task");

// GET /api/projects
// Returns all projects — feeds the sidebar list in Lovable
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/projects/:id
// Returns a single project by its MongoDB _id
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid project ID" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/projects
// Creates a new project board
// Body: { name, emoji, color }
const createProject = async (req, res) => {
  try {
    const { name, emoji, color } = req.body;

    const project = new Project({ name, emoji, color });
    const saved = await project.save();

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: saved,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/projects/:id
// Updates project name, emoji, or color
// Body: { name?, emoji?, color? }
const updateProject = async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/projects/:id
// Deletes the project AND all tasks belonging to it (cascade)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    // Cascade delete — remove all tasks linked to this project
    await Task.deleteMany({ projectId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Project and all its tasks deleted",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};