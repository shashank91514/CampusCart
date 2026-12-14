
const rateLimit = require("express-rate-limit");

// AI API rate limiter
const aiRateLimiter = rateLimit({

    // Time window: 15 minutes
    windowMs: 15 * 60 * 1000,

    // Maximum 10 requests per user
    limit: 10,

    // Use authenticated user's ID as the rate limit key
    keyGenerator: (req) => req.user._id.toString(),

    // Return standard rate limit headers
    standardHeaders: "draft-8",

    // Disable legacy headers
    legacyHeaders: false,

    // Custom response when limit is exceeded
    message: {
        success: false,
        message: "You have reached the AI request limit. Please try again after 15 minutes."
    }

});

// Export rate limiter
module.exports = aiRateLimiter;
