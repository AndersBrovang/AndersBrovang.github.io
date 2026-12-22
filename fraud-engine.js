// ---------------------------------------------------------------
// Follow the money, engine: a synthetic month of payments, and four rules
// that look for laundering patterns in it.
//
// Two halves that must not mix:
//   generateMonth() plants the patterns and keeps the answer key.
//   detect()        is given payments only, never the answer key.
// score() is the one place the two meet.
//
// No DOM in here, so the same file runs in the page and in the tests.
// ---------------------------------------------------------------

(function (root) {
  "use strict";

  const HOURS = 30 * 24;
  const LIMIT = 10000; // fictional reporting limit, in kroner

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------
  // The world
  // ---------------------------------------------------------------

  const DEFAULT_PLAN = { structuring: 2, fanin: 2, passthrough: 2, circular: 1, lookalikes: true };

  function generateMonth(seed, plan) {
    const mix = Object.assign({}, DEFAULT_PLAN, plan);
    const random = mulberry32(seed);
    const between = (lo, hi) => lo + (hi - lo) * random();
    const int = (lo, hi) => Math.floor(between(lo, hi + 1));
    const pick = (list) => list[Math.floor(random() * list.length)];
    const sample = (list, n) => {
      const pool = list.slice();
      const out = [];
      while (out.length < n && pool.length) {
        out.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
      }
      return out;
    };

    const accounts = [];
    const payments = [];
    const truth = new Map(); // account id -> planted pattern

    const add = (kind, n) =>
      Array.from({ length: n }, () => {
        const id = accounts.length;
        accounts.push({ id, kind });
        return id;
      });
    const pay = (from, to, amount, hour) => {
      if (from === to || hour >= HOURS) return;
      payments.push({ from, to, amount: Math.round(amount), hour });
    };

    const people = add("person", 54);
    const shops = add("shop", 6);
    const employers = add("employer", 3);
    const landlords = add("landlord", 2);
    const companies = add("company", 14);
    const clubs = add("club", 2);

    // Ordinary life: salary, rent, shopping, friends, supplier invoices.
    people.forEach((p) => {
      pay(pick(employers), p, between(14000, 38000), between(8, 18));
      pay(p, pick(landlords), between(5500, 11500), between(24, 72));
      for (let i = int(6, 14); i > 0; i--) pay(p, pick(shops), between(60, 900), between(0, HOURS));
      for (let i = int(0, 4); i > 0; i--) pay(p, pick(people), between(50, 1500), between(0, HOURS));
    });
    shops.forEach((s) => {
      for (let week = 1; week <= 4; week++) pay(s, pick(companies), between(2000, 9000), week * 168 - between(2, 40));
    });
    companies.concat(landlords).forEach((c) => {
      for (let i = int(2, 5); i > 0; i--) pay(c, pick(companies), between(5000, 80000), between(0, HOURS));
    });

    // Innocent accounts that resemble each pattern.
    if (mix.lookalikes) {
      // A club collects fees and pays for the venue: many in, one out.
      clubs.forEach((club) => {
        const start = between(48, 480);
        const fee = between(400, 1500);
        const members = sample(people, int(12, 18));
        members.forEach((m) => pay(m, club, fee, start + between(0, 96)));
        pay(club, pick(companies), fee * members.length * between(0.85, 0.95), start + 96 + between(4, 48));
      });
      // A renovation paid in instalments that happen to sit under the limit.
      sample(people, 2).forEach((p) => {
        const builder = pick(companies);
        const start = between(48, 360);
        for (let i = int(3, 5); i > 0; i--) pay(p, builder, between(7500, 9900), start + between(0, 240));
      });
      // A house purchase: a family loan arrives and leaves the next day.
      sample(people, 2).forEach((p) => {
        const loan = between(40000, 120000);
        const start = between(48, 600);
        pay(pick(people), p, loan, start);
        pay(p, pick(companies), loan * between(0.9, 1), start + between(6, 48));
      });
      // An invoice paid and refunded.
      const [a, b] = sample(companies, 2);
      const invoice = between(20000, 70000);
      const sent = between(48, 560);
      pay(a, b, invoice, sent);
      pay(b, a, invoice * between(0.95, 1), sent + between(24, 96));
    }

    // Planted patterns. Only the accounts doing the laundering are
    // marked, not everyone who happened to send them money.
    const free = (list) => list.filter((id) => !truth.has(id));

    for (let k = 0; k < mix.structuring; k++) {
      const source = pick(free(people));
      truth.set(source, "structuring");
      const receivers = sample(companies.concat(people), int(1, 3)).filter((r) => r !== source);
      const start = between(24, 340);
      const span = between(48, 336);
      for (let i = int(5, 14); i > 0; i--) {
        pay(source, pick(receivers), LIMIT * between(0.72, 0.995), start + between(0, span));
      }
    }
    for (let k = 0; k < mix.fanin; k++) {
      const mule = pick(free(people));
      truth.set(mule, "fanin");
      const start = between(24, 480);
      const span = between(24, 120);
      let total = 0;
      sample(people.filter((p) => p !== mule), int(6, 14)).forEach((sender) => {
        const amount = between(1500, 9000);
        total += amount;
        pay(sender, mule, amount, start + between(0, span));
      });
      const parts = int(1, 3);
      const target = pick(companies);
      const kept = between(0.03, 0.2);
      for (let i = 0; i < parts; i++) pay(mule, target, (total * (1 - kept)) / parts, start + span + between(2, 48));
    }
    for (let k = 0; k < mix.passthrough; k++) {
      const middle = sample(free(companies.concat(people)), int(2, 4));
      middle.forEach((id) => truth.set(id, "passthrough"));
      const others = companies.filter((c) => !middle.includes(c));
      const chain = [pick(others)].concat(middle, [pick(others)]);
      let amount = between(30000, 150000);
      let hour = between(24, 500);
      for (let i = 0; i < chain.length - 1; i++) {
        pay(chain[i], chain[i + 1], amount, hour);
        amount *= 1 - between(0.01, 0.06);
        hour += between(1, 40);
      }
    }
    for (let k = 0; k < mix.circular; k++) {
      const ring = sample(free(companies), int(3, 5));
      ring.forEach((id) => truth.set(id, "circular"));
      let amount = between(40000, 200000);
      let hour = between(24, 440);
      for (let i = 0; i < ring.length; i++) {
        pay(ring[i], ring[(i + 1) % ring.length], amount, hour);
        amount *= 1 - between(0.01, 0.08);
        hour += between(4, 60);
      }
    }

    payments.sort((x, y) => x.hour - y.hour);
    payments.forEach((p, i) => { p.id = i; });
    return { seed, accounts, payments, truth };
  }

  // ---------------------------------------------------------------
  // The rules. Each returns { account, rule, score 0-1, payments }.
  // ---------------------------------------------------------------

  // Structuring: many payments just under the reporting limit, close
  // together. Three in a week is a hint, six is as strong as it gets.
  function ruleStructuring(index) {
    const flags = [];
    index.forEach(({ out }, account) => {
      const near = out.filter((p) => p.amount >= 0.8 * LIMIT && p.amount < LIMIT);
      let best = [];
      near.forEach((first, i) => {
        const run = near.slice(i).filter((p) => p.hour - first.hour <= 168);
        if (run.length > best.length) best = run;
      });
      if (best.length >= 3) flags.push({ account, rule: "structuring", score: Math.min(1, (best.length - 1) / 5), payments: best });
    });
    return flags;
  }

  // Fan-in: a sudden crowd of senders in three days, and the money does
  // not stay. "Sudden" means at least 60% of everyone who paid the
  // account all month did so in that window: a shop has customers every
  // week, a mule has one busy weekend. Score is the number of senders
  // times the share of the money passed on.
  function ruleFanIn(index) {
    const flags = [];
    index.forEach(({ inn, out }, account) => {
      const everyone = new Set(inn.map((p) => p.from)).size;
      let best = null;
      inn.forEach((first, i) => {
        const run = inn.slice(i).filter((p) => p.hour - first.hour <= 72);
        const senders = new Set(run.map((p) => p.from)).size;
        if (senders < 5 || senders < 0.6 * everyone) return;
        const end = run[run.length - 1].hour + 48;
        const total = (list) => list.reduce((sum, p) => sum + p.amount, 0);
        const received = total(inn.filter((p) => p.hour >= first.hour && p.hour <= end));
        const leaving = out.filter((p) => p.hour > first.hour && p.hour <= end);
        const share = Math.min(1, total(leaving) / received);
        const score = Math.min(1, senders / 10) * share;
        if (!best || score > best.score) best = { account, rule: "fanin", score, payments: run.concat(leaving) };
      });
      if (best && best.score > 0) flags.push(best);
    });
    return flags;
  }

  // Pass-through: a large payment arrives and 85 to 100% of it is gone
  // within a day. The faster it leaves, the higher the score.
  function rulePassThrough(index) {
    const flags = [];
    index.forEach(({ inn, out }, account) => {
      let best = null;
      inn.filter((p) => p.amount >= 20000).forEach((arrival) => {
        const leaving = out.filter((p) => p.hour > arrival.hour && p.hour - arrival.hour <= 24);
        if (!leaving.length) return;
        const share = leaving.reduce((sum, p) => sum + p.amount, 0) / arrival.amount;
        if (share < 0.85 || share > 1) return;
        const score = 1 - (leaving[leaving.length - 1].hour - arrival.hour) / 48;
        if (!best || score > best.score) best = { account, rule: "passthrough", score, payments: [arrival].concat(leaving) };
      });
      if (best) flags.push(best);
    });
    return flags;
  }

  // Circular flow: follow a payment onwards for as long as 85 to 100%
  // of it moves within three days. If it comes home after three or more
  // accounts, everyone on the route is flagged. Score is the share that
  // made it back.
  function ruleCircular(index) {
    const best = new Map();
    const follow = (route) => {
      const last = route[route.length - 1];
      (index.get(last.to) || { out: [] }).out.forEach((next) => {
        const share = next.amount / last.amount;
        if (next.hour <= last.hour || next.hour - last.hour > 72 || share < 0.85 || share > 1) return;
        const longer = route.concat(next);
        if (next.to === route[0].from) {
          if (longer.length < 3) return;
          const score = next.amount / route[0].amount;
          longer.forEach((p) => {
            const old = best.get(p.from);
            if (!old || score > old.score) best.set(p.from, { account: p.from, rule: "circular", score, payments: longer });
          });
        } else if (longer.length < 6 && !route.some((p) => p.from === next.to)) {
          follow(longer);
        }
      });
    };
    index.forEach(({ out }) => out.filter((p) => p.amount >= LIMIT).forEach((p) => follow([p])));
    return Array.from(best.values());
  }

  const RULES = [ruleStructuring, ruleFanIn, rulePassThrough, ruleCircular];

  function detect(payments) {
    const index = new Map();
    const entry = (id) => {
      if (!index.has(id)) index.set(id, { inn: [], out: [] });
      return index.get(id);
    };
    payments.forEach((p) => {
      entry(p.from).out.push(p);
      entry(p.to).inn.push(p);
    });
    // One alert per account: its strongest rule leads, the rest are kept.
    const alerts = new Map();
    RULES.forEach((rule) => rule(index).forEach((flag) => {
      flag.hour = Math.max.apply(null, flag.payments.map((p) => p.hour));
      if (!alerts.has(flag.account)) alerts.set(flag.account, []);
      alerts.get(flag.account).push(flag);
    }));
    return Array.from(alerts, ([account, flags]) => {
      flags.sort((x, y) => y.score - x.score);
      return { account, score: flags[0].score, rule: flags[0].rule, hour: flags[0].hour, flags };
    }).sort((x, y) => y.score - x.score || x.account - y.account);
  }

  // ---------------------------------------------------------------
  // The scoreboard: the only code allowed to see the answer key.
  // ---------------------------------------------------------------

  function score(month, alerts, threshold) {
    const flagged = new Set(alerts.filter((a) => a.score >= threshold).map((a) => a.account));
    let caught = 0;
    flagged.forEach((id) => { if (month.truth.has(id)) caught += 1; });
    const falseAlarms = flagged.size - caught;
    const missed = month.truth.size - caught;
    const clean = month.accounts.length - month.truth.size;
    return {
      flagged: flagged.size, caught, falseAlarms, missed, clean,
      precision: flagged.size ? caught / flagged.size : null,
      recall: month.truth.size ? caught / month.truth.size : null,
    };
  }

  // Bayes' rule in odds form. Each finding multiplies the odds by its
  // likelihood ratio, softened by how far the source can be trusted.
  function updateOdds(prior, ratios) {
    const odds = ratios.reduce((o, r) => o * r, prior / (1 - prior));
    return odds / (1 + odds);
  }

  const api = { HOURS, LIMIT, mulberry32, generateMonth, detect, score, updateOdds };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Fraud = api;
})(this);
