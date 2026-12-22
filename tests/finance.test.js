const test = require("node:test");
const assert = require("node:assert/strict");
const fixture = require("./fixtures/finance.json");
const { dcfValue, loanSchedule, mortgage } = require("../finance-models.js");

const near = (a, b, note) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${note}: ${a} is not ${b}`);
const BASE = { need: 2000000, rate: 4, price: 100, contribution: 0, freeYears: 0, years: 30 };

test("DCF values match the Python model", () => {
  assert.ok(fixture.dcf.length > 300);
  fixture.dcf.forEach(([cashFlow, growth, discount, years, terminal, value, later]) => {
    const mine = dcfValue({ cashFlow, growth, discount, years, terminal });
    near(mine.value, value, "value"); near(mine.later, later, "terminal value");
  });
});

test("loan schedules match the Python model", () => {
  fixture.loans.forEach(([amount, rate, years, payment, interest, halfway]) => {
    const rows = loanSchedule(amount, rate, years);
    near(rows[0].payment, payment, "payment");
    near(rows.reduce((s, r) => s + r.interest, 0), interest, "interest");
    near(rows[Math.floor(rows.length / 2)].balance, halfway, "balance");
    assert.ok(Math.abs(rows[rows.length - 1].balance) < 0.01);
  });
});

test("there is no terminal value when growth reaches the discount rate", () => {
  assert.equal(dcfValue({ cashFlow: 1, growth: 5, discount: 5, years: 5, terminal: true }).later, 0);
});

test("a mortgage is paid back, and what is paid equals debt, interest and contribution", () => {
  for (const freeYears of [0, 5, 10]) for (const price of [92, 100]) {
    const m = mortgage({ ...BASE, price, contribution: 0.6, freeYears });
    const sum = (key) => m.byYear.reduce((s, r) => s + r[key], 0);
    near(sum("repaid"), BASE.need / (price / 100), "repaid");
    near(sum("repaid") + sum("interest") + sum("fee"), m.paid, "paid");
    assert.ok(m.byYear[29].balance < 0.01);
    assert.equal(m.byYear.length, 30);
  }
});

test("a mortgage without extras is an ordinary annuity loan", () => {
  const r = 0.01, n = 120; // 4% a year, paid quarterly for 30 years
  const m = mortgage(BASE);
  m.quarterly.forEach((q) => near(q, (BASE.need * r) / (1 - Math.pow(1 + r, -n)), "payment"));
});

test("without repayments only interest is paid, and the payment jumps afterwards", () => {
  const m = mortgage({ ...BASE, freeYears: 10 });
  near(m.quarterly[0], 20000, "first payment");
  assert.equal(m.byYear[9].balance, BASE.need);
  assert.ok(m.quarterly[40] > m.quarterly[39] * 1.5);
  assert.ok(m.cost > mortgage(BASE).cost);
});

test("a zero interest loan does not divide by zero", () => {
  near(mortgage({ ...BASE, rate: 0 }).cost, 0, "cost");
});
