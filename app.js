
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const userRoutes = require("./Users.js");
const orderRoutes = require("./Orders.js");
const chatRoutes = require("./chat.js");

const app = express();
const logger = require("./logger");
// ==========================================
// 1. MIDDLEWARE
// ==========================================


// Read JSON data sent by clients
app.use(express.json());
app.use(logger);

// ==========================================
// 2. HEALTH CHECK
// ==========================================

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Laundry Business API is running."
    });
});

// ==========================================
// 3. AUTHENTICATION ROUTES
// ==========================================

app.use("/api/auth", userRoutes);

// ==========================================
// 4. LAUNDRY ORDER ROUTES
// ==========================================

app.use("/api/orders", orderRoutes);

// 5. LAUNDRY AI ASSISTANT ROUTES
app.use("/api/chat", chatRoutes);

// ==========================================
// 5. HANDLE UNKNOWN ROUTES
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found."
    });
});

// ==========================================
// 6. START SERVER AFTER DATABASE CONNECTS
// ==========================================

const PORT = process.env.PORT || 7000;

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected to MongoDB successfully.");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Laundry Business API running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Unable to connect to MongoDB:", error.message);
        process.exit(1);
    }
}

startServer();
