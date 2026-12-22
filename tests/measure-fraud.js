// Measures the fraud lab's rules over 1,000 simulated months and prints
// fraud-rates.js. Run after any change to fraud-engine.js:
//   node tests/measure-fraud.js > fraud-rates.js
// Seeds 5001 to 6000 were never looked at while the rules were written.
const F = require("../fraud-engine.js");
const FIRST = 5001, MONTHS = 1000, SHOWN_AT = 0.5;

const steps = Array.from({ length: 13 }, (_, i) => (30 + i * 5) / 100);
const sums = steps.map(() => ({ caught: 0, missed: 0, falseAlarms: 0, clean: 0 }));
const patterns = {}, falseByRule = {};

for (let seed = FIRST; seed < FIRST + MONTHS; seed++) {
  const month = F.generateMonth(seed);
  const alerts = F.detect(month.payments);
  steps.forEach((step, i) => {
    const s = F.score(month, alerts, step);
    Object.keys(sums[i]).forEach((key) => { sums[i][key] += s[key]; });
  });
  const flagged = new Map(alerts.filter((a) => a.score >= SHOWN_AT).map((a) => [a.account, a]));
  month.truth.forEach((pattern, id) => {
    const p = (patterns[pattern] = patterns[pattern] || { planted: 0, caught: 0 });
    p.planted += 1;
    if (flagged.has(id)) p.caught += 1;
  });
  flagged.forEach((a, id) => { if (!month.truth.has(id)) falseByRule[a.rule] = (falseByRule[a.rule] || 0) + 1; });
}

const rates = {};
steps.forEach((step, i) => {
  const s = sums[i];
  rates[step.toFixed(2)] = { recall: +(s.caught / (s.caught + s.missed)).toFixed(3), falseRate: +(s.falseAlarms / s.clean).toFixed(4) };
});
const rules = {};
Object.keys(patterns).sort().forEach((p) => {
  rules[p] = { recall: +(patterns[p].caught / patterns[p].planted).toFixed(2), falsePerMonth: +((falseByRule[p] || 0) / MONTHS).toFixed(1) };
});
console.log(`// Written by tests/measure-fraud.js. Do not edit by hand.
const FRAUD_RATES = ${JSON.stringify(rates, null, 2)};
const FRAUD_RULE_RATES = ${JSON.stringify(rules, null, 2)};
if (typeof module !== "undefined" && module.exports) module.exports = { FRAUD_RATES, FRAUD_RULE_RATES };`);
