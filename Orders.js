
const express = require("express");
const mongoose = require("mongoose");

const Order = require("./Order");
const { protect } = require("./auth");
const adminOnly = require("./adminOnly");

const router = express.Router();


// ==========================================
// 1. GET ALL LAUNDRY ORDERS
// Public route
// ==========================================

router.get("/", async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get orders error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve laundry orders."
        });
    }
});


// ==========================================
// 2. GET ONE LAUNDRY ORDER
// Public route
// ==========================================

router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        const order = await Order.findById(req.params.id)
            .populate("createdBy", "name email");

        if (!order) {
            return res.status(404).json({
                message: "Laundry order not found."
            });
        }

        return res.status(200).json(order);

    } catch (error) {
        console.error("Get order error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve this laundry order."
        });
    }
});


// ==========================================
// 3. CREATE A LAUNDRY ORDER
// Protected route
// ==========================================

router.post("/", protect, async (req, res) => {
    try {
        const {
            customerName,
            serviceType,
            weight,
            amount
        } = req.body;

        const order = await Order.create({
            customerName,
            serviceType,
            weight,
            amount,
            createdBy: req.user.id
        });

        return res.status(201).json({
            message: "Laundry order created successfully.",
            order
        });

    } catch (error) {
        console.error("Create order error:", error.message);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Unable to create laundry order."
        });
    }
});


// ==========================================
// 4. UPDATE A LAUNDRY ORDER
// Creator or admin only
// ==========================================

router.put("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Laundry order not found."
            });
        }

        const isOwner =
            order.createdBy.toString() === req.user.id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "Access denied. You can only update your own orders."
            });
        }

        const allowedFields = [
            "customerName",
            "serviceType",
            "weight",
            "amount",
            "status",
            "paymentStatus"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                order[field] = req.body[field];
            }
        });

        await order.save();

        return res.status(200).json({
            message: "Laundry order updated successfully.",
            order
        });

    } catch (error) {
        console.error("Update order error:", error.message);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Unable to update laundry order."
        });
    }
});


// ==========================================
// 5. DELETE A LAUNDRY ORDER
// Admin only
// ==========================================

router.delete("/:id", protect, adminOnly, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        const order = await Order.findByIdAndDelete(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Laundry order not found."
            });
        }

        return res.status(200).json({
            message: "Laundry order deleted successfully."
        });

    } catch (error) {
        console.error("Delete order error:", error.message);

        return res.status(500).json({
            message: "Unable to delete laundry order."
        });
    }
});


module.exports = router;
