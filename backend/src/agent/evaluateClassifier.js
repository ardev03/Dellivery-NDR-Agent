const fs = require("fs");
const { classifyIntent } = require("./intentClassifier");

const rows = fs
  .readFileSync("data/sample_conversations.jsonl", "utf8")
  .split(/\r?\n/)
  .filter(Boolean)
  .map(JSON.parse);

const confusion = {};
const languageStats = {};

for (const row of rows) {
  const expected = row.gold?.action || "unknown";
  const message = (row.customer_turns || []).join(" ");
  const predicted = classifyIntent(message);
  const language = row.language || "unknown";

  confusion[expected] ??= {};
  confusion[expected][predicted] =
    (confusion[expected][predicted] || 0) + 1;

  languageStats[language] ??= {
    total: 0,
    correct: 0,
  };

  languageStats[language].total++;

  if (expected === predicted) {
    languageStats[language].correct++;
  }
}

console.log("CONFUSION REPORT:");
console.log(JSON.stringify(confusion, null, 2));

console.log("\nLANGUAGE ACCURACY:");

for (const [language, stats] of Object.entries(languageStats)) {
  console.log(language, {
    total: stats.total,
    correct: stats.correct,
    accuracy: (
      (stats.correct / stats.total) * 100
    ).toFixed(2) + "%",
  });
}