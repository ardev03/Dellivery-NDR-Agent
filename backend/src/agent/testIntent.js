const { classifyIntent } = require("./intentClassifier");

const testMessages = [
  "Kal delivery karna",
  "Mera address galat hai",
  "Mujhe online payment karna hai",
  "Maine ye order nahi kiya",
  "Message band karo",
  "Kal phir se deliver karna",
  "Hello, I need help",
];

testMessages.forEach((message) => {
  console.log({
    message,
    intent: classifyIntent(message),
  });
});