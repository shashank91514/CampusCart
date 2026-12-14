
const transporter = require("../config/email");

const sendVerificationEmail = async (email, otp) => {

    // Email details
    const mailOptions = {
        from: {
            name: "CampusCart",
            address: process.env.EMAIL_USER
        },

        to: email,

        subject: "CampusCart - Email Verification",

        text: `Your CampusCart verification OTP is ${otp}. It is valid for 5 minutes.`,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">

                <h2 style="color: #333;">Welcome to CampusCart!</h2>

                <p>Thank you for registering with CampusCart.</p>

                <p>Use the following OTP to verify your college email address:</p>

                <h1 style="letter-spacing: 8px; color: #333; text-align: center;">
                    ${otp}
                </h1>

                <p>This OTP is valid for <strong>5 minutes</strong>.</p>

                <p>If you did not request this verification, please ignore this email.</p>

                <hr>

                <p style="color: #777; font-size: 12px;">
                    CampusCart - Your College Marketplace
                </p>

            </div>
        `
    };

    // Send email
    await transporter.sendMail(mailOptions);
};

module.exports = sendVerificationEmail;
