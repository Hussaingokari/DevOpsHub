
const express = require("express");
const router = express.Router();

const {
    getTasks,
    getTaskById,
    getTasksByProject,
    createTask,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

router.get("/", getTasks);
router.get("/project/:projectId", getTasksByProject);
router.get("/:id", getTaskById);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
