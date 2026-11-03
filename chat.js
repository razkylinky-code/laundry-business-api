require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const OpenAI = require("openai");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

const Conversation = require("./conversation.js");
const { protect, optionalProtect } = require("./auth.js");
const userRoutes = require("./Users.js");


const app = express();

app.use(express.json());
app.use(userRoutes);





const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"), false);
        }
    }
});

// Gemini AI configuration
const client = new OpenAI({
    apiKey: process.env.AI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

function uploadToCloudinary(buffer) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "chat-api" },
            (error, result) => {
                if (error) {
                    return reject(error);
                }
                if (!result) {
                    return reject(new Error("Cloudinary returned no upload result"));
                }
                resolve(result);
            }
        );

        stream.end(buffer);
    });
}
// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("Connected to store room"))
    .catch((error) => console.log("Database error:", error.message));

// Chat route
app.post("/chat", optionalProtect, async (req, res) => {
    try {
        const { message, conversationId, history } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Please provide a valid message"
            });
        }

        let conversation;
        let messages = [];

        if (conversationId) {
            conversation = await Conversation.findById(conversationId);

            if (!conversation) {
                return res.status(404).json({
                    message: "Conversation not found"
                });
            }

            if (
                conversation.user &&
                (!req.user ||
                conversation.user.toString() !== req.user.id)
            ) {
                return res.status(403).json({
                    message: "You do not own this conversation"
                });
            }

            messages = conversation.messages.map((item) => ({
                role: item.role,
                content: item.content
            }));

        } else if (Array.isArray(history)) {
            messages = history
                .filter((item) =>
                    ["user", "assistant"].includes(item.role) &&
                    typeof item.content === "string"
                )
                .map((item) => ({
                    role: item.role,
                    content: item.content
                }));
        }

        messages.push({
            role: "user",
            content: message.trim()
        });

        const completion = await client.chat.completions.create({
            model: "gemini-3.8-flash",
            messages: messages
        });

        const reply = completion.choices[0].message.content;

        if (req.user) {
            if (!conversation) {
                conversation = await Conversation.create({
                    user: req.user.id,
                    messages: []
                });
            }

            conversation.messages.push({
                role: "user",
                content: message.trim()
            });

            conversation.messages.push({
                role: "assistant",
                content: reply
            });

            await conversation.save();
        }

        return res.status(200).json({
            message: "Reply generated successfully",
            conversationId: conversation ? conversation._id : null,
            reply: reply
        });

    } catch (error) {
        console.error("Chat error:", error.message);

        return res.status(500).json({
            message: "Unable to process your message"
        });
    }
});

// Get conversation by ID
app.get("/conversations/:id", protect, async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.id);

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        if (conversation.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You do not own this conversation"
            });
        }

        return res.status(200).json(conversation);

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "This is not a valid ID"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
});

app.post("/upload", protect, upload.single("image"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    try {
        const result = await uploadToCloudinary(req.file.buffer);

        return res.status(201).json({
            url: result.secure_url,
            publicId: result.public_id,
            uploadedBy: req.user.id
        });

    } catch (error) {
        console.error("Cloudinary upload error:", error.message);

        return res.status(503).json({
            message: "Could not upload the image right now. Please try again later."
        });
    }
});app.post("/upload", protect, upload.single("image"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    try {
        const result = await uploadToCloudinary(req.file.buffer);

        return res.status(201).json({
            url: result.secure_url,
            publicId: result.public_id,
            uploadedBy: req.user.id
        });

    } catch (error) {
        console.error("Cloudinary upload error:", error.message);

        return res.status(503).json({
            message: "Could not upload the image right now. Please try again later."
        });
    }
});app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof multer.MulterError) {
        const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;

        return res.status(status).json({
            message:
                err.code === "LIMIT_FILE_SIZE"
                    ? "Image must be 5 MB or smaller"
                    : err.message,
            code: err.code
        });
    }

    // Your fileFilter rejects non-image files with this error.
    if (err.message === "Only image files are allowed") {
        return res.status(400).json({
            message: err.message
        });
    }

    console.error("Upload error:", err);

    return res.status(500).json({
        message: "Unable to process the upload"
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Start server
const PORT = process.env.PORT || 7000;
app.listen(PORT, () => {
    console.log(`Chat API running on http://localhost:${PORT}`);
});
