
const jwt = require("jsonwebtoken");
const User = require("../models/User");


// Authentication middleware
const protect = async (req, res, next) => {
    try {

        // Get authorization header
        const authHeader = req.headers.authorization;

        // Check whether token exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please login first."
            });
        }

        // Extract token from header
        const token = authHeader.split(" ")[1];

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find user using ID stored in token
        const user = await User.findById(decoded.id).select("-password");

        // Check whether user exists
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please login again."
            });
        }

        // Check email verification
        if (!user.isEmailVerified) {
            return res.status(401).json({
                success: false,
                message: "Please verify your email first."
            });
        }

        // Attach user details to request
        req.user = user;

        // Move to next middleware or controller
        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please login again."
        });

    }
};


module.exports = protect;
