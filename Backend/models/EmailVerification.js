
const mongoose = require("mongoose");

const emailVerificationSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        otpHash: {
            type: String,
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        attempts: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// Automatically delete expired OTP records
emailVerificationSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const EmailVerification = mongoose.model(
    "EmailVerification",
    emailVerificationSchema
);

module.exports = EmailVerification;
