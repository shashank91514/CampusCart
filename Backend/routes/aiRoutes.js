
const express = require("express");

const router = express.Router();

// Import AI controller
const {
    generateResponse
} = require("../controllers/aiController");

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import AI rate limiter
const aiRateLimiter = require("../middleware/aiRateLimiter");

// Generate AI response (Protected + Rate Limited Route)
router.post(
    "/generate",
    protect,
    aiRateLimiter,
    generateResponse
);

// Export router
module.exports = router;
