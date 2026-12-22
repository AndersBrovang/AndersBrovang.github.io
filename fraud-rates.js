// Written by tests/measure-fraud.js. Do not edit by hand.
const FRAUD_RATES = {
  "0.30": {
    "recall": 0.805,
    "falseRate": 0.0657
  },
  "0.35": {
    "recall": 0.803,
    "falseRate": 0.0645
  },
  "0.40": {
    "recall": 0.801,
    "falseRate": 0.0635
  },
  "0.45": {
    "recall": 0.784,
    "falseRate": 0.053
  },
  "0.50": {
    "recall": 0.782,
    "falseRate": 0.052
  },
  "0.55": {
    "recall": 0.75,
    "falseRate": 0.0491
  },
  "0.60": {
    "recall": 0.716,
    "falseRate": 0.046
  },
  "0.65": {
    "recall": 0.66,
    "falseRate": 0.0379
  },
  "0.70": {
    "recall": 0.629,
    "falseRate": 0.0358
  },
  "0.75": {
    "recall": 0.597,
    "falseRate": 0.034
  },
  "0.80": {
    "recall": 0.549,
    "falseRate": 0.0324
  },
  "0.85": {
    "recall": 0.42,
    "falseRate": 0.0285
  },
  "0.90": {
    "recall": 0.264,
    "falseRate": 0.0269
  }
};
const FRAUD_RULE_RATES = {
  "circular": {
    "recall": 1,
    "falsePerMonth": 0.1
  },
  "fanin": {
    "recall": 0.75,
    "falsePerMonth": 1.9
  },
  "passthrough": {
    "recall": 0.61,
    "falsePerMonth": 1
  },
  "structuring": {
    "recall": 0.89,
    "falsePerMonth": 0.5
  }
};
if (typeof module !== "undefined" && module.exports) module.exports = { FRAUD_RATES, FRAUD_RULE_RATES };
