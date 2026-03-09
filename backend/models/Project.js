// =============================================
// models/Project.js
// Matches store.ts Project interface exactly:
// { id, name, emoji, color }
// =============================================

const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    // Project display name shown in the sidebar
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
    },

    // Emoji icon shown next to the project name
    // e.g. "🚀", "📱", "⚡" — matches store.ts defaultProjects
    emoji: {
      type: String,
      default: "📁",
    },

    // HSL color string for the project badge
    // e.g. "hsl(230, 80%, 56%)" — matches store.ts format exactly
    color: {
      type: String,
      default: "hsl(230, 80%, 56%)",
    },
  },
  {
    // Adds createdAt and updatedAt automatically
    timestamps: true,
  }
);

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;