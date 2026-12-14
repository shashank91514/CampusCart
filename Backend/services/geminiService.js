
let aiClientPromise;

// Initialize Gemini client
const getGeminiClient = async () => {

    // Check whether API key exists
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing.");
    }

    // Import Gemini SDK dynamically
    if (!aiClientPromise) {

        aiClientPromise = import("@google/genai").then(
            ({ GoogleGenAI }) => {

                // Create Gemini client
                return new GoogleGenAI({
                    apiKey: process.env.GEMINI_API_KEY
                });
            }
        ).catch((error) => {

            // Reset promise if SDK initialization fails
            aiClientPromise = null;

            throw error;
        });
    }

    return aiClientPromise;
};


// Generate AI text response
const generateAIResponse = async (prompt) => {

    // Validate prompt
    if (!prompt || typeof prompt !== "string") {
        throw new Error("A valid prompt is required.");
    }

    try {

        // Get Gemini client
        const ai = await getGeminiClient();

        // Generate response using Gemini
        const response = await ai.interactions.create({
            model: "gemini-3.8-flash",
            input: prompt
        });

        // Check generated response
        if (!response.output_text) {
            throw new Error("Gemini returned an empty response.");
        }

        // Return generated text
        return response.output_text;

    } catch (error) {

        // Log original error for debugging
        console.error("Gemini API Error:", error.message);

        // Handle API key errors
        if (
            error.message.includes("API key") ||
            error.message.includes("401") ||
            error.message.includes("403")
        ) {
            throw new Error("Gemini authentication failed. Please check API configuration.");
        }

        // Handle rate limit errors
        if (
            error.message.includes("429") ||
            error.message.toLowerCase().includes("quota")
        ) {
            throw new Error("AI request limit reached. Please try again later.");
        }

        // Handle model errors
        if (error.message.includes("404")) {
            throw new Error("Gemini model is unavailable. Please check the model configuration.");
        }

        // Handle other errors
        throw new Error("Unable to generate AI response. Please try again later.");
    }
};


// Export Gemini service
module.exports = {
    generateAIResponse
};
