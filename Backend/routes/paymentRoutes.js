
const express = require("express");

const router = express.Router();

// Import payment controllers
const {
    createOrder,
    verifyPayment,
    paymentFailed
} = require("../controllers/paymentController");

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Create Razorpay payment order (Protected)
router.post("/create-order", protect, createOrder);

// Verify Razorpay payment (Protected)
router.post("/verify-payment", protect, verifyPayment);

// Handle failed payment (Protected)
router.post("/payment-failed", protect, paymentFailed);

// Export router
module.exports = router;
