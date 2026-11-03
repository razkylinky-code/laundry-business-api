
require("dotenv").config();

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const User = require("./User.js");
const { protect } = require("./auth.js");

const router = express.Router();

// ==========================================
// 1. NODEMAILER CONFIGURATION
// ==========================================

const emailTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

// Verify Gmail connection
emailTransporter.verify((error) => {
    if (error) {
        console.error("Email connection failed:");
        console.error(error.message);
    } else {
        console.log("Email server is ready to send messages!");
    }
});

// ==========================================
// 2. ESCAPE HTML CONTENT
// ==========================================

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// 3. SEND WELCOME EMAIL
// ==========================================

async function sendWelcomeEmail(name, email) {
    const safeName = escapeHtml(name);

    const emailResult = await emailTransporter.sendMail({
        from: `"Chat API" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Welcome to Chat API",
        text: `Welcome, ${name}! Your account was created successfully. You can now sign in and explore Chat API.`,
        html: `
            <div style="background-color:#f4f7fb;padding:32px;font-family:Arial,sans-serif;color:#1f2937">
                <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px">

                    <h1 style="margin-top:0;color:#2563eb">
                        Welcome to Chat API!
                    </h1>

                    <p>Hello ${safeName},</p>

                    <p>
                        Your account has been created successfully.
                        You can now sign in and start exploring Chat API.
                    </p>

                    <p>We're glad you're here!</p>

                    <hr style="border:0;border-top:1px solid #e5e7eb;margin:24px 0">

                    <p style="font-size:12px;color:#6b7280">
                        This is an automated message.
                        Please don't reply to this email.
                    </p>

                </div>
            </div>
        `
    });

    return emailResult;
}

// ==========================================
// 4. DATABASE CONNECTION
// ==========================================


// ==========================================
// 5. REGISTER ROUTE
// ==========================================

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Step 1: Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required"
            });
        }

        // Step 2: Check if email already exists
        const existing = await User.findOne({ email });

        if (existing) {
            return res.status(409).json({
                message: "That Email is already registered"
            });
        }

        // Step 3: Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Step 4: Save user to database
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Step 5: Send welcome email
        try {
            const emailResult = await sendWelcomeEmail(
                user.name,
                user.email
            );

            console.log("Welcome email sent successfully!");
            console.log("Message ID:", emailResult.messageId);

        } catch (emailError) {
            console.error("Welcome email failed!");
            console.error("Error message:", emailError.message);
            console.error("Error code:", emailError.code);
            console.error("Response:", emailError.response);
        }

        // Step 6: Return user details without password
        return res.status(201).json({
            message: "Registration successful",
            id: user._id,
            name: user.name,
            email: user.email
        });

    } catch (err) {

        // Handle duplicate email database error
        if (err.code === 11000) {
            return res.status(409).json({
                message: "That Email is already registered"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
});

// ==========================================
// 6. LOGIN ROUTE
// ==========================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Step 1: Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Step 2: Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Step 3: Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Step 4: Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // Step 5: Return login response
        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
});

// ==========================================
// 7. GET LOGGED-IN USER
// ==========================================

router.get("/me", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            id: user._id,
            name: user.name,
            email: user.email
        });

    } catch (err) {
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
});

// ==========================================
// 8. HANDLE UNKNOWN ROUTES
// ==========================================

module .exports = router;   
