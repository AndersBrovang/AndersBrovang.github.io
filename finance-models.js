// ---------------------------------------------------------------
// The calculations behind the finance page, without any drawing.
// dcfValue() and loanSchedule() are ported from app.py in the
// financial-modelling-dashboard repository, and tests/finance.test.js
// compares them with the Python original.
// ---------------------------------------------------------------
(function (root) {
  "use strict";

  // Cash flows grow every year and are discounted back to today. The
  // terminal value stands for everything after the last year, and only
  // exists when the discount rate is above the growth rate.
  function dcfValue({ cashFlow, growth, discount, years, terminal }) {
    const g = growth / 100, r = discount / 100;
    let flow = cashFlow, projection = 0;
    for (let year = 1; year <= years; year++) {
      flow *= 1 + g;
      projection += flow / Math.pow(1 + r, year);
    }
    const possible = r > g;
    const later = terminal && possible ? (flow * (1 + g)) / (r - g) / Math.pow(1 + r, years) : 0;
    return { value: projection + later, projection, later, possible };
  }

  const annuity = (amount, rate, periods) => (rate === 0 ? amount / periods : (amount * rate) / (1 - Math.pow(1 + rate, -periods)));

  function loanSchedule(amount, annualRate, years) {
    const rate = annualRate / 100 / 12, periods = Math.trunc(years * 12), payment = annuity(amount, rate, periods);
    const rows = [];
    let balance = amount;
    for (let period = 1; period <= periods; period++) {
      const interest = balance * rate, principal = payment - interest;
      balance -= principal;
      rows.push({ period, payment, interest, principal, balance });
    }
    return rows;
  }

  // A Danish mortgage: paid every quarter, funded by selling bonds, with
  // a yearly contribution to the lender on whatever is still owed.
  function mortgage({ need, rate, price, contribution, freeYears, years }) {
    const debt = need / (price / 100), r = rate / 100 / 4, c = contribution / 100 / 4;
    const quarters = years * 4, free = freeYears * 4, payment = annuity(debt, r, quarters - free);
    const byYear = [], quarterly = [];
    let balance = debt;
    for (let q = 1; q <= quarters; q++) {
      const interest = balance * r, fee = balance * c, repaid = q <= free ? 0 : payment - interest;
      balance -= repaid;
      quarterly.push(interest + fee + repaid);
      const year = Math.ceil(q / 4);
      if (byYear.length < year) byYear.push({ year, interest: 0, fee: 0, repaid: 0, balance: 0 });
      const row = byYear[year - 1];
      row.interest += interest; row.fee += fee; row.repaid += repaid; row.balance = Math.max(0, balance);
    }
    const paid = quarterly.reduce((sum, v) => sum + v, 0);
    return { debt, quarterly, byYear, paid, cost: paid - need };
  }

  const api = { dcfValue, loanSchedule, mortgage };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Finance = api;
})(this);
