
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Serve static files from public folder
app.use(express.static(path.join(__dirname, "public")));

// Authentication routes
app.use("/api/auth", authRoutes);

// Product routes
app.use("/api/products", productRoutes);

// Payment routes
app.use("/api/payments", paymentRoutes);

// AI routes
app.use("/api/ai", aiRoutes);

// Temporary test route
app.get("/api/auth/test", (req, res) => {
    res.send("Auth routes are working");
});

// Test route
app.get("/", (req, res) => {
    res.send("CampusCart API is running");
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

// Global error handling middleware
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 400;
    let message = err.error?.description || err.message || "Internal server error.";

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        statusCode = 400;
        message = "Invalid JSON payload.";
    } else if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors).map((e) => e.message).join(", ") || "Validation failed.";
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format.";
    } else if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0];
        message = field ? `${field} already exists.` : "Duplicate record found.";
    } else if (err.name === "MulterError" || message === "Only image files are allowed") {
        statusCode = 400;
    } else if (
        message === "Invalid email or password" ||
        message === "Please verify your email before logging in"
    ) {
        statusCode = 401;
    } else if (
        message === "You cannot purchase your own product." ||
        message === "Your registered email does not belong to this college"
    ) {
        statusCode = 403;
    } else if (
        message === "Product not found" ||
        message === "Product not found." ||
        message === "Seller not found" ||
        message === "College not found" ||
        message === "Payment record not found." ||
        message === "User not found" ||
        message === "User not found. Please register again." ||
        message.startsWith("Product not found")
    ) {
        statusCode = 404;
    } else if (
        message === "User already exists with this email" ||
        message === "This product is no longer available." ||
        message === "This payment has already been processed." ||
        message === "This payment is already successful."
    ) {
        statusCode = 409;
    } else if (message === "AI request limit reached. Please try again later.") {
        statusCode = 429;
    } else if (
        message === "Unable to send verification email. Please try registering again." ||
        message === "Gemini authentication failed. Please check API configuration." ||
        message === "Gemini model is unavailable. Please check the model configuration." ||
        message === "Unable to generate AI response. Please try again later." ||
        message === "JWT_SECRET is not configured"
    ) {
        statusCode = 500;
    } else if (!err.statusCode && !err.status && err.name !== "Error") {
        statusCode = 500;
        message = "Internal server error.";
    }

    if (statusCode >= 500) {
        console.error("Server Error:", err);
    }

    res.status(statusCode).json({
        success: false,
        message
    });
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, (err) => {
        if (err) {
            console.error(`Failed to start CampusCart server on port ${PORT}:`, err.message);
            process.exit(1);
        }
        console.log(`CampusCart server is running on port ${PORT}`);
    });
};

startServer();
