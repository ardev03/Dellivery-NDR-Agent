const {
  analyzeCustomerMessage,
} = require("./ndrAgent");

const {
  optOutShipment,
} = require("../services/tms.service");

async function processCustomerMessage({
  awb,
  message,
  reasonCode,
}) {
  // Validate customer message
  if (!message || typeof message !== "string") {
    return {
      intent: "human_handoff",
      action: "pending",
      reply: "Our support team will assist you.",
    };
  }

  // Handle STOP without calling Gemini
  if (/^\s*(STOP|UNSUBSCRIBE)\s*$/i.test(message)) {
    if (!awb) {
      return {
        intent: "opt_out",
        action: "pending",
        message: "Shipment reference is required to process opt-out.",
      };
    }

    try {
      const tmsResult = await optOutShipment(awb);

      return {
        intent: "opt_out",
        action: "completed",
        message: "Customer opted out successfully.",
        data: tmsResult,
      };
    } catch (error) {
      return {
        intent: "opt_out",
        action: "failed",
        message: "Unable to process opt-out. Please contact support.",
      };
    }
  }

  // Analyze other messages using Gemini
  const result = await analyzeCustomerMessage(
    message,
    reasonCode
  );

  // Other actions require further validation
  return {
    intent: result.intent,
    reply: result.reply,
    action: "pending",
    message: "Further validation or customer information is required.",
  };
}

module.exports = {
  processCustomerMessage,
};