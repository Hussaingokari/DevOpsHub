
"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch projects and tasks from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [projectsResponse, tasksResponse] = await Promise.all([
          fetch(`${API_URL}/api/projects`),
          fetch(`${API_URL}/api/tasks`)
        ]);

        if (!projectsResponse.ok || !tasksResponse.ok) {
          throw new Error("Unable to fetch dashboard data");
        }

        const projectsData = await projectsResponse.json();
        const tasksData = await tasksResponse.json();

        setProjects(projectsData);
        setTasks(tasksData);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Dashboard calculations
  const completedTasks = tasks.filter(
    task => task.status?.toLowerCase() === "completed"
  ).length;

  const pendingTasks = tasks.filter(
    task => task.status?.toLowerCase() === "pending"
  ).length;

  const activeProjects = projects.filter(
    project => project.status?.toLowerCase() !== "completed"
  ).length;

  const highPriorityTasks = tasks.filter(
    task => task.priority?.toLowerCase() === "high"
  ).length;

  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  return (
    <div className="container-fluid">
      <div className="row min-vh-100">

        {/* Sidebar */}
        <aside className="col-md-2 text-white p-4">
          <h3 className="mb-2">⚡ DevOpsHub</h3>
          <p className="text-secondary small">PROJECT MANAGEMENT</p>

          <nav className="mt-5">
            <p className="text-secondary small">MENU</p>

            <ul className="nav flex-column gap-3">
              <li>
                <a className="nav-link text-white active" href="#">
                  ◫ &nbsp; Dashboard
                </a>
              </li>
              <li>
                <a className="nav-link text-white" href="#projects">
                  ▣ &nbsp; Projects
                </a>
              </li>
              <li>
                <a className="nav-link text-white" href="#tasks">
                  ✓ &nbsp; Tasks
                </a>
              </li>
            </ul>
          </nav>

          <div className="sidebar-bottom mt-auto">
            <hr className="border-secondary" />
            <div className="d-flex align-items-center gap-2">
              <div className="profile-avatar">H</div>
              <div>
                <strong>Hussain</strong>
                <p className="small text-secondary mb-0">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="col-md-10 p-4">

          {/* Topbar */}
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div>
              <h2>Dashboard Overview</h2>
              <p>Welcome back! Here's your project summary.</p>
            </div>

            <button className="btn btn-primary">
              + Create Project
            </button>
          </div>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {/* Statistics */}
          <div className="row g-4 mb-4">

            <div className="col-lg-4 col-md-6">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Projects</span>
                  <div className="stat-icon purple">▣</div>
                </div>
                <h2>{loading ? "..." : projects.length}</h2>
                <small>Projects created</small>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Tasks</span>
                  <div className="stat-icon blue">✓</div>
                </div>
                <h2>{loading ? "..." : tasks.length}</h2>
                <small>Tasks assigned</small>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Completed Tasks</span>
                  <div className="stat-icon green">★</div>
                </div>
                <h2>{loading ? "..." : completedTasks}</h2>
                <small>Tasks completed</small>
              </div>
            </div>

          </div>

          {/* Project Progress and Summary */}
          <div className="row g-4 mb-4">

            <div className="col-lg-8">
              <div className="dashboard-card h-100">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5>Project Progress</h5>
                  <span className="small text-muted">
                    Overall
                  </span>
                </div>

                <h6>Task Completion</h6>
                <p className="text-muted small">
                  Progress across all projects
                </p>

                <div className="progress mb-3" style={{ height: "9px" }}>
                  <div
                    className="progress-bar"
                    style={{
                      width: `${progress}%`,
                      background: "#6366f1"
                    }}
                  ></div>
                </div>

                <div className="d-flex justify-content-between">
                  <small className="text-muted">
                    Completed tasks
                  </small>
                  <strong>{progress}%</strong>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="dashboard-card h-100">
                <h5 className="mb-4">Quick Summary</h5>

                <div className="summary-item">
                  <span>Active Projects</span>
                  <strong>{loading ? "..." : activeProjects}</strong>
                </div>

                <div className="summary-item">
                  <span>Pending Tasks</span>
                  <strong>{loading ? "..." : pendingTasks}</strong>
                </div>

                <div className="summary-item">
                  <span>High Priority</span>
                  <strong>{loading ? "..." : highPriorityTasks}</strong>
                </div>
              </div>
            </div>

          </div>

          {/* Recent Projects */}
          <div className="dashboard-card mb-4" id="projects">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h5>Recent Projects</h5>
                <p className="text-muted small mb-0">
                  Manage and monitor your projects
                </p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Project Name</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Created At</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        Loading projects...
                      </td>
                    </tr>
                  ) : projects.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        No projects found.
                      </td>
                    </tr>
                  ) : (
                    projects.map(project => (
                      <tr key={project.id}>
                        <td>
                          <strong>{project.name}</strong>
                        </td>
                        <td>{project.description || "No description"}</td>
                        <td>
                          <span className="status-badge">
                            {project.status}
                          </span>
                        </td>
                        <td>
                          {new Date(project.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Tasks */}
          <div className="dashboard-card" id="tasks">
            <h5 className="mb-4">Recent Tasks</h5>

            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        Loading tasks...
                      </td>
                    </tr>
                  ) : tasks.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        No tasks found.
                      </td>
                    </tr>
                  ) : (
                    tasks.map(task => (
                      <tr key={task.id}>
                        <td>
                          <strong>{task.title}</strong>
                        </td>
                        <td>{task.project_name || "Unassigned"}</td>
                        <td>{task.priority}</td>
                        <td>
                          <span className="status-badge">
                            {task.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <footer className="text-center text-muted mt-5 small">
            © 2026 DevOpsHub. All rights reserved.
          </footer>

        </main>
      </div>
    </div>
  );
}
