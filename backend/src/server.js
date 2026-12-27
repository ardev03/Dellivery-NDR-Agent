
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const PORT = process.env.PORT || 5000;

const app = express();

const {
  processCustomerMessage,
} = require("./agent/agentOrchestrator");
const {
  fetchAllNdrs,
  getShipment,
  scheduleReattempt,
  checkPincode,
  updateAddress,
  switchToPrepaid,
  markAsRTO,
  optOutShipment,
} = require("./services/tms.service");

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Dellivery NDR Agent Backend is Running!");
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is healthy",
  });
});

// Fetch all NDR shipments
app.get("/api/ndr", async (req, res) => {
  try {
    const status = req.query.status || "open";

    if (!["open", "closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be open or closed",
      });
    }

    const ndrs = await fetchAllNdrs(status);

    res.json({
      success: true,
      total: ndrs.length,
      data: ndrs,
    });

  } catch (error) {
    console.error(
      "TMS Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch NDR shipments",
    });
  }
});

// Get single shipment details
app.get("/api/shipments/:awb", async (req, res) => {
  try {
    const { awb } = req.params;

    const shipment = await getShipment(awb);

    res.json({
      success: true,
      data: shipment,
    });

  } catch (error) {
    console.error(
      "Shipment Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch shipment",
    });
  }
});
// Start evaluation conversation
app.post("/api/eval/conversations", async (req, res) => {
  try {
    const { awb, tms_api_key } = req.body;

    if (!awb || !tms_api_key) {
      return res.status(400).json({
        error: "AWB and TMS API key are required",
      });
    }

    const shipment = await getShipment(awb, tms_api_key);

    const conversationId = startConversation({
      awb,
      reasonCode: shipment.reason_code || "CUSTOMER_NOT_REACHABLE",
    });

    res.json({
      conversation_id: conversationId,
      messages: [
        {
          text: "Hello! We noticed a delivery attempt was unsuccessful. How can we help you receive your order?",
        },
      ],
    });
  } catch (error) {
    console.error("Evaluation start error:", error.response?.status || error.message);

    res.status(error.response?.status || 500).json({
      error: "Unable to start evaluation conversation",
    });
  }
});
// Schedule delivery reattempt
app.post("/api/shipments/:awb/reattempt", async (req, res) => {
  try {
    const { awb } = req.params;
    const { date, slot, note } = req.body;

   const allowedSlots = ["morning", "afternoon", "evening"];

if (!date || !allowedSlots.includes(slot)) {
  return res.status(400).json({
    success: false,
    message: "Valid date and slot are required",
  });
}

// Validate date
const selectedDate = new Date(`${date}T00:00:00+05:30`);
const today = new Date();

const todayIST = new Date(
  today.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
);

todayIST.setHours(0, 0, 0, 0);

const maxDate = new Date(todayIST);
maxDate.setDate(maxDate.getDate() + 3);

if (
  Number.isNaN(selectedDate.getTime()) ||
  selectedDate < todayIST ||
  selectedDate > maxDate
) {
  return res.status(400).json({
    success: false,
    message: "Date must be between today and the next 3 days",
  });
}

if (selectedDate.getUTCDay() === 0) {
  return res.status(400).json({
    success: false,
    message: "Sunday reattempt is not allowed",
  });
}

    const result = await scheduleReattempt(awb, date, slot, note);

    res.json({
      success: true,
      message: "Reattempt scheduled successfully",
      data: result,
    });

  } catch (error) {
    console.error(
      "Reattempt Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to schedule reattempt",
    });
  }
});// Update shipment address
app.post("/api/shipments/:awb/address", async (req, res) => {
  try {
    const { awb } = req.params;
    const { line1, landmark, city, pincode } = req.body;

    // Required field validation
    if (!line1 || !landmark || !city || !pincode) {
      return res.status(400).json({
        success: false,
        message: "All address fields are required",
      });
    }

    // Check pincode serviceability first
    const serviceability = await checkPincode(pincode);

    if (!serviceability.serviceable) {
      return res.status(400).json({
        success: false,
        message: "Delivery is not available at this pincode",
      });
    }

    // Update address only if pincode is serviceable
    const result = await updateAddress(awb, {
      line1,
      landmark,
      city,
      pincode,
    });

    res.json({
      success: true,
      message: "Address updated successfully",
      data: result,
    });

  } catch (error) {
    console.error(
      "Address Update Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to update address",
    });
  }
});

// Switch COD to prepaid
app.post("/api/shipments/:awb/prepaid", async (req, res) => {
  try {
    const { awb } = req.params;

    const result = await switchToPrepaid(awb);

    res.json({
      success: true,
      message: "Payment mode switched to prepaid",
      data: result,
    });

  } catch (error) {
    console.error(
      "Prepaid Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to switch payment mode",
    });
  }
});

// Mark shipment as RTO
app.post("/api/shipments/:awb/rto", async (req, res) => {
  try {
    const { awb } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "RTO reason is required",
      });
    }

    const result = await markAsRTO(awb, reason);

    res.json({
      success: true,
      message: "Shipment marked as RTO",
      data: result,
    });

  } catch (error) {
    console.error(
      "RTO Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to mark shipment as RTO",
    });
  }
});

// Customer opt-out
app.post("/api/shipments/:awb/opt-out", async (req, res) => {
  try {
    const { awb } = req.params;

    const result = await optOutShipment(awb);

    res.json({
      success: true,
      message: "Customer opted out successfully",
      data: result,
    });

  } catch (error) {
    console.error(
      "Opt-out Error:",
      error.response?.status || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to process opt-out",
    });
  }
});

app.post("/api/agent/message", async (req, res) => {
  try {
   const { awb, message, reasonCode, conversationId } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Customer message is required",
      });
    }

    const result = await processCustomerMessage({
  awb,
conversationId,
  message,
  reasonCode: reasonCode || "CUSTOMER_NOT_REACHABLE",
});

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Agent API Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to process customer message",
    });
  }
});
// Send customer message during evaluation
app.post("/api/eval/conversations/:id/messages", async (req, res) => {
  try {
    const { text } = req.body;
    const conversationId = req.params.id;

    if (!text || typeof text !== "string") {
      return res.status(400).json({
        error: "Customer message text is required",
      });
    }

    const result = await processCustomerMessage({
      conversationId,
      message: text,
    });

    return res.json({
      messages: [
        {
          text: result.reply,
        },
      ],
    });
  } catch (error) {
    console.error("Evaluation message error:", error.message);

    return res.status(500).json({
      error: "Unable to process customer message",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
