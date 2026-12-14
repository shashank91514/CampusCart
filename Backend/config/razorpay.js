
const Razorpay = require("razorpay");

// Initialize Razorpay instance using environment variables
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Export Razorpay instance
module.exports = razorpay;
