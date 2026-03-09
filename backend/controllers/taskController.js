// =============================================
// controllers/taskController.js
// CRUD + drag-and-drop reorder logic for Tasks
// All fields match store.ts Task interface
// =============================================

const Task = require("../models/Task");

// GET /api/tasks/:projectId
// Returns all tasks for a project grouped by status
// Response shape: { todo: [], "in-progress": [], done: [] }
// api.ts flattens this back into Task[] for the store
const getTasksByProject = async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.projectId })
      .sort({ order: 1 });

    // Group by Kanban column — matches the three columns in Lovable
    const grouped = {
      todo:          tasks.filter((t) => t.status === "todo"),
      "in-progress": tasks.filter((t) => t.status === "in-progress"),
      done:          tasks.filter((t) => t.status === "done"),
    };

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: grouped,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/tasks/single/:id
// Returns one task — used when opening the edit modal
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/tasks
// Creates a new task card
// Body matches store.ts Task interface (minus id and createdAt):
// { title, description, priority, status, dueDate, assignee, projectId }
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      status,
      dueDate,
      assignee,  // { name, avatar } or null
      projectId,
    } = req.body;

    // Auto-assign order: new task goes to the end of its column
    const lastTask = await Task.findOne({ projectId, status }).sort({ order: -1 });
    const order = lastTask ? lastTask.order + 1 : 0;

    const task = new Task({
      title,
      description,
      priority:    priority || "medium",
      status:      status   || "todo",
      dueDate:     dueDate  || null,
      assignee:    assignee || null,
      projectId,
      order,
    });

    const saved = await task.save();

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: saved,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/tasks/:id
// Updates any task fields
// Called when: editing task details, OR dragging a card to a new column
// Body: any subset of { title, description, priority, status, dueDate, assignee }
const updateTask = async (req, res) => {
  try {
    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/tasks/reorder
// Persists drag-and-drop order after @hello-pangea/dnd fires onDragEnd
// Body: { tasks: [{ _id, status, order }] }
// api.ts sends this automatically — remaps id → _id before calling
const reorderTasks = async (req, res) => {
  try {
    const { tasks } = req.body;

    if (!Array.isArray(tasks)) {
      return res.status(400).json({ success: false, message: "tasks must be an array" });
    }

    // Update all tasks in parallel for performance
    const updates = tasks.map((t) =>
      Task.findByIdAndUpdate(
        t._id,
        { status: t.status, order: t.order },
        { new: true }
      )
    );

    await Promise.all(updates);

    res.status(200).json({
      success: true,
      message: "Tasks reordered successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/tasks/:id
// Removes a task card from the board
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTasksByProject,
  getTaskById,
  createTask,
  updateTask,
  reorderTasks,
  deleteTask,
};