const pool = require("../config/db");

// GET: Retrieve all tasks
const getTasks = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT tasks.*, projects.name AS project_name
            FROM tasks
            LEFT JOIN projects ON tasks.project_id = projects.id
            ORDER BY tasks.id DESC
        `);

        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET: Retrieve task by ID
const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM tasks WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET: Retrieve tasks by project ID
const getTasksByProject = async (req, res) => {
    try {
        const { projectId } = req.params;

        const result = await pool.query(
            "SELECT * FROM tasks WHERE project_id = $1 ORDER BY id DESC",
            [projectId]
        );

        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST: Create new task
const createTask = async (req, res) => {
    try {
        const {
            project_id,
            title,
            description,
            status,
            priority,
            due_date
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const result = await pool.query(
            `INSERT INTO tasks
            (project_id, title, description, status, priority, due_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                project_id || null,
                title.trim(),
                description || null,
                status || "Pending",
                priority || "Medium",
                due_date || null
            ]
        );

        res.status(201).json({
            message: "Task created successfully",
            task: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT: Update task
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            project_id,
            title,
            description,
            status,
            priority,
            due_date
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const result = await pool.query(
            `UPDATE tasks
            SET project_id = $1,
                title = $2,
                description = $3,
                status = $4,
                priority = $5,
                due_date = $6
            WHERE id = $7
            RETURNING *`,
            [
                project_id || null,
                title.trim(),
                description || null,
                status || "Pending",
                priority || "Medium",
                due_date || null,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            task: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE: Delete task
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM tasks WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTasks,
    getTaskById,
    getTasksByProject,
    createTask,
    updateTask,
    deleteTask
};
