const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");

// Root API
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to DevOpsHub Backend!"
    });
});

// Health Check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "UP",
        message: "DevOpsHub Backend is running successfully"
    });
});

// Project Management APIs
app.use("/api/projects", projectRoutes);

// Task Management APIs
app.use("/api/tasks", taskRoutes);

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    res.status(500).json({
        message: "Internal server error"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`DevOpsHub Backend running on port ${PORT}`);
});
