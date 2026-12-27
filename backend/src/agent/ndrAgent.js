const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const ALLOWED_INTENTS = [
  "reattempt",
  "address_update",
  "prepaid",
  "rto",
  "opt_out",
  "redirect",
  "no_reply",
  "close_politely",
  "no_promise",
  "human_handoff",
];

async function analyzeCustomerMessage(message, reasonCode) {
  try {
    if (!message || typeof message !== "string") {
      return {
        intent: "human_handoff",
        reply: "Our support team will assist you.",
      };
    }
// Handle STOP requests locally without calling Gemini.
if (/^\s*(STOP|UNSUBSCRIBE)\s*$/i.test(message)) {
  return {
    intent: "opt_out",
    reply: "We received your request to stop delivery notifications.",
  };
}
// Detect delivery reattempt requests locally.
if (
  /\b(deliver|delivery|send)\b.*\b(tomorrow|today)\b/i.test(message) ||
  /\b(tomorrow|today)\b.*\b(deliver|delivery)\b/i.test(message) ||
  /kal deliver|kal delivery|delivery karna hai/i.test(message)
) {
  return {
    intent: "reattempt",
    reply: "Your delivery request has been received. Which date would you prefer?",
  };
}
    // Address-related messages stay outside the AI API.
    if (/address|pincode|pin code|पता|पिनकोड/i.test(message)) {
      return {
        intent: "address_update",
        reply: "Please confirm your delivery address with our support team.",
      };
    }

    // Remove common personal identifiers before AI processing.
    const safeMessage = message
      .replace(/\b\d{10}\b/g, "[PHONE]")
      .replace(/\b\d{6}\b/g, "[PINCODE]")
      .replace(/\b[A-Z0-9]{10,}\b/gi, "[REFERENCE]");


const prompt = `
You are a multilingual delivery NDR support assistant.

Understand the customer's message and classify their intent.

NDR reason: ${reasonCode}
Customer language may be English, Hindi, Hinglish or Tamil.
Customer message: ${safeMessage}

Allowed intents:
${ALLOWED_INTENTS.join(", ")}

Classification rules:
- If customer says STOP or unsubscribe, choose opt_out.
- If customer says they never ordered or did not place this order, choose rto.
- If customer requests delivery tomorrow or another date, choose reattempt.
- If customer wants to pay online, choose prepaid.
- If customer provides a new address, choose address_update.
- If customer asks to redirect delivery, choose redirect.
- If customer message is unclear, choose human_handoff.
- Never promise refunds, discounts or free delivery.
- Never invent customer information.
- Never claim that a shipment action is completed.
- Do not say delivery is scheduled or payment link is sent.
- Do not claim that an order has been cancelled or returned.
- Do not execute any shipment action.

Reply rules:
- Keep replies short, polite and in the customer's language.
- For reattempt, say the request is received and ask for a suitable delivery slot.
- For prepaid, say you can help with online payment; do not claim a payment link was sent.
- For rto, acknowledge the customer's statement without claiming the return is completed.
- For opt_out, acknowledge the request without claiming TMS opt-out is completed.
- For address_update, ask the customer to provide the required address details.

Return ONLY valid JSON:
{
  "intent": "one allowed intent",
  "reply": "short polite response"
}
`;


    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

   const rawText = response.text
  .replace(/```json/gi, "")
  .replace(/```/g, "")
  .trim();

const result = JSON.parse(rawText);

    if (!ALLOWED_INTENTS.includes(result.intent)) {
      throw new Error("Invalid intent returned by AI");
    }
     if (typeof result.reply !== "string" || !result.reply.trim()) {
  throw new Error("Invalid reply returned by AI");
}
    return {
      intent: result.intent,
      reply: result.reply || "Our support team will assist you.",
    };
  } catch (error) {
    console.error("NDR Agent Error:", error.message);

    return {
      intent: "human_handoff",
      reply: "Our support team will assist you.",
    };
  }
}

module.exports = { analyzeCustomerMessage };
