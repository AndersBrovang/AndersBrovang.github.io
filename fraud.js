// Fraud lab page: draws the month from fraud-engine.js and lets the
// visitor work the alerts. No detection logic lives here.
(function () {
  "use strict";
  const F = window.Fraud;
  const $ = (id) => document.getElementById(id);
  const kr = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const RULE = {
    structuring: { name: "Just under the limit", say: (f, id) => `${id} made ${f.payments.length} payments between 8,000 and 10,000 kr. within a week. The invented reporting limit here is 10,000 kr.` },
    fanin: { name: "Crowd of senders", say: (f, id) => `${new Set(f.payments.map((p) => p.from)).size - 1} accounts paid ${id} within three days, and most of the money moved on.` },
    passthrough: { name: "In and straight out", say: (f, id) => `${kr.format(f.payments[0].amount)} kr. reached ${id} and almost all of it was gone within a day.` },
    circular: { name: "Money came home", say: (f) => `${kr.format(f.payments[0].amount)} kr. left ${label(f.payments[0].from)} and ${kr.format(f.payments[f.payments.length - 1].amount)} kr. came back through ${f.payments.length - 1} other accounts.` },
  };

  // How often each rule set catches a launderer and flags a clean
  // account, by threshold. Measured over 1,000 simulated months.
  const RATES = window.FRAUD_RATES;
  const PRIOR = 1 / 200;

  // Invented findings. `guilty` and `clean` are how often each one turns
  // up for a laundering and an ordinary business: assumptions, not data.
  const FINDINGS = [
    { text: "Registered four months before the first payment", source: "Company register", grade: "A1", guilty: 0.35, clean: 0.06 },
    { text: "Shares its address with 31 other companies", source: "Company register", grade: "A1", guilty: 0.4, clean: 0.14 },
    { text: "Warehouse photo was taken two years before the company existed", source: "Photo metadata", grade: "C2", guilty: 0.2, clean: 0.04 },
    { text: "Named in a report on invoice fraud", source: "Regional paper", grade: "B3", guilty: 0.14, clean: 0.02, origin: "agency" },
    { text: "The same report, republished by another paper", source: "National paper", grade: "B3", guilty: 0.14, clean: 0.02, origin: "agency" },
    { text: "Published accounts fit the size of the payments", source: "Annual report", grade: "B2", guilty: 0.2, clean: 0.62 },
  ];
  const TRUST = { A: 1, B: 0.8, C: 0.6, D: 0.3, E: 0.1, F: 0, 1: 1, 2: 0.8, 3: 0.6, 4: 0.3, 5: 0.1, 6: 0 };

  let month, alerts, shown, places, hour, cut = 0.5, chosen = null, playing = false, last = 0, visible = true;
  const decided = new Map();
  const canvas = $("net"), pen = canvas.getContext("2d");

  const label = (id) => (month.accounts[id].kind === "person" ? "P-" : "B-") + String(id + 1).padStart(3, "0");
  const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  function newMonth(seed) {
    month = F.generateMonth(seed);
    alerts = F.detect(month.payments);
    decided.clear();
    // Private accounts on the rim, businesses inside, so that money
    // moving between companies crosses open space.
    const random = F.mulberry32(seed + 99);
    const shuffle = (list) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    const ids = month.accounts.map((a) => a.id);
    const rim = shuffle(ids.filter((i) => month.accounts[i].kind === "person"));
    const inner = shuffle(ids.filter((i) => month.accounts[i].kind !== "person"));
    places = [];
    rim.forEach((id, i) => { const a = (i / rim.length) * 2 * Math.PI; const r = 0.93 + 0.06 * random(); places[id] = [Math.cos(a) * r, Math.sin(a) * r]; });
    inner.forEach((id, i) => { const a = i * 2.39996; const r = 0.13 + 0.56 * Math.sqrt((i + 0.5) / inner.length); places[id] = [Math.cos(a) * r, Math.sin(a) * r]; });
    refresh();
  }

  // Accounts flagged for the very same payments are one case, not five.
  function casesOf(list) {
    const cases = new Map();
    list.forEach((a) => {
      const key = a.rule + a.flags[0].payments.map((p) => p.id).join();
      if (!cases.has(key)) cases.set(key, []);
      cases.get(key).push(a);
    });
    return Array.from(cases.values());
  }

  function refresh() {
    shown = alerts.filter((a) => a.score >= cut);
    if (!shown.some((a) => a.account === chosen)) chosen = shown.length ? shown[0].account : null;
    drawTape(); drawQueue(); drawGrade(); drawCase(); draw();
  }

  // ---------- Network ----------
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    const c = { ink: token("--ink"), soft: token("--ink-soft"), line: token("--line"), paper: token("--paper"), money: token("--finance"), flag: token("--flag") };
    const at = (id) => [w / 2 + places[id][0] * (w / 2 - 26), h / 2 + places[id][1] * (h / 2 - 24)];
    const bend = (p) => {
      const [x1, y1] = at(p.from), [x2, y2] = at(p.to);
      return [x1, y1, (x1 + x2) / 2 - (y2 - y1) * 0.13, (y1 + y2) / 2 + (x2 - x1) * 0.13, x2, y2];
    };
    const spot = ([x1, y1, qx, qy, x2, y2], t) => [(1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * qx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * qy + t * t * y2];
    const stroke = (q) => { pen.beginPath(); pen.moveTo(q[0], q[1]); pen.quadraticCurveTo(q[2], q[3], q[4], q[5]); pen.stroke(); };

    const alert = shown.find((a) => a.account === chosen && a.hour <= hour);
    const trail = alert ? alert.flags[0].payments : [];

    // Last three days of payments, fading.
    pen.strokeStyle = c.soft;
    month.payments.forEach((p) => {
      const age = hour - p.hour;
      if (age < 0 || age > 72) return;
      pen.globalAlpha = 0.5 * (1 - age / 72);
      pen.lineWidth = Math.min(3.2, 0.6 + p.amount / 28000);
      stroke(bend(p));
    });
    pen.globalAlpha = 1;

    // The money trail behind the open case.
    trail.forEach((p) => {
      const q = bend(p);
      pen.strokeStyle = c.flag; pen.lineWidth = Math.max(1.6, Math.min(4.5, p.amount / 26000)); stroke(q);
      const [ax, ay] = spot(q, 0.62), [bx, by] = spot(q, 0.6), turn = Math.atan2(ay - by, ax - bx);
      pen.save(); pen.translate(ax, ay); pen.rotate(turn); pen.fillStyle = c.flag;
      pen.beginPath(); pen.moveTo(9, 0); pen.lineTo(-5, -6); pen.lineTo(-5, 6); pen.fill(); pen.restore();
    });

    // Payments on their way: fourteen hours from sender to receiver.
    month.payments.forEach((p) => {
      const t = (hour - p.hour) / 14;
      if (t < 0 || t > 1) return;
      // A short tail shows which way the money is heading.
      const q = bend(p), size = Math.min(8, 2.2 + Math.sqrt(p.amount) / 48);
      const [tx, ty] = spot(q, Math.max(0, t - 0.16)), [hx, hy] = spot(q, t);
      const fade = pen.createLinearGradient(tx, ty, hx, hy);
      fade.addColorStop(0, c.money + "00"); fade.addColorStop(1, c.money + "b0");
      pen.strokeStyle = fade; pen.lineWidth = size;
      pen.beginPath(); pen.moveTo(tx, ty);
      for (let k = 1; k <= 6; k++) { const [mx, my] = spot(q, Math.max(0, t - 0.16 + k * 0.16 / 6)); pen.lineTo(mx, my); }
      pen.stroke();
      const [x, y] = spot(q, t);
      pen.fillStyle = c.money; pen.beginPath(); pen.arc(x, y, size, 0, 7); pen.fill();
    });

    const flagged = new Map(shown.filter((a) => a.hour <= hour).map((a) => [a.account, a]));
    month.accounts.forEach(({ id, kind }) => {
      const [x, y] = at(id);
      if (flagged.has(id)) {
        const r = id === chosen ? 14 : 9.5;
        pen.beginPath(); pen.moveTo(x, y - r); pen.lineTo(x + r, y); pen.lineTo(x, y + r); pen.lineTo(x - r, y); pen.closePath();
        pen.fillStyle = c.flag; pen.strokeStyle = c.paper; pen.lineWidth = 2; pen.fill(); pen.stroke();
      } else if (kind === "person") {
        pen.fillStyle = c.soft; pen.beginPath(); pen.arc(x, y, 3.6, 0, 7); pen.fill();
      } else {
        pen.fillStyle = c.paper; pen.strokeStyle = c.ink; pen.lineWidth = 2; pen.beginPath(); pen.arc(x, y, 7, 0, 7); pen.fill(); pen.stroke();
      }
    });

    // Names: only the accounts on the open trail, on a paper backing.
    const route = new Set(trail.flatMap((p) => [p.from, p.to])), named = route.size > 6 ? new Set([chosen]) : route;
    pen.font = "500 13px 'IBM Plex Mono', monospace"; pen.textBaseline = "middle";
    named.forEach((id) => {
      const [x, y] = at(id), text = label(id), wide = pen.measureText(text).width;
      const left = x + 20 + wide > w ? x - 20 - wide : x + 19;
      pen.globalAlpha = 0.86; pen.fillStyle = c.paper; pen.fillRect(left - 3, y - 9, wide + 6, 18); pen.globalAlpha = 1;
      pen.fillStyle = c.ink; pen.fillText(text, left, y + 1);
    });
  }

  // ---------- Timeline ----------
  function drawTape() {
    const days = Array(30).fill(0);
    month.payments.forEach((p) => { days[Math.floor(p.hour / 24)] += 1; });
    const top = Math.max(...days);
    const svg = $("tape"); svg.setAttribute("viewBox", "0 0 720 46");
    svg.innerHTML = days.map((n, i) => { const tall = Math.max(1.5, (n / top) * 32); return `<rect x="${i * 24 + 1}" y="${44 - tall}" width="21" height="${tall}" fill="var(--finance)" opacity="0.38"/>`; }).join("")
      + shown.map((a) => `<path d="M${a.hour} 0l4 5l-4 5l-4 -5z" fill="var(--flag)"/>`).join("")
      + '<rect id="head" y="0" width="2" height="46" fill="var(--ink)"/>';
    moveHead();
  }
  function moveHead() {
    const head = $("head"); if (head) head.setAttribute("x", Math.min(718, hour));
    $("scrub").value = hour; $("day").textContent = `Day ${Math.min(30, Math.floor(hour / 24) + 1)} of 30`;
  }

  // ---------- Queue, scoreboard ----------
  function drawQueue() {
    const seen = shown.filter((a) => a.hour <= hour), cases = casesOf(seen);
    $("queue-title").textContent = seen.length ? `${cases.length} cases to review` : "Nothing flagged yet";
    $("queue").innerHTML = cases.map((list) => {
      const open = list.find((x) => x.account === chosen), a = open || list[0];
      const when = `Day ${Math.floor(a.hour / 24) + 1}${list.length > 1 ? `, ${list.length} accounts` : ""}`;
      return `<li><button type="button" data-id="${a.account}" aria-pressed="${Boolean(open)}">
        <span class="queue__id">${label(a.account)}</span><span class="queue__rule">${RULE[a.rule].name}</span><span class="queue__score">${a.score.toFixed(2)}</span>
        <span class="queue__when">${decided.get(a.account) || when}</span></button></li>`;
    }).join("");
    $("net-text").textContent = `Payment network with ${month.accounts.length} accounts. ${seen.length} are flagged for review.`;
  }
  function drawGrade() {
    const s = F.score(month, alerts, cut);
    const pct = (v) => (v === null ? "none" : Math.round(v * 100) + "%");
    $("cut-out").textContent = cut.toFixed(2);
    $("grade").innerHTML = [
      [pct(s.precision), "of flagged accounts were laundering (precision)"],
      [pct(s.recall), "of launderers were caught (recall)"],
      [s.falseAlarms, "false alarms: ordinary accounts, flagged"],
      [s.missed, "missed: launderers nobody flagged"],
    ].map(([v, t]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("");
  }

  // ---------- Case file ----------
  function findingsFor(id) {
    const random = F.mulberry32(month.seed * 1000 + id);
    const guilty = month.truth.has(id);
    const wire = random() < (guilty ? 0.14 : 0.02);
    return FINDINGS.filter((f) => (f.origin ? wire : random() < (guilty ? f.guilty : f.clean)));
  }
  function drawCase() {
    const host = $("case"), a = shown.find((x) => x.account === chosen);
    if (!a) { host.innerHTML = "<p>Lower the score needed for a flag to see more cases.</p>"; return; }
    const id = label(a.account), flag = a.flags[0], rate = RATES[cut.toFixed(2)];
    const odd = (v) => (v < 0.1 ? (v * 100).toFixed(1) : Math.round(v * 100)) + "%";
    let chance = PRIOR; const rows = [];
    const row = (cls, text, note, ratio, skip) => {
      if (ratio && !skip) chance = F.updateOdds(chance, [ratio]);
      rows.push(`<tr class="${cls}${skip ? " is-skipped" : ""}"><td>${text}<small>${note}</small></td><td class="mono">${skip ? "counted once" : ratio ? "×" + (ratio < 1 ? ratio.toFixed(2) : ratio.toFixed(1)) : ""}</td><td><span class="mono">${odd(chance)}</span><span class="odds__bar"><i style="width:${Math.max(1.5, chance * 100)}%"></i></span></td></tr>`);
    };
    row("", "Any account, before looking", "Assumes 1 in 200 accounts launders money", null);
    row("is-money", `The alert: ${RULE[a.rule].name.toLowerCase()}`, "How much likelier a launderer is to be flagged", rate.recall / rate.falseRate);
    const priv = month.accounts[a.account].kind === "person", used = new Set();
    if (!priv) findingsFor(a.account).forEach((f) => {
      const trust = TRUST[f.grade[0]] * TRUST[f.grade[1]];
      const skip = f.origin && used.has(f.origin); if (f.origin) used.add(f.origin);
      row("is-osint", f.text, `${f.source}, rated ${f.grade}`, Math.pow(f.guilty / f.clean, trust), skip);
    });
    host.innerHTML = `<div><h2>${id}: ${RULE[a.rule].name.toLowerCase()}</h2><p>${RULE[a.rule].say(flag, id)}</p>
      <table class="case__pay"><tbody>${flag.payments.slice(0, 7).map((p) => `<tr><td>Day ${Math.floor(p.hour / 24) + 1}</td><td class="mono">${label(p.from)} to ${label(p.to)}</td><td class="mono">${kr.format(p.amount)} kr.</td></tr>`).join("")}</tbody></table>
      <div class="case__do"><button type="button" class="case__up" data-do="Escalated">Escalate</button><button type="button" data-do="Closed">Close case</button></div></div>
      <div><h3>What the open sources add</h3><p>${priv ? "This is a private person, so nothing is looked up. Open sources are used for businesses only." : "Each finding moves the probability up or down. The letter and number rate the source and the claim."}</p>
      <table class="odds"><thead><tr><th>Finding</th><th>Weight</th><th>Chance of laundering</th></tr></thead><tbody>${rows.join("")}</tbody></table>
      <p class="odds__sum">${chance > 0.5 ? "More likely than not. That is a reason to escalate, not a verdict." : `Still ${odd(chance)}. A flag is a question, not an answer.`}</p></div>`;
  }

  // ---------- Events ----------
  function choose(id) { chosen = id; drawQueue(); drawCase(); draw(); }
  function goTo(h) { const before = hour; hour = h; moveHead(); if (shown.some((a) => (a.hour <= before) !== (a.hour <= h))) drawQueue(); draw(); }
  function tick(now) {
    if (!playing) return;
    if (visible && !document.hidden) goTo(Math.min(F.HOURS, hour + Math.min(60, now - last) * 0.018));
    last = now;
    if (hour >= F.HOURS) setPlaying(false); else requestAnimationFrame(tick);
  }
  function setPlaying(on) { playing = on; $("play").textContent = on ? "Pause" : "Play"; if (on) { if (hour >= F.HOURS) hour = 0; last = performance.now(); requestAnimationFrame(tick); } }

  $("play").addEventListener("click", () => setPlaying(!playing));
  $("scrub").addEventListener("input", (e) => goTo(+e.target.value));
  $("cut").addEventListener("input", (e) => { cut = +e.target.value; refresh(); });
  $("reseed").addEventListener("click", () => { chosen = null; hour = calm.matches ? F.HOURS : 0; newMonth(Math.floor(Math.random() * 1e6)); if (!calm.matches) setPlaying(true); });
  $("queue").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) choose(+b.dataset.id); });
  $("case").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { decided.set(chosen, b.dataset.do); drawQueue(); } });
  canvas.addEventListener("click", (e) => {
    const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const near = shown.filter((a) => a.hour <= hour).map((a) => { const [px, py] = places[a.account]; return [Math.hypot(box.width / 2 + px * (box.width / 2 - 26) - x, box.height / 2 + py * (box.height / 2 - 24) - y), a.account]; }).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 24) choose(near[1]);
  });
  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.fonts.ready.then(draw);

  const ask = new URLSearchParams(location.search);
  hour = +(ask.get("hour") || F.HOURS * 0.72);
  newMonth(+(ask.get("seed") || 7));
  if (ask.get("case")) choose(+ask.get("case"));
})();
