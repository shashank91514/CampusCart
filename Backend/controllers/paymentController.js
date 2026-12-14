
const {
    createPaymentOrder,
    verifyPayment: verifyPaymentService,
    markPaymentFailed
} = require("../services/paymentService");


// Create payment order controller
const createOrder = async (req, res, next) => {
    try {

        // Get product ID from request body
        const { productId } = req.body || {};

        // Check product ID
        if (!productId || typeof productId !== "string") {
            throw new Error("Product ID is required.");
        }

        // Get logged-in buyer ID
        const buyerId = req.user._id;

        // Create payment order
        const order = await createPaymentOrder(
            productId,
            buyerId
        );

        // Send response
        res.status(201).json({
            success: true,
            message: "Payment order created successfully.",
            order
        });

    } catch (error) {
        next(error);
    }
};


// Verify successful payment controller
const verifyPayment = async (req, res, next) => {
    try {

        // Get Razorpay payment details
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body || {};

        // Check required payment details
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature ||
            typeof razorpay_order_id !== "string" ||
            typeof razorpay_payment_id !== "string" ||
            typeof razorpay_signature !== "string"
        ) {
            throw new Error(
                "All Razorpay payment details are required."
            );
        }

        // Get logged-in buyer ID
        const buyerId = req.user._id;

        // Verify payment
        const result = await verifyPaymentService(
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            buyerId
        );

        // Send response
        res.status(200).json({
            success: true,
            message: result.message,
            result
        });

    } catch (error) {
        next(error);
    }
};


// Handle failed payment controller
const paymentFailed = async (req, res, next) => {
    try {

        // Get Razorpay payment details
        const {
            razorpay_order_id,
            razorpay_payment_id
        } = req.body || {};

        // Check required payment details
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            typeof razorpay_order_id !== "string" ||
            typeof razorpay_payment_id !== "string"
        ) {
            throw new Error(
                "Razorpay order ID and payment ID are required."
            );
        }

        // Get logged-in buyer ID
        const buyerId = req.user._id;

        // Verify and save failed payment
        const result = await markPaymentFailed(
            razorpay_order_id,
            razorpay_payment_id,
            buyerId
        );

        // Send response
        res.status(200).json({
            success: true,
            message: result.message,
            result
        });

    } catch (error) {
        next(error);
    }
};


// Export controllers
module.exports = {
    createOrder,
    verifyPayment,
    paymentFailed
};
