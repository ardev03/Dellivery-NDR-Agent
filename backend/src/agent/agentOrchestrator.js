const {
  analyzeCustomerMessage,
} = require("./ndrAgent");
const {
  scheduleReattempt,
  updateAddress,
  checkPincode,
} = require("../services/tms.service");
// Temporary in-memory conversation storage
const conversations = new Map();



function createConversationId() {
  return `conv_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function isValidConversationId(id) {
  return typeof id === "string" && id.trim().length > 0;
}
function parseDeliveryDate(message) {
  const text = message.trim().toLowerCase();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (text === "today" || text === "aaj") {
    return today;
  }

  if (text === "tomorrow" || text === "kal") {
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  }

  return null;
}
async function processCustomerMessage({
  awb,
  message,
  reasonCode,
  conversationId,
}) {
  if (!message || typeof message !== "string") {
    return {
      intent: "human_handoff",
      action: "pending",
      reply: "Our support team will assist you.",
    };
  }

  let id = conversationId;

  if (!isValidConversationId(id)) {
    id = createConversationId();

    conversations.set(id, {
      awb,
      reasonCode: reasonCode || "CUSTOMER_NOT_REACHABLE",
      status: "active",
      step: "initial",
      details: {},
    });
  }

  const conversation = conversations.get(id);

  if (!conversation || conversation.status !== "active") {
    return {
      conversationId: id,
      intent: "human_handoff",
      action: "pending",
      reply: "Please contact our support team for assistance.",
    };
  }

  // STOP requests are handled locally.
  if (/^\s*(STOP|UNSUBSCRIBE)\s*$/i.test(message)) {
    conversation.status = "closed";

    return {
      conversationId: id,
      intent: "opt_out",
      action: "pending",
      reply: "We received your request to stop delivery notifications.",
    };
  }
// Handle corrected address when pincode verification is unavailable
if (conversation.step === "awaiting_address") {
  conversation.step = "human_handoff";

  return {
    conversationId: id,
    intent: "address_update",
    action: "pending",
    reply:
      "Thank you for sharing your corrected address. Our support team needs to verify the pincode and address before updating your shipment. They will assist you shortly.",
  };
}



// Collect preferred delivery date
if (conversation.step === "awaiting_reattempt_date") {
  const selectedDate = parseDeliveryDate(message);

  if (!selectedDate) {
    return {
      conversationId: id,
      intent: "reattempt",
      action: "pending",
      reply: "Please select today or tomorrow for delivery.",
    };
  }

  if (selectedDate.getDay() === 0) {
    return {
      conversationId: id,
      intent: "reattempt",
      action: "pending",
      reply: "Sunday delivery is unavailable. Please choose another date.",
    };
  }

  const year = selectedDate.getFullYear();
  const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
  const day = String(selectedDate.getDate()).padStart(2, "0");

  conversation.details.date = `${year}-${month}-${day}`;
  conversation.step = "awaiting_reattempt_slot";

  return {
    conversationId: id,
    intent: "reattempt",
    action: "pending",
    reply: "Which delivery slot do you prefer: morning, afternoon or evening?",
  };
}

// Collect preferred delivery slot
if (conversation.step === "awaiting_reattempt_slot") {
  const slot = message.trim().toLowerCase();

  const allowedSlots = [
    "morning",
    "afternoon",
    "evening",
  ];

  if (!allowedSlots.includes(slot)) {
    return {
      conversationId: id,
      intent: "reattempt",
      action: "pending",
      reply: "Please choose morning, afternoon or evening.",
    };
  }

  conversation.details.slot = slot;
  conversation.step = "awaiting_reattempt_confirmation";

  return {
    conversationId: id,


    intent: "reattempt",
    action: "pending",
    reply: `Please confirm delivery on ${conversation.details.date} in the ${slot} slot. Reply YES to confirm.`,
  };
}

// Confirm reattempt request
if (conversation.step === "awaiting_reattempt_confirmation") {
  const answer = message.trim().toLowerCase();

  if (answer === "yes" || answer === "confirm" || answer === "haan") {
    if (

  !conversation.awb ||
  !conversation.details.date ||
  !conversation.details.slot
) {
  return {
    conversationId: id,
    intent: "human_handoff",
    action: "pending",
    reply: "We need to verify your shipment details. Our support team will assist you.",
  };
}
if (process.env.DRY_RUN === "true") {
  conversation.step = "completed";
  conversation.status = "closed";

  return {
    conversationId: id,
    intent: "reattempt",
    action: "dry_run",
    reply: "DRY RUN: Your delivery reattempt was simulated successfully. No request was sent to TMS.",
  };
}
    conversation.step = "completed";
    conversation.status = "closed";

    return {
      conversationId: id,
      intent: "reattempt",
      action: "pending",
      reply: `Your delivery reattempt request for ${conversation.details.date}, ${conversation.details.slot} has been confirmed. Our support team will process it.`,
    };
  }

  if (answer === "no" || answer === "cancel" || answer === "nahi") {
    conversation.status = "closed";

    return {
      conversationId: id,
      intent: "reattempt",
      action: "cancelled",
      reply: "No problem. Your delivery reattempt request has been cancelled.",
    };
  }

  return {
    conversationId: id,
    intent: "reattempt",
    action: "pending",
    reply: "Please reply YES to confirm or NO to cancel.",
  };
}
  // Initial intent classification.
  if (conversation.step === "initial") {
    const result = await analyzeCustomerMessage(
      message,
      conversation.reasonCode
    );

    conversation.intent = result.intent;

    if (result.intent === "reattempt") {
      conversation.step = "awaiting_reattempt_date";
      return {
        conversationId: id,
        intent: "reattempt",
        action: "pending",
        reply: "Which date would you prefer for delivery?",
      };
    }

    return {
      conversationId: id,
      intent: result.intent,
      action: "pending",
      reply: result.reply,
    };
  }

  return {
    conversationId: id,
    intent: conversation.intent,
    action: "pending",
    reply: "Please provide the requested information.",
  };

  }

  function startConversation({ awb, reasonCode }) {
  if (!awb || typeof awb !== "string") {
    throw new Error("Valid AWB is required");
  }

  const id = createConversationId();

  conversations.set(id, {
    awb,
    reasonCode: reasonCode || "CUSTOMER_NOT_REACHABLE",
    status: "active",
    step: "initial",
    details: {},
  });

  return id;
}


module.exports = {
  processCustomerMessage,
  startConversation,
};
