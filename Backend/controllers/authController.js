
const {
    registerUser,
    verifyOTP,
    loginUser,
    updateUserProfile,
    getSellerDetails
} = require("../services/authService");


// Register controller
const register = async (req, res, next) => {
    try {

        // Get registration data
        const { name, email, password, college, course } = req.body || {};

        // Register user and send OTP
        const user = await registerUser(
            name,
            email,
            password,
            college,
            course
        );

        // Send response
        res.status(201).json({
            success: true,
            message: "Registration successful. Please check your email for OTP verification.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                course: user.course,
                isEmailVerified: user.isEmailVerified
            }
        });

    } catch (error) {
        next(error);
    }
};


// Verify email OTP controller
const verifyEmailOTP = async (req, res, next) => {
    try {

        // Get email and OTP from request body
        const { email, otp } = req.body || {};

        // Verify OTP
        const result = await verifyOTP(email, otp);

        // Send response
        res.status(200).json({
            success: true,
            message: "Email verified successfully.",
            user: result
        });

    } catch (error) {
        next(error);
    }
};


// Login controller
const login = async (req, res, next) => {
    try {

        // Get login data
        const { email, password } = req.body || {};

        // Login user
        const result = await loginUser(email, password);

        // Send response
        res.status(200).json({
            success: true,
            message: "Login successful.",
            token: result.token,
            user: result.user
        });

    } catch (error) {
        next(error);
    }
};


// Get logged-in user profile
const getMe = async (req, res, next) => {
    try {

        // Return logged-in user details
        res.status(200).json({
            success: true,
            user: req.user
        });

    } catch (error) {
        next(error);
    }
};


// Update logged-in user profile
const updateProfile = async (req, res, next) => {
    try {

        // Get logged-in user's ID from authentication middleware
        const userId = req.user._id;

        // Get profile data from request body
        const updateData = req.body || {};

        // Update user profile
        const updatedUser = await updateUserProfile(
            userId,
            updateData
        );

        // Send response
        res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: updatedUser
        });

    } catch (error) {
        next(error);
    }
};


// Get seller details
const getSeller = async (req, res, next) => {
    try {

        // Get seller ID from URL parameters
        const sellerId = req.params.id;

        // Fetch seller details
        const seller = await getSellerDetails(sellerId);

        // Send response
        res.status(200).json({
            success: true,
            seller
        });

    } catch (error) {
        next(error);
    }
};


// Export controllers
module.exports = {
    register,
    verifyEmailOTP,
    login,
    getMe,
    updateProfile,
    getSeller
};
