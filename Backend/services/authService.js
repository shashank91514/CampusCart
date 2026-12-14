
const User = require("../models/User");
const College = require("../models/College");
const EmailVerification = require("../models/EmailVerification");

const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const sendVerificationEmail = require("./email.Service");


// Generate OTP and save its hash
const generateAndSaveOTP = async (email) => {

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await EmailVerification.findOneAndUpdate(
        { email },
        {
            otpHash,
            expiresAt,
            attempts: 0
        },
        {
            upsert: true,
            new: true,
            runValidators: true
        }
    );

    return otp;
};


// Register new user
const registerUser = async (name, email, password, college, course) => {

    if (!name || !email || !password || !college || !course) {
        throw new Error("Please provide all required fields");
    }

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        typeof college !== "string" ||
        typeof course !== "string"
    ) {
        throw new Error("Invalid registration details");
    }

    if (password.length < 6) {
        throw new Error("Password must be at least 6 characters long");
    }

    name = name.trim();
    email = email.trim().toLowerCase();
    college = college.trim();
    course = course.trim();

    if (!name || !email || !college || !course) {
        throw new Error("Please provide all required fields");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        throw new Error("Please provide a valid email address");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("User already exists with this email");
    }

    const collegeData = await College.findOne({ name: college });

    if (!collegeData) {
        throw new Error("College not found");
    }

    const emailDomain = email.split("@")[1];

    const isValidDomain = collegeData.emailDomains.some(
        domain => domain.trim().toLowerCase() === emailDomain
    );

    if (!isValidDomain) {
        throw new Error("Please use your official college email address");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
        college: collegeData.name,
        course
    });

    try {

        const otp = await generateAndSaveOTP(email);

        await sendVerificationEmail(email, otp);

    } catch (error) {

        await EmailVerification.deleteOne({ email });
        await User.deleteOne({ _id: newUser._id });

        throw new Error(
            "Unable to send verification email. Please try registering again."
        );
    }

    const { password: userPassword, ...userData } = newUser.toObject();

    return userData;
};


// Verify OTP
const verifyOTP = async (email, otp) => {

    if (!email || !otp) {
        throw new Error("Email and OTP are required");
    }

    if (typeof email !== "string" || typeof otp !== "string") {
        throw new Error("Invalid email or OTP format");
    }

    email = email.trim().toLowerCase();
    otp = otp.trim();

    if (!email || !otp) {
        throw new Error("Email and OTP are required");
    }

    const verification = await EmailVerification.findOne({ email });

    if (!verification) {
        throw new Error("OTP not found. Please request a new OTP.");
    }

    if (verification.attempts >= 5) {
        await EmailVerification.deleteOne({ email });
        throw new Error("Too many incorrect attempts. Please request a new OTP.");
    }

    if (verification.expiresAt <= new Date()) {
        await EmailVerification.deleteOne({ email });
        throw new Error("OTP has expired. Please request a new OTP.");
    }

    const isOTPValid = await bcrypt.compare(
        otp,
        verification.otpHash
    );

    if (!isOTPValid) {

        verification.attempts += 1;

        await verification.save();

        if (verification.attempts >= 5) {
            await EmailVerification.deleteOne({ email });

            throw new Error(
                "Too many incorrect attempts. Please request a new OTP."
            );
        }

        throw new Error("Invalid OTP");
    }

    const user = await User.findOne({ email });

    if (!user) {
        await EmailVerification.deleteOne({ email });
        throw new Error("User not found. Please register again.");
    }

    user.isEmailVerified = true;

    await user.save();

    await EmailVerification.deleteOne({ email });

    return {
        email: user.email,
        isEmailVerified: user.isEmailVerified
    };
};


// Login user
const loginUser = async (email, password) => {

    if (!email || !password) {
        throw new Error("Please provide email and password");
    }

    if (
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        throw new Error("Invalid login details");
    }

    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    if (!user.isEmailVerified) {
        throw new Error("Please verify your email before logging in");
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        }
    );

    const { password: userPassword, ...userData } = user.toObject();

    return {
        token,
        user: userData
    };
};


// Update user profile
const updateUserProfile = async (userId, updateData) => {

    if (!updateData || typeof updateData !== "object" || Array.isArray(updateData)) {
        throw new Error("Please provide at least one field to update");
    }

    // Allowed fields for profile update
    const allowedFields = [
        "name",
        "college",
        "course",
        "profileImage",
        "phoneNumber",
        "isPhoneNumberPublic"
    ];

    // Store only allowed fields
    const updates = {};

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            updates[field] = updateData[field];
        }
    }

    // Check whether any field was provided
    if (Object.keys(updates).length === 0) {
        throw new Error("Please provide at least one field to update");
    }

    // Validate phone sharing permission
    if (
        updates.isPhoneNumberPublic !== undefined &&
        typeof updates.isPhoneNumberPublic !== "boolean"
    ) {
        throw new Error("isPhoneNumberPublic must be a boolean");
    }

    // Validate input types and trim string values
    for (const field in updates) {

        if (field === "isPhoneNumberPublic") {
            continue;
        }

        if (typeof updates[field] !== "string") {
            throw new Error(`Invalid value for ${field}`);
        }

        updates[field] = updates[field].trim();
    }

    // Validate phone number format
    if (updates.phoneNumber) {

        const phoneRegex = /^\+?[0-9\s()-]{7,20}$/;

        const digitCount = updates.phoneNumber.replace(/\D/g, "").length;

        if (
            !phoneRegex.test(updates.phoneNumber) ||
            digitCount < 7 ||
            digitCount > 15
        ) {
            throw new Error("Please provide a valid phone number");
        }
    }

    // Check required fields are not empty
    for (const field of ["name", "college", "course"]) {

        if (
            updates[field] !== undefined &&
            !updates[field]
        ) {
            throw new Error(`${field} cannot be empty`);
        }
    }

    // Find logged-in user
    const user = await User.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    // Validate college if student wants to change it
    if (updates.college) {

        const collegeData = await College.findOne({
            name: updates.college
        });

        if (!collegeData) {
            throw new Error("College not found");
        }

        const emailDomain = user.email.split("@")[1].toLowerCase();

        const isValidDomain = collegeData.emailDomains.some(
            domain => domain.trim().toLowerCase() === emailDomain
        );

        if (!isValidDomain) {
            throw new Error(
                "Your registered email does not belong to this college"
            );
        }

        updates.college = collegeData.name;
    }

    // Update user profile
    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    ).select("-password");

    return updatedUser;
};


// Get public seller details
const getSellerDetails = async (sellerId) => {

    // Find seller using ID
    const seller = await User.findById(sellerId).select(
        "name email college course profileImage phoneNumber isPhoneNumberPublic"
    );

    if (!seller) {
        throw new Error("Seller not found");
    }

    // Prepare public seller details
    const sellerDetails = {
        name: seller.name,
        email: seller.email,
        college: seller.college,
        course: seller.course,
        profileImage: seller.profileImage
    };

    // Show phone number only if seller has given permission
    if (seller.isPhoneNumberPublic && seller.phoneNumber) {
        sellerDetails.phoneNumber = seller.phoneNumber;
    }

    return sellerDetails;
};


// Export all services
module.exports = {
    registerUser,
    generateAndSaveOTP,
    verifyOTP,
    loginUser,
    updateUserProfile,
    getSellerDetails
};
