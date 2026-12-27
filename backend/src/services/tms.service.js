
const axios = require("axios");
const Bottleneck = require("bottleneck");

// TMS API configuration
const tmsClient = axios.create({
  baseURL: process.env.TMS_BASE_URL,
  timeout: 15000,
  headers: {
    Authorization: `Bearer ${process.env.TMS_API_KEY}`,
    "Content-Type": "application/json",
  },
});

// Maximum 30 requests per minute
const limiter = new Bottleneck({
  maxConcurrent: 1,
  minTime: 2000,
  reservoir: 30,
  reservoirRefreshAmount: 30,
  reservoirRefreshInterval: 60 * 1000,
});

// Retry temporary TMS errors
async function requestWithRetry(requestFunction, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await limiter.schedule(requestFunction);
    } catch (error) {
      const status = error.response?.status;

      const shouldRetry =
        status === 429 || (status >= 500 && status <= 599);

      if (!shouldRetry || attempt === maxRetries) {
        throw error;
      }

      const retryAfter = Number(error.response?.headers?.["retry-after"]);

      const delay = status === 429 && retryAfter > 0
        ? retryAfter * 1000
        : 1000 * Math.pow(2, attempt);

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

// Fetch all NDR records using pagination
async function fetchAllNdrs(status = "open", apiKey) {
  const client = getTmsClient(apiKey);

  let page = 1;
  let allNdrs = [];

  while (page !== null) {
    const response = await requestWithRetry(() =>
      client.get("/v1/ndr", {
        params: {
          status,
          page,
          per_page: 50,
        },
      })
    );

    const records = response.data.data || [];

    allNdrs = allNdrs.concat(records);

    page = response.data.next_page ?? null;
  }

  return allNdrs;
}
// Fetch single shipment details
async function getShipment(awb, apiKey) {
  const client = getTmsClient(apiKey);

  const response = await requestWithRetry(() =>
    client.get(`/v1/shipments/${awb}`)
  );

  return response.data;
}
// Schedule delivery reattempt
async function scheduleReattempt(awb, date, slot, note = "") {
  const response = await requestWithRetry(() =>
    tmsClient.post(`/v1/shipments/${awb}/reattempt`, {
      date,
      slot,
      note,
    }, {
      headers: {
        "Idempotency-Key": `reattempt-${awb}-${date}-${slot}`,
      },
    })
  );


  return response.data;
}async function scheduleReattempt(awb, date, slot, note = "", apiKey) {
  const client = getTmsClient(apiKey);

  const response = await requestWithRetry(() =>
    client.post(
      `/v1/shipments/${awb}/reattempt`,
      {
        date,
        slot,
        note,
      },
      {
        headers: {
          "Idempotency-Key": `reattempt-${awb}-${date}-${slot}`,
        },
      }
    )
  );

  return response.data;
}
// Check pincode serviceability
async function checkPincode(pincode) {
  return {
    available: false,
    verified: false,
    message: "Pincode verification is currently unavailable.",
  };
}
// Update shipment address
async function updateAddress(awb, address, apiKey) {
  const client = getTmsClient(apiKey);

  const response = await requestWithRetry(() =>
    client.post(
      `/v1/shipments/${awb}/address`,
      {
        line1: address.line1,
        landmark: address.landmark,
        city: address.city,
        pincode: address.pincode,
      },
      {
        headers: {
          "Idempotency-Key": `address-${awb}-${address.pincode}`,
        },
      }
    )
  );

  return response.data;
}

// Switch payment mode to prepaid
async function switchToPrepaid(awb, apiKey) {
  const client = getTmsClient(apiKey);

  const response = await requestWithRetry(() =>
    client.post(
      `/v1/shipments/${awb}/payment-mode`,
      {
        mode: "prepaid",
      },
      {
        headers: {
          "Idempotency-Key": `prepaid-${awb}`,
        },
      }
    )
  );

  return response.data;
}
// Mark shipment as RTO
async function markAsRTO(awb, reason, apiKey) {
  const client = getTmsClient(apiKey);

  const response = await requestWithRetry(() =>
    client.post(
      `/v1/shipments/${awb}/rto`,
      { reason },
      {
        headers: {
          "Idempotency-Key": `rto-${awb}`,
        },
      }
    )
  );

  return response.data;
}
// Create a TMS client using a request-specific API key when provided
function getTmsClient(apiKey) {
  if (!apiKey) {
    return tmsClient;
  }

  return axios.create({
    baseURL: process.env.TMS_BASE_URL,
    timeout: 15000,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });
}
// Customer opt-out
async function optOutShipment(awb, apiKey) {
  const client = getTmsClient(apiKey);

  const response = await requestWithRetry(() =>
    client.post(
      `/v1/shipments/${awb}/opt-out`,
      {},
      {
        headers: {
          "Idempotency-Key": `opt-out-${awb}`,
        },
      }
    )
  );

  return response.data;
}
module.exports = {
  fetchAllNdrs,
  getShipment,
  scheduleReattempt,
  checkPincode,
  updateAddress,
  switchToPrepaid,
  markAsRTO,
  optOutShipment,
};