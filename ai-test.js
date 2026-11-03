require("dotenv").config();
const openAI = require("openai");

const client = new openAI({
    apiKey: process.env.AI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    timeout: 3000,

    async function ask(question, req, res) {
        try {
            const response = await client.chat.completions.create({
                model: gemini-3.8-flash",
                messages: [
                    { role: "user", 
                        content: "what is a backend server? Answer in two sentences.
                        },
                ]
            });
            console.log(response.choices[0].message.content);
            catch (error) {
            console.error("Error occurred:", error);
            res
            .status(503)
            .json({ message: "The assistant is unavailable right now, please try again shortly." });
        }

        ask();


