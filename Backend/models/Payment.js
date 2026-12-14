
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        // Product purchased by the buyer
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        // Buyer who made the payment
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Seller who listed the product
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Payment amount in paise
        amount: {
            type: Number,
            required: true,
            min: 1
        },

        // Payment currency
        currency: {
            type: String,
            default: "INR"
        },

        // Razorpay order ID
        razorpayOrderId: {
            type: String,
            required: true,
            unique: true
        },

        // Razorpay payment ID
        razorpayPaymentId: {
            type: String,
            default: null
        },

        // Payment status
        status: {
            type: String,
            enum: ["Pending", "Paid", "Failed"],
            default: "Pending"
        },

        // Reason for payment failure
        failureReason: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Create Payment model
const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
