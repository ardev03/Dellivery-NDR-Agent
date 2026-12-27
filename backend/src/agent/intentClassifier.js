const INTENT_PATTERNS = {
  opt_out: [
    /\bstop\b/i,
    /\bunsubscribe\b/i,
    /message mat karo/i,
    /msg mat bhejo/i,
    /don't contact/i,
    /message band karo/i,
    /dobara message mat karna/i,
  ],

  rto: [
    /never ordered/i,
    /did not order/i,
    /cancel my order/i,
    /order nahi kiya/i,
    /maine order nahi kiya/i,
    /maine ye order nahi kiya/i,
  ],

  prepaid: [
    /pay online/i,
    /prepaid/i,
    /online payment/i,
    /online pay kar/i,
    /online payment karunga/i,
    /online paise de dunga/i,
  ],

  reattempt: [
    /deliver tomorrow/i,
    /deliver later/i,
    /reschedule/i,
    /kal deliver/i,
    /baad mein deliver/i,
    /kal delivery karna/i,
    /phir se deliver/i,
  ],

  address_update: [
    /wrong address/i,
    /address change/i,
    /address correct/i,
    /pincode/i,
    /address update/i,
    /address.*wrong/i,
    /mera address galat/i,
    /address galat hai/i,
    /pata galat hai/i,
  ],
};

function classifyIntent(message) {
  if (typeof message !== "string" || !message.trim()) {
    return "human_handoff";
  }

  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    if (patterns.some((pattern) => pattern.test(message))) {
      return intent;
    }
  }

  return "human_handoff";
}

module.exports = { classifyIntent };