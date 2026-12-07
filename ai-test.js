
require("dotenv").config();

const OpenAI = require("openai");

const client = new OpenAI({
    apiKey: process.env.AI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    timeout: 30000
});

async function ask(question) {
    try {
        const response = await client.chat.completions.create({
            model: "gemini-2.5-flash",
            messages: [
                {
                    role: "user",
                    content: question
                }
            ]
        });

        console.log(response.choices[0].message.content);

    } catch (error) {
        console.error("Error occurred:", error.message);
    }
}

ask("What is a backend server? Answer in two sentences.");
