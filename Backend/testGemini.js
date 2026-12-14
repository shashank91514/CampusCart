
require("dotenv").config();

const {
    generateAIResponse
} = require("./services/geminiService");


// Test Gemini API connection
const testGemini = async () => {

    try {

        console.log("Connecting to Gemini...");

        // Send a test prompt
        const response = await generateAIResponse(
            "Explain what a student marketplace is in two simple sentences."
        );

        // Display AI response
        console.log("\nGemini Response:");
        console.log(response);

        console.log("\nGemini API connected successfully!");

    } catch (error) {

        console.error("\nGemini API connection failed:");
        console.error(error.message);

    }
};


// Run test
testGemini();
