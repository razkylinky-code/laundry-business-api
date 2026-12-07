
const express = require("express");
const OpenAI = require("openai");

const Conversation = require("./conversation.js");
const { protect } = require("./auth.js");

const router = express.Router();

// Gemini AI configuration
const client = new OpenAI({
    apiKey: process.env.AI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

// Laundry assistant instructions
const systemMessage = {
    role: "system",
    content: `
        You are a helpful AI assistant for a laundry business.

        Help customers with:
        - Laundry services
        - Washing and ironing
        - Dry cleaning
        - Clothes weight and pricing questions
        - Order status explanations
        - Laundry care tips

        Be polite, professional and helpful.
        Do not invent prices or claim an order has been processed.
        Direct customers to contact the laundry business
        for confirmed prices and order updates.
    `
};

// ==========================================
// 1. SEND MESSAGE TO LAUNDRY AI
// POST /api/chat
// ==========================================

router.post("/", protect, async (req, res) => {
    try {
        const { message } = req.body;

        if (
            !message ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: "Please provide a valid message."
            });
        }

        let conversation = await Conversation.findOne({
            user: req.user.id
        });

        if (!conversation) {
            conversation = await Conversation.create({
                user: req.user.id,
                messages: []
            });
        }

        const previousMessages = conversation.messages.map((item) => ({
            role: item.role,
            content: item.content
        }));

        const messages = [
            systemMessage,
            ...previousMessages,
            {
                role: "user",
                content: message.trim()
            }
        ];

        
const completion = await client.chat.completions.create(
    {
        model: "gemini-3.5-flash-lite",
        messages
    },
    {
        timeout: 60000
    }
);

        const reply = completion.choices[0].message.content;

        if (!reply) {
            throw new Error("AI returned an empty response");
        }

        conversation.messages.push(
            {
                role: "user",
                content: message.trim()
            },
            {
                role: "assistant",
                content: reply
            }
        );

        await conversation.save();

        return res.status(200).json({
            message: "Reply generated successfully.",
            reply
        });

    } catch (error) {
        console.error("Laundry AI error:", error);

        return res.status(503).json({
            message: "The laundry assistant is temporarily unavailable. Please try again later."
        });
    }
});

// ==========================================
// 2. GET CHAT HISTORY
// GET /api/chat/history
// ==========================================

router.get("/history", protect, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            user: req.user.id
        });

        return res.status(200).json({
            history: conversation ? conversation.messages : []
        });

    } catch (error) {
        console.error("Get chat history error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve chat history."
        });
    }
});

// ==========================================
// 3. DELETE CHAT HISTORY
// DELETE /api/chat/history
// ==========================================

router.delete("/history", protect, async (req, res) => {
    try {
        await Conversation.findOneAndDelete({
            user: req.user.id
        });

        return res.status(200).json({
            message: "Chat history cleared successfully."
        });

    } catch (error) {
        console.error("Delete chat history error:", error.message);

        return res.status(500).json({
            message: "Unable to clear chat history."
        });
    }
});

module.exports = router;
