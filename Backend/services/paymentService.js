
const crypto = require("crypto");

const Product = require("../models/Product");
const Payment = require("../models/Payment");
const razorpay = require("../config/razorpay");


// Create Razorpay payment order
const createPaymentOrder = async (productId, buyerId) => {

    const product = await Product.findById(productId);

    if (!product) {
        throw new Error("Product not found.");
    }

    if (product.status !== "Available") {
        throw new Error("This product is no longer available.");
    }

    if (product.seller.toString() === buyerId.toString()) {
        throw new Error("You cannot purchase your own product.");
    }

    const amount = Math.round(product.price * 100);

    const razorpayOrder = await razorpay.orders.create({
        amount: amount,
        currency: "INR",
        receipt: `product_${product._id}`,
        notes: {
            productId: product._id.toString(),
            buyerId: buyerId.toString(),
            sellerId: product.seller.toString()
        }
    });

    const payment = await Payment.create({
        product: product._id,
        buyer: buyerId,
        seller: product.seller,
        amount: amount,
        currency: "INR",
        razorpayOrderId: razorpayOrder.id,
        status: "Pending"
    });

    return {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        key: process.env.RAZORPAY_KEY_ID,
        paymentId: payment._id
    };
};


// Verify Razorpay payment
const verifyPayment = async (
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    buyerId
) => {

    const payment = await Payment.findOne({
        razorpayOrderId,
        buyer: buyerId
    });

    if (!payment) {
        throw new Error("Payment record not found.");
    }

    if (payment.status === "Paid") {

        if (payment.razorpayPaymentId === razorpayPaymentId) {
            return {
                message: "Payment already verified successfully."
            };
        }

        throw new Error("This payment has already been processed.");
    }

    const expectedSignature = crypto
        .createHmac(
            "sha256",
            process.env.RAZORPAY_KEY_SECRET
        )
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpaySignature);

    const isSignatureValid =
        expectedBuffer.length === receivedBuffer.length &&
        crypto.timingSafeEqual(
            expectedBuffer,
            receivedBuffer
        );

    if (!isSignatureValid) {
        throw new Error("Invalid payment signature.");
    }

    const razorpayPayment = await razorpay.payments.fetch(
        razorpayPaymentId
    );

    if (razorpayPayment.order_id !== razorpayOrderId) {
        throw new Error("Payment order ID does not match.");
    }

    if (razorpayPayment.amount !== payment.amount) {
        throw new Error("Payment amount does not match.");
    }

    if (razorpayPayment.currency !== payment.currency) {
        throw new Error("Payment currency does not match.");
    }

    if (razorpayPayment.status !== "captured") {
        throw new Error("Payment has not been captured yet.");
    }

    const session = await Payment.startSession();

    try {

        let result;

        await session.withTransaction(async () => {

            const currentPayment = await Payment.findById(
                payment._id
            ).session(session);

            if (!currentPayment) {
                throw new Error("Payment record not found.");
            }

            if (currentPayment.status === "Paid") {

                if (
                    currentPayment.razorpayPaymentId ===
                    razorpayPaymentId
                ) {
                    result = {
                        message: "Payment already verified successfully."
                    };

                    return;
                }

                throw new Error(
                    "This payment has already been processed."
                );
            }

            const product = await Product.findOneAndUpdate(
                {
                    _id: currentPayment.product,
                    status: "Available"
                },
                {
                    $set: {
                        status: "Sold"
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!product) {
                const error = new Error(
                    "Product is no longer available."
                );

                error.code = "PRODUCT_UNAVAILABLE";

                throw error;
            }

            currentPayment.razorpayPaymentId = razorpayPaymentId;
            currentPayment.status = "Paid";
            currentPayment.failureReason = "";

            await currentPayment.save({ session });

            result = {
                message: "Payment verified successfully.",
                paymentId: currentPayment._id,
                productId: product._id,
                paymentStatus: currentPayment.status,
                productStatus: product.status
            };
        });

        return result;

    } catch (error) {

        if (error.code === "PRODUCT_UNAVAILABLE") {

            await Payment.findOneAndUpdate(
                {
                    _id: payment._id,
                    status: "Pending"
                },
                {
                    $set: {
                        razorpayPaymentId: razorpayPaymentId,
                        status: "Paid",
                        failureReason:
                            "Payment captured, but product is no longer available. Refund required."
                    }
                }
            );

            return {
                message:
                    "Payment received, but product is unavailable. Refund is required.",
                paymentStatus: "Paid",
                refundRequired: true
            };
        }

        throw error;

    } finally {
        await session.endSession();
    }
};


// Mark failed Razorpay payment
const markPaymentFailed = async (
    razorpayOrderId,
    razorpayPaymentId,
    buyerId
) => {

    // Find payment record belonging to buyer
    const payment = await Payment.findOne({
        razorpayOrderId,
        buyer: buyerId
    });

    if (!payment) {
        throw new Error("Payment record not found.");
    }

    // Prevent changing successful payment
    if (payment.status === "Paid") {
        throw new Error("This payment is already successful.");
    }

    // Fetch actual payment details from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(
        razorpayPaymentId
    );

    // Verify order ID
    if (razorpayPayment.order_id !== razorpayOrderId) {
        throw new Error("Payment order ID does not match.");
    }

    // Verify actual failed status
    if (razorpayPayment.status !== "failed") {
        throw new Error(
            "Razorpay has not confirmed payment failure."
        );
    }

    // Update payment record
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.status = "Failed";

    payment.failureReason =
        razorpayPayment.error_description ||
        razorpayPayment.error_reason ||
        "Payment failed.";

    await payment.save();

    return {
        message: "Payment failure recorded successfully.",
        paymentStatus: payment.status,
        failureReason: payment.failureReason
    };
};


// Export services
module.exports = {
    createPaymentOrder,
    verifyPayment,
    markPaymentFailed
};
