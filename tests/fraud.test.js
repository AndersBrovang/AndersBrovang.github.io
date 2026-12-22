// Run all tests with: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const F = require("../fraud-engine.js");

const NOTHING = { structuring: 0, fanin: 0, passthrough: 0, circular: 0, lookalikes: false };
const months = (plan, n = 200) => Array.from({ length: n }, (_, i) => F.generateMonth(9001 + i, plan));

test("the same seed gives the same month", () => {
  assert.deepEqual(F.generateMonth(42).payments, F.generateMonth(42).payments);
  assert.notDeepEqual(F.generateMonth(42).payments, F.generateMonth(43).payments);
});

test("the rules get payments only, and payments carry no hint of the answer", () => {
  const month = F.generateMonth(7);
  month.payments.forEach((p) => assert.deepEqual(Object.keys(p).sort(), ["amount", "from", "hour", "id", "to"]));
  assert.equal(F.detect.length, 1);
  // Same result when the answer key no longer exists.
  const copy = month.payments.map((p) => ({ ...p }));
  const before = JSON.stringify(F.detect(month.payments));
  month.truth.clear();
  assert.equal(JSON.stringify(F.detect(copy)), before);
});

for (const [pattern, floor] of [["structuring", 0.75], ["fanin", 0.55], ["passthrough", 0.45], ["circular", 0.95]]) {
  test(`${pattern} alone is found by its own rule`, () => {
    let planted = 0, caught = 0;
    months({ ...NOTHING, [pattern]: 1 }).forEach((month) => {
      const own = new Set(F.detect(month.payments).filter((a) => a.flags.some((f) => f.rule === pattern && f.score >= 0.5)).map((a) => a.account));
      month.truth.forEach((_, id) => { planted += 1; if (own.has(id)) caught += 1; });
    });
    assert.ok(caught / planted > floor, `caught ${caught} of ${planted}`);
  });
}

test("a month with no laundering and no lookalikes is almost quiet", () => {
  const flagged = months(NOTHING).reduce((sum, m) => sum + F.detect(m.payments).filter((a) => a.score >= 0.5).length, 0);
  assert.ok(flagged / 200 < 1.5, `${flagged / 200} false alarms a month`);
});

test("innocent lookalikes do cause false alarms, and none count as caught", () => {
  let falseAlarms = 0;
  months({ ...NOTHING, lookalikes: true }).forEach((month) => {
    const s = F.score(month, F.detect(month.payments), 0.5);
    assert.equal(s.caught, 0);
    falseAlarms += s.falseAlarms;
  });
  assert.ok(falseAlarms / 200 > 1);
});

test("every flag points at payments that involve the flagged account", () => {
  months({}, 50).forEach((month) => F.detect(month.payments).forEach((a) => a.flags.forEach((f) => {
    assert.ok(f.payments.length > 0);
    assert.ok(f.payments.some((p) => p.from === a.account || p.to === a.account));
  })));
});

test("a stricter threshold never flags more", () => {
  const month = F.generateMonth(5), alerts = F.detect(month.payments);
  let last = Infinity;
  for (let cut = 0.3; cut <= 0.9; cut += 0.05) {
    const { flagged } = F.score(month, alerts, cut);
    assert.ok(flagged <= last);
    last = flagged;
  }
});

test("Bayes' rule matches the count-the-people version", () => {
  // 10,000 accounts, 50 launder. 78% of those are flagged, and 5% of the rest.
  const right = 50 * 0.78, wrong = 9950 * 0.05;
  assert.ok(Math.abs(F.updateOdds(1 / 200, [0.78 / 0.05]) - right / (right + wrong)) < 1e-12);
});

test("the published rates are the measured ones", () => {
  const measured = execFileSync("node", [path.join(__dirname, "measure-fraud.js")]).toString();
  assert.equal(fs.readFileSync(path.join(__dirname, "../fraud-rates.js"), "utf8"), measured);
});
