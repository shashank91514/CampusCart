
const express = require("express");

const router = express.Router();

// Import controllers
const {
    register,
    verifyEmailOTP,
    login,
    getMe,
    updateProfile,
    getSeller
} = require("../controllers/authController");

// Import authentication middleware
const protect = require("../middleware/authMiddleware");


// Registration route
router.post("/register", register);

// Email OTP verification route
router.post("/verify-otp", verifyEmailOTP);

// Login route
router.post("/login", login);

// Get logged-in user profile (Protected)
router.get("/me", protect, getMe);

// Update logged-in user profile (Protected)
router.put("/update-profile", protect, updateProfile);

// Get seller details (Public)
router.get("/seller/:id", getSeller);


module.exports = router;
