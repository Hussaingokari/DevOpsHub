
"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const initialForm = {
    name: "",
    description: "",
    status: "Pending",
};

export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/api/projects`);

            if (!response.ok) {
                throw new Error("Failed to load projects");
            }

            const data = await response.json();
            setProjects(data);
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

    const handleEdit = (project) => {
        setFormData({
            name: project.name || "",
            description: project.description || "",
            status: project.status || "Pending",
        });

        setEditingId(project.id);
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

            const response = await fetch(
                isEditing
                    ? `${API_URL}/api/projects/${editingId}`
                    : `${API_URL}/api/projects`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(formData),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save project");
            }

            resetForm();
            await fetchProjects();

            setSuccess(
                isEditing
                    ? "Project updated successfully!"
                    : "Project created successfully!"
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project? Its related tasks may also be deleted."
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await fetch(`${API_URL}/api/projects/${id}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to delete project");
            }

            await fetchProjects();
            setSuccess("Project deleted successfully!");
        } catch (err) {
            setError(err.message);
        }
    };

    const formatDate = (value) => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleDateString("en-IN");
    };

    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case "completed": return "bg-success";
            case "in progress": return "bg-primary";
            case "pending": return "bg-warning text-dark";
            default: return "bg-secondary";
        }
    };

    return (
        <div className="container-fluid p-4">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold">Projects Management</h2>
                    <p className="text-secondary">
                        Create, update and manage your projects.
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
                    {showForm ? "Close Form" : "+ Create Project"}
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
                        {editingId ? "Edit Project" : "Create New Project"}
                    </h5>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Project Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-control"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter project name"
                                maxLength={150}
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
                                placeholder="Enter project description"
                            />
                        </div>

                        <div className="mb-3">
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

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Project"
                                    : "Save Project"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary ms-2"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            )}

            {loading ? (
                <p>Loading projects...</p>
            ) : projects.length === 0 ? (
                <div className="alert alert-info">No projects found.</div>
            ) : (
                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Project Name</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {projects.map((project) => (
                                    <tr key={project.id}>
                                        <td>{project.id}</td>
                                        <td className="fw-semibold">
                                            {project.name}
                                        </td>
                                        <td>{project.description || "-"}</td>
                                        <td>
                                            <span className={`badge ${getStatusClass(project.status)}`}>
                                                {project.status}
                                            </span>
                                        </td>
                                        <td>{formatDate(project.created_at)}</td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                onClick={() => handleEdit(project)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(project.id)}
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
