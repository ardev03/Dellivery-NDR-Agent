require("dotenv").config();

const {
  analyzeCustomerMessage,
} = require("./ndrAgent");

async function runTests() {
  const testCases = [
    {
      message: "Please deliver my order tomorrow",
      reason: "FUTURE_DELIVERY_REQUESTED",
    },
    {
      message: "Mujhe online payment karna hai",
      reason: "COD_NOT_READY",
    },
    {
      message: "I never ordered this product",
      reason: "CUSTOMER_REFUSED",
    },
    {
      message: "STOP",
      reason: "CUSTOMER_NOT_REACHABLE",
    },
    {
      message: "Vanakkam, enakku delivery venum",
      reason: "FUTURE_DELIVERY_REQUESTED",
    },
    {
  message: "UNSUBSCRIBE",
  reason: "CUSTOMER_NOT_REACHABLE",
},
{
  message: "CANCEL",
  reason: "CUSTOMER_NOT_REACHABLE",
},
{
  message: "stop",
  reason: "CUSTOMER_NOT_REACHABLE",
},
  ];

  for (const test of testCases) {
    const result = await analyzeCustomerMessage(
      test.message,
      test.reason
    );

    console.log({
      message: test.message,
      result,
    });
  }
}

runTests();