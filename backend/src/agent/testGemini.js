require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

async function testGemini() {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is missing");
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
     model: "gemini-3.5-flash-lite",
      contents: "Reply in one short sentence: What is an NDR in delivery?",
    });

    console.log("Gemini Response:");
    console.log(response.text);
  } catch (error) {
    console.error("Gemini Error:", error.message);
  }
}

testGemini();