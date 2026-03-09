// =============================================
// models/Task.js
// Matches store.ts Task interface exactly:
// Priority: "critical"|"high"|"medium"|"low"|"none"
// Status:   "todo"|"in-progress"|"done"
// Assignee: { name: string, avatar: string } | null
// dueDate:  string | null (ISO date string)
// =============================================

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    // Task title shown on the Kanban card
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
    },

    // Full description shown in the task detail/edit modal
    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Matches Priority type in store.ts exactly
    // "critical" and "none" added to match your store
    priority: {
      type: String,
      enum: ["critical", "high", "medium", "low", "none"],
      default: "medium",
    },

    // Matches Status type in store.ts exactly
    // Maps to the three Kanban board columns in Lovable
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },

    // Stored as a string to match store.ts format "2026-03-10"
    // NOT a Date object — keeps it consistent with your frontend
    dueDate: {
      type: String,
      default: null,
    },

    // Matches store.ts: { name: string, avatar: string } | null
    // avatar is a URL — e.g. dicebear avatars used in your store defaults
    assignee: {
      type: {
        name: { type: String, required: true },
        avatar: { type: String, required: true },
      },
      default: null,
    },

    // Order position within the Kanban column
    // Used to persist drag-and-drop position from @hello-pangea/dnd
    order: {
      type: Number,
      default: 0,
    },

    // Reference to the parent Project
    // Stored as ObjectId but frontend receives it as a string
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Task must belong to a project"],
    },
  },
  {
    // createdAt matches store.ts Task.createdAt field
    timestamps: true,
  }
);

// Compound index for fast lookups: all tasks for a project in order
taskSchema.index({ projectId: 1, order: 1 });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;