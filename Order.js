
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true
        },

        serviceType: {
            type: String,
            required: [true, "Laundry service type is required"],
            trim: true
        },

        weight: {
            type: Number,
            required: [true, "Clothes weight is required"],
            min: [0.1, "Weight must be greater than zero"]
        },

        amount: {
            type: Number,
            required: [true, "Order amount is required"],
            min: [0, "Amount cannot be negative"]
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "Processing",
                "Washing",
                "Ironing",
                "Ready for Collection",
                "Delivered"
            ],
            default: "Pending"
        },

        paymentStatus: {
            type: String,
            enum: ["Unpaid", "Paid"],
            default: "Unpaid"
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Order", orderSchema);
