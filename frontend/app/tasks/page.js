
"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const initialForm = {
    project_id: "",
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    due_date: "",
};

export default function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            const [taskResponse, projectResponse] = await Promise.all([
                fetch(`${API_URL}/api/tasks`),
                fetch(`${API_URL}/api/projects`),
            ]);

            if (!taskResponse.ok || !projectResponse.ok) {
                throw new Error("Failed to load tasks or projects");
            }

            const taskData = await taskResponse.json();
            const projectData = await projectResponse.json();

            setTasks(taskData);
            setProjects(projectData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const resetForm = () => {
        setFormData(initialForm);
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (task) => {
        setFormData({
            project_id: String(task.project_id || ""),
            title: task.title || "",
            description: task.description || "",
            status: task.status || "Pending",
            priority: task.priority || "Medium",
            due_date: task.due_date
                ? String(task.due_date).slice(0, 10)
                : "",
        });

        setEditingId(task.id);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const isEditing = editingId !== null;

            const payload = {
                ...formData,
                project_id: Number(formData.project_id),
                due_date: formData.due_date || null,
            };

            const response = await fetch(
                isEditing
                    ? `${API_URL}/api/tasks/${editingId}`
                    : `${API_URL}/api/tasks`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save task");
            }

            resetForm();
            await loadData();

            setSuccess(
                isEditing
                    ? "Task updated successfully!"
                    : "Task created successfully!"
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await fetch(`${API_URL}/api/tasks/${id}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to delete task");
            }

            await loadData();
            setSuccess("Task deleted successfully!");
        } catch (err) {
            setError(err.message);
        }
    };

    const formatDate = (value) => {
        if (!value) return "-";

        const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            });
    };

    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case "completed": return "bg-success";
            case "in progress": return "bg-primary";
            case "pending": return "bg-warning text-dark";
            default: return "bg-secondary";
        }
    };

    const getPriorityClass = (priority) => {
        switch (priority?.toLowerCase()) {
            case "high": return "bg-danger";
            case "medium": return "bg-warning text-dark";
            case "low": return "bg-success";
            default: return "bg-secondary";
        }
    };

    return (
        <div className="container-fluid p-4">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold">Tasks Management</h2>
                    <p className="text-secondary">
                        Create, update and manage your project tasks.
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => {
                        if (showForm) {
                            resetForm();
                        } else {
                            setFormData(initialForm);
                            setEditingId(null);
                            setShowForm(true);
                        }
                        setError("");
                        setSuccess("");
                    }}
                >
                    {showForm ? "Close Form" : "+ Create Task"}
                </button>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            {showForm && (
                <div className="card border-0 shadow-sm p-4 mb-4">
                    <h5 className="fw-bold mb-3">
                        {editingId ? "Edit Task" : "Create New Task"}
                    </h5>

                    {projects.length === 0 ? (
                        <div className="alert alert-warning">
                            Please create a project first.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label">Task Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter task title"
                                    maxLength={200}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Description</label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="3"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter task description"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Project</label>
                                <select
                                    name="project_id"
                                    className="form-select"
                                    value={formData.project_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Project</option>

                                    {projects.map((project) => (
                                        <option
                                            key={project.id}
                                            value={project.id}
                                        >
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Status</label>
                                    <select
                                        name="status"
                                        className="form-select"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>

                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Priority</label>
                                    <select
                                        name="priority"
                                        className="form-select"
                                        value={formData.priority}
                                        onChange={handleChange}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>

                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Due Date</label>
                                    <input
                                        type="date"
                                        name="due_date"
                                        className="form-control"
                                        value={formData.due_date}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Task"
                                        : "Save Task"}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary ms-2"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        </form>
                    )}
                </div>
            )}

            {loading ? (
                <p>Loading tasks...</p>
            ) : tasks.length === 0 ? (
                <div className="alert alert-info">No tasks found.</div>
            ) : (
                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Task Title</th>
                                    <th>Project</th>
                                    <th>Status</th>
                                    <th>Priority</th>
                                    <th>Due Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task.id}>
                                        <td>{task.id}</td>
                                        <td className="fw-semibold">{task.title}</td>
                                        <td>{task.project_name || "-"}</td>
                                        <td>
                                            <span className={`badge ${getStatusClass(task.status)}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge ${getPriorityClass(task.priority)}`}>
                                                {task.priority}
                                            </span>
                                        </td>
                                        <td>{formatDate(task.due_date)}</td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                onClick={() => handleEdit(task)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(task.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
