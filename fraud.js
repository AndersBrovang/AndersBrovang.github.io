// ---------------------------------------------------------------
// Fraud lab page. Draws the month from fraud-engine.js and lets the
// visitor work the cases. No detection logic lives here.
// ---------------------------------------------------------------
(function () {
  "use strict";
  const F = window.Fraud;
  const $ = (id) => document.getElementById(id);
  const tr = (pair) => say(pair[0], pair[1]);
  const kr = (amount) => formatNumber(amount) + " kr.";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const dayOf = (hour) => Math.min(30, Math.floor(hour / 24) + 1);

  // The first month a visitor sees. Its precision and recall are close
  // to the average over many months, so it does not flatter the rules.
  const FIRST_SEED = 203, FIRST_CASE = 72;
  const PACES = [1, 3, 0.4];
  const RARITY = [6, 10, 20, 50, 200, 500, 1000, 5000];

  let month, alerts, shown, places, colours;
  let hour = 0, cut = 0.5, chosen = null, rarity = 200, pace = 0;
  let playing = false, stopAt = F.HOURS, lastFrame = 0, onScreen = true, graded = false;
  const decided = new Map(); // case key -> "up" or "closed"
  const canvas = $("net"), pen = canvas.getContext("2d");

  const isPrivate = (id) => month.accounts[id].kind === "person";
  const label = (id) => (isPrivate(id) ? "P-" : "B-") + String(id + 1).padStart(3, "0");
  // Accounts flagged for the very same payments are one case, not five.
  const keyOf = (alert) => alert.rule + ":" + alert.flags[0].payments.map((p) => p.id).join();
  const seenNow = () => shown.filter((a) => a.hour <= hour);

  function casesOf(list) {
    const cases = new Map();
    list.forEach((alert) => {
      const key = keyOf(alert);
      if (!cases.has(key)) cases.set(key, []);
      cases.get(key).push(alert);
    });
    return cases;
  }

  // ---------- A new month ----------
  function newMonth(seed) {
    month = F.generateMonth(seed);
    alerts = F.detect(month.payments);
    decided.clear();
    graded = false;
    chosen = null;
    // Private accounts on the rim, businesses inside, so that money
    // moving between companies crosses open space.
    const random = F.mulberry32(seed + 99);
    const shuffle = (list) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    const ids = month.accounts.map((a) => a.id);
    places = [];
    shuffle(ids.filter(isPrivate)).forEach((id, i, rim) => {
      const angle = (i / rim.length) * 2 * Math.PI, r = 0.93 + 0.06 * random();
      places[id] = [Math.cos(angle) * r, Math.sin(angle) * r];
    });
    shuffle(ids.filter((id) => !isPrivate(id))).forEach((id, i, inner) => {
      const angle = i * 2.39996, r = 0.13 + 0.56 * Math.sqrt((i + 0.5) / inner.length);
      places[id] = [Math.cos(angle) * r, Math.sin(angle) * r];
    });
  }

  function refresh() {
    shown = alerts.filter((a) => a.score >= cut);
    if (!shown.some((a) => a.account === chosen)) chosen = seenNow().length ? seenNow()[0].account : null;
    drawButtons(); drawTape(); drawQueue(); drawCase(); drawVerdict(); drawGrade(); drawRare(); drawRules(); draw();
  }

  // ---------- Network ----------
  function readColours() {
    const style = getComputedStyle(document.documentElement);
    const get = (name) => style.getPropertyValue(name).trim();
    colours = { ink: get("--ink"), soft: get("--ink-soft"), paper: get("--paper"), money: get("--finance"), flag: get("--flag") };
  }
  const placeOn = (id, w, h) => [w / 2 + places[id][0] * (w / 2 - 26), h / 2 + places[id][1] * (h / 2 - 24)];

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    const c = colours, small = w < 520 ? 0.72 : 1;
    const at = (id) => placeOn(id, w, h);
    const bend = (p) => {
      const [x1, y1] = at(p.from), [x2, y2] = at(p.to);
      return [x1, y1, (x1 + x2) / 2 - (y2 - y1) * 0.13, (y1 + y2) / 2 + (x2 - x1) * 0.13, x2, y2];
    };
    const spot = ([x1, y1, qx, qy, x2, y2], t) => [
      (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * qx + t * t * x2,
      (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * qy + t * t * y2,
    ];
    const line = (q) => { pen.beginPath(); pen.moveTo(q[0], q[1]); pen.quadraticCurveTo(q[2], q[3], q[4], q[5]); pen.stroke(); };
    const disc = (x, y, r) => { pen.beginPath(); pen.arc(x, y, r, 0, 2 * Math.PI); };

    const open = shown.find((a) => a.account === chosen && a.hour <= hour);
    const trail = open ? open.flags[0].payments : [];

    // The last three days of payments, fading.
    pen.strokeStyle = c.soft;
    month.payments.forEach((p) => {
      const age = hour - p.hour;
      if (age < 0 || age > 72) return;
      pen.globalAlpha = 0.5 * (1 - age / 72);
      pen.lineWidth = Math.min(3.2, 0.6 + p.amount / 28000) * small;
      line(bend(p));
    });
    pen.globalAlpha = 1;

    // The money trail behind the open case.
    trail.forEach((p) => {
      const q = bend(p);
      pen.strokeStyle = c.flag; pen.lineWidth = Math.max(1.6, Math.min(4.5, p.amount / 26000)) * small; line(q);
      const [ax, ay] = spot(q, 0.62), [bx, by] = spot(q, 0.6);
      pen.save(); pen.translate(ax, ay); pen.rotate(Math.atan2(ay - by, ax - bx)); pen.scale(small, small); pen.fillStyle = c.flag;
      pen.beginPath(); pen.moveTo(9, 0); pen.lineTo(-5, -6); pen.lineTo(-5, 6); pen.fill(); pen.restore();
    });

    // Payments on their way, drawn as taking fourteen hours. The tail
    // shows which way the money is heading.
    month.payments.forEach((p) => {
      const t = (hour - p.hour) / 14;
      if (t < 0 || t > 1) return;
      const q = bend(p), size = Math.min(8, 2.2 + Math.sqrt(p.amount) / 48) * small, from = Math.max(0, t - 0.16);
      const [tx, ty] = spot(q, from), [x, y] = spot(q, t);
      const fade = pen.createLinearGradient(tx, ty, x, y);
      fade.addColorStop(0, c.money + "00"); fade.addColorStop(1, c.money + "b0");
      pen.strokeStyle = fade; pen.lineWidth = size; pen.beginPath(); pen.moveTo(tx, ty);
      for (let k = 1; k <= 6; k++) { const [mx, my] = spot(q, from + ((t - from) * k) / 6); pen.lineTo(mx, my); }
      pen.stroke();
      pen.fillStyle = c.money; disc(x, y, size); pen.fill();
    });

    const flagged = new Set(seenNow().map((a) => a.account));
    month.accounts.forEach(({ id }) => {
      const [x, y] = at(id);
      if (flagged.has(id)) {
        const r = (id === chosen ? 14 : 9.5) * small;
        pen.beginPath(); pen.moveTo(x, y - r); pen.lineTo(x + r, y); pen.lineTo(x, y + r); pen.lineTo(x - r, y); pen.closePath();
        pen.fillStyle = c.flag; pen.strokeStyle = c.paper; pen.lineWidth = 2; pen.fill(); pen.stroke();
      } else if (isPrivate(id)) {
        pen.fillStyle = c.soft; disc(x, y, 3.6 * small); pen.fill();
      } else {
        pen.fillStyle = c.paper; pen.strokeStyle = c.ink; pen.lineWidth = 2 * small; disc(x, y, 7 * small); pen.fill(); pen.stroke();
      }
    });

    // Names for the accounts on the open trail, on a paper backing.
    const route = new Set(trail.flatMap((p) => [p.from, p.to]));
    const named = route.size > 6 ? [chosen] : Array.from(route);
    pen.font = `500 ${small < 1 ? 11 : 13}px "IBM Plex Mono", monospace`; pen.textBaseline = "middle";
    named.forEach((id) => {
      const [x, y] = at(id), text = label(id), wide = pen.measureText(text).width, gap = 19 * small;
      const left = x + gap + wide > w - 2 ? x - gap - wide : x + gap;
      pen.globalAlpha = 0.86; pen.fillStyle = c.paper; pen.fillRect(left - 3, y - 9, wide + 6, 18); pen.globalAlpha = 1;
      pen.fillStyle = c.ink; pen.fillText(text, left, y + 1);
    });
  }

  function describeNetwork() {
    const open = shown.find((a) => a.account === chosen && a.hour <= hour), n = seenNow().length;
    $("net-text").textContent = say(
      `Network of ${month.accounts.length} accounts on day ${dayOf(hour)}. ${n} accounts are flagged for review.`,
      `Netværk af ${month.accounts.length} konti på dag ${dayOf(hour)}. ${n} konti er markeret til gennemgang.`
    ) + (open ? " " + storyOf(open) : "");
  }

  // ---------- Timeline ----------
  function drawTape() {
    const days = Array(30).fill(0);
    month.payments.forEach((p) => { days[Math.floor(p.hour / 24)] += 1; });
    const top = Math.max(...days);
    const svg = $("tape");
    svg.setAttribute("viewBox", "0 0 720 46");
    svg.innerHTML = days.map((n, i) => {
      const tall = Math.max(1.5, (n / top) * 32);
      return `<rect x="${i * 24 + 1}" y="${44 - tall}" width="21" height="${tall}" fill="var(--finance)" opacity="0.38"/>`;
    }).join("")
      + shown.map((a) => `<path d="M${a.hour} 0l4 5l-4 5l-4 -5z" fill="var(--flag)"/>`).join("")
      + '<rect id="head" y="0" width="2" height="46" fill="var(--ink)"/>';
    $("scrub").setAttribute("aria-label", say("Time in the month", "Tid i måneden"));
    moveHead();
  }
  function moveHead() {
    $("head").setAttribute("x", Math.min(718, hour));
    $("scrub").value = hour;
    $("scrub").setAttribute("aria-valuetext", say(`Day ${dayOf(hour)} of 30`, `Dag ${dayOf(hour)} af 30`));
    $("day").textContent = say(`Day ${dayOf(hour)} of 30`, `Dag ${dayOf(hour)} af 30`);
  }
  function drawButtons() {
    $("play").textContent = playing ? "Pause" : say("Play", "Afspil");
    $("pace").textContent = [say("Normal speed", "Normal fart"), say("Fast", "Hurtig"), say("Slow", "Langsom")][pace];
  }

  // ---------- Queue ----------
  function drawQueue() {
    const cases = casesOf(seenNow()), held = document.activeElement && document.activeElement.dataset.id;
    $("queue-title").textContent = cases.size
      ? say(`${cases.size} ${cases.size === 1 ? "case" : "cases"} to review`, `${cases.size} ${cases.size === 1 ? "sag" : "sager"} til gennemgang`)
      : say("Nothing flagged yet", "Intet markeret endnu");
    $("queue-hint").textContent = cases.size
      ? say("You are the analyst. Open a case, then escalate or close it.", "Du er analytikeren. Åbn en sag, og send den videre eller luk den.")
      : say("Cases show up here as the month plays.", "Sager dukker op her, mens måneden spiller.");
    $("queue").innerHTML = Array.from(cases, ([key, list]) => {
      const mine = list.find((a) => a.account === chosen), a = mine || list[0];
      let note = say(`Day ${dayOf(a.hour)}`, `Dag ${dayOf(a.hour)}`) + (list.length > 1 ? say(`, ${list.length} accounts`, `, ${list.length} konti`) : "");
      const choice = decided.get(key);
      if (choice) {
        note = choice === "up" ? say("Escalated", "Sendt videre") : say("Closed", "Lukket");
        if (graded) note += isRight(list, choice) ? say(": right", ": rigtigt") : choice === "up" ? say(": it was innocent", ": den var uskyldig") : say(": it was laundering", ": det var hvidvask");
      }
      return `<li><button type="button" data-id="${a.account}" aria-pressed="${Boolean(mine)}">
        <span class="queue__id">${label(a.account)}</span>
        <span class="queue__rule">${tr(RULE_TEXT[a.rule].name)}</span>
        <span class="queue__score" title="${say("Score", "Score")}">${formatNumber(a.score, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span class="queue__when">${note}</span></button></li>`;
    }).join("");
    // Redrawing must not throw a keyboard user out of the list.
    if (held) { const again = $("queue").querySelector(`[data-id="${held}"]`) || $("queue").querySelector('[aria-pressed="true"]'); if (again) again.focus(); }
    describeNetwork();
  }

  // ---------- Case file ----------
  function storyOf(alert) {
    const flag = alert.flags[0], id = label(alert.account), first = flag.payments[0], last = flag.payments[flag.payments.length - 1];
    if (alert.rule === "structuring") return say(
      `${id} made ${flag.payments.length} payments between 8,000 and 10,000 kr. within a week. Payments of 10,000 kr. or more would have been reported.`,
      `${id} lavede ${flag.payments.length} betalinger mellem 8.000 og 10.000 kr. på en uge. Betalinger på 10.000 kr. eller mere ville være blevet indberettet.`);
    if (alert.rule === "fanin") {
      const senders = new Set(flag.payments.filter((p) => p.to === alert.account).map((p) => p.from)).size;
      return say(`${senders} accounts paid ${id} within three days, and then the money moved on.`, `${senders} konti betalte til ${id} på tre dage, og så røg pengene videre.`);
    }
    if (alert.rule === "passthrough") return say(
      `${kr(first.amount)} reached ${id}, and at least 85% of it was gone within a day.`,
      `${kr(first.amount)} nåede ${id}, og mindst 85 % var væk igen inden for et døgn.`);
    return say(
      `${kr(first.amount)} left ${label(first.from)}, and ${kr(last.amount)} came back after passing ${flag.payments.length - 1} other accounts.`,
      `${kr(first.amount)} forlod ${label(first.from)}, og ${kr(last.amount)} kom tilbage efter at have passeret ${flag.payments.length - 1} andre konti.`);
  }

  // Which invented findings turn up. This builds the fictional world, so
  // it may look at the answer key. The rules never do.
  function findingsFor(id) {
    const random = F.mulberry32(month.seed * 1000 + id), guilty = month.truth.has(id);
    const list = isPrivate(id) ? PRIVATE_FINDINGS : BUSINESS_FINDINGS;
    const wire = random() < (guilty ? 0.14 : 0.02);
    return list.filter((f) => (f.origin ? wire : random() < (guilty ? f.guilty : f.clean)));
  }

  function weigh(alert) {
    const rate = FRAUD_RATES[cut.toFixed(2)], used = new Set();
    let chance = 1 / rarity;
    const steps = [{ chance }];
    chance = F.updateOdds(chance, [rate.recall / rate.falseRate]);
    steps.push({ chance, ratio: rate.recall / rate.falseRate });
    findingsFor(alert.account).forEach((finding) => {
      const repeat = Boolean(finding.origin) && used.has(finding.origin);
      if (finding.origin) used.add(finding.origin);
      const trust = TRUST[finding.grade[0]] * TRUST[finding.grade[1]];
      const ratio = Math.pow(finding.guilty / finding.clean, trust);
      if (!repeat) chance = F.updateOdds(chance, [ratio]);
      steps.push({ chance, ratio, repeat, finding });
    });
    return steps;
  }

  const percent = (v) => formatNumber(v * 100, { maximumFractionDigits: v < 0.1 ? 1 : 0 }) + say("%", " %");

  function drawCase() {
    const host = $("case"), alert = shown.find((a) => a.account === chosen && a.hour <= hour);
    if (!alert) { host.innerHTML = ""; host.hidden = true; return; }
    host.hidden = false;
    const held = document.activeElement && document.activeElement.dataset.do;
    const id = label(alert.account), flag = alert.flags[0], own = isPrivate(alert.account), steps = weigh(alert);
    const end = steps[steps.length - 1].chance, choice = decided.get(keyOf(alert));
    const row = (kind, text, note, step) => `<tr class="${kind}${step.repeat ? " is-repeat" : ""}">
      <td>${text}<small>${note}</small></td>
      <td class="mono">${step.repeat ? say("counted once", "tæller én gang") : step.ratio ? "×" + formatNumber(step.ratio, { maximumFractionDigits: step.ratio < 1 ? 2 : 1 }) : ""}</td>
      <td><span class="mono">${percent(step.chance)}</span><span class="odds__bar"><i style="width:${Math.max(1.5, step.chance * 100)}%"></i></span></td></tr>`;
    const rows = steps.map((step, i) => {
      if (i === 0) return row("", say("Any account, before looking", "En tilfældig konto, før man kigger"), say(`Assumes 1 in ${formatNumber(rarity)} accounts launders money`, `Antager, at 1 ud af ${formatNumber(rarity)} konti hvidvasker`), step);
      if (i === 1) return row("is-money", say("The alert itself", "Selve alarmen"), say("How much more often launderers are flagged than others", "Hvor meget oftere hvidvaskere bliver markeret end andre"), step);
      const f = step.finding;
      return row(own ? "is-money" : "is-osint", tr(f.text), `${tr(f.source)}, ${say("rated", "vurderet til")} ${f.grade}`, step);
    }).join("");
    const more = flag.payments.length - 8;

    host.innerHTML = `<div>
      <h2>${id}: ${tr(RULE_TEXT[alert.rule].name).toLowerCase()}</h2>
      <p>${storyOf(alert)}</p>
      <table class="case__pay"><caption class="visually-hidden">${say("Payments that triggered the flag", "Betalinger, der udløste alarmen")}</caption><tbody>
        ${flag.payments.slice(0, 8).map((p) => `<tr><td>${say("Day", "Dag")} ${dayOf(p.hour)}</td><td class="mono">${label(p.from)} ${say("to", "til")} ${label(p.to)}</td><td class="mono">${kr(p.amount)}</td></tr>`).join("")}
        ${more > 0 ? `<tr><td colspan="3">${say(`and ${more} more`, `og ${more} mere`)}</td></tr>` : ""}
      </tbody></table>
      <div class="case__do">
        <button type="button" data-do="up" aria-pressed="${choice === "up"}">${say("Escalate", "Send videre")}</button>
        <button type="button" data-do="closed" aria-pressed="${choice === "closed"}">${say("Close case", "Luk sagen")}</button>
      </div></div>
      <div>
      <h3>${own ? say("What the bank already knows", "Hvad banken allerede ved") : say("What the open sources add", "Hvad de åbne kilder tilføjer")}</h3>
      <p>${own
        ? say("This is a private person, so nothing is looked up in open sources. Only businesses are.", "Det er en privatperson, så der bliver ikke slået noget op i åbne kilder. Det gør der kun om virksomheder.")
        : say("Each finding moves the probability up or down. The rating is a letter for the source and a number for the claim, where A1 is best.", "Hvert fund flytter sandsynligheden op eller ned. Vurderingen er et bogstav for kilden og et tal for påstanden, hvor A1 er bedst.")}</p>
      <table class="odds"><thead><tr><th scope="col">${say("Finding", "Fund")}</th><th scope="col">${say("Weight", "Vægt")}</th><th scope="col">${say("Chance of laundering", "Chance for hvidvask")}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="odds__sum">${end > 0.5
        ? say("More likely than not. That is a reason to escalate, not a verdict.", "Mere sandsynligt end ikke. Det er en grund til at sende sagen videre, ikke en dom.")
        : say(`Now ${percent(end)}. A flag is a question, not an answer.`, `Nu ${percent(end)}. En alarm er et spørgsmål, ikke et svar.`)}</p>
      <details class="odds__how"><summary>${say("How the weights work", "Sådan virker vægtene")}</summary><p>${say(
        "This is Bayes' rule. A weight of ×5 means the finding turns up five times as often for launderers as for others. The odds are multiplied by each weight in turn. Findings from weaker sources are pulled towards ×1, which changes nothing.",
        "Det er Bayes' regel. En vægt på ×5 betyder, at fundet dukker op fem gange så ofte hos hvidvaskere som hos andre. Oddsene ganges med hver vægt efter tur. Fund fra svagere kilder trækkes mod ×1, som ikke ændrer noget.")}</p></details>
      </div>`;
    if (held) { const again = host.querySelector(`[data-do="${held}"]`); if (again) again.focus(); }
  }

  // ---------- The analyst's own score ----------
  const isRight = (list, choice) => list.some((a) => month.truth.has(a.account)) === (choice === "up");

  function drawVerdict() {
    const host = $("verdict"), cases = casesOf(shown), mine = Array.from(decided).filter(([key]) => cases.has(key));
    host.hidden = !mine.length;
    if (!mine.length) return;
    const right = mine.filter(([key, choice]) => isRight(cases.get(key), choice)).length, left = cases.size - mine.length;
    host.innerHTML = graded
      ? `<p><strong>${say(`${right} of ${mine.length} decisions were right.`, `${right} af ${mine.length} afgørelser var rigtige.`)}</strong> ${left
          ? say(`${left} cases in this month are still open.`, `${left} sager i denne måned er stadig åbne.`)
          : say("You have worked the whole month.", "Du har arbejdet dig gennem hele måneden.")}</p>`
      : `<p>${say(`You have decided ${mine.length} of ${cases.size} cases this month.`, `Du har afgjort ${mine.length} af ${cases.size} sager i denne måned.`)}</p>
         <button type="button" id="reveal">${say("Check my decisions", "Tjek mine afgørelser")}</button>`;
  }

  // ---------- Scoreboard, base rate, rules ----------
  function drawGrade() {
    const s = F.score(month, alerts, cut);
    const share = (v) => (v === null ? "0" : percent(v));
    $("cut-out").textContent = formatNumber(cut, { minimumFractionDigits: 2 });
    $("grade").innerHTML = [
      [share(s.precision), say("of flagged accounts were laundering (precision)", "af de markerede konti hvidvaskede (precision)")],
      [share(s.recall), say("of launderers were caught (recall)", "af hvidvaskerne blev fanget (recall)")],
      [s.falseAlarms, say("false alarms: ordinary accounts, flagged", "falske alarmer: almindelige konti, markeret")],
      [s.missed, say("missed: launderers nobody flagged", "overset: hvidvaskere, ingen markerede")],
    ].map(([value, text]) => `<div><dt>${text}</dt><dd>${value}</dd></div>`).join("");
  }

  function drawRare() {
    const rate = FRAUD_RATES[cut.toFixed(2)], prior = 1 / rarity;
    const right = (rate.recall * prior) / (rate.recall * prior + rate.falseRate * (1 - prior));
    const hits = Math.round(right * 100);
    $("rare-out").textContent = formatNumber(rarity);
    $("rare").setAttribute("aria-valuetext", formatNumber(rarity));
    $("rare-sum").innerHTML = say(
      `Of 100 alerts, <strong>${hits ? "about " + hits : "fewer than 1"}</strong> would be laundering. The other ${hits ? 100 - hits : "99 or more"} are ordinary people and companies.`,
      `Af 100 alarmer ville <strong>${hits ? "cirka " + hits : "færre end 1"}</strong> være hvidvask. De andre ${hits ? 100 - hits : "99 eller flere"} er almindelige mennesker og virksomheder.`);
    $("rare-grid").setAttribute("aria-label", say(`100 alerts, of which ${hits} are laundering`, `100 alarmer, hvoraf ${hits} er hvidvask`));
    $("rare-grid").innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < hits ? "is-hit" : ""}"></i>`).join("");
  }

  function drawRules() {
    $("rules").innerHTML = Object.keys(RULE_TEXT).map((key) => {
      const rate = FRAUD_RULE_RATES[key];
      return `<article><h3>${tr(RULE_TEXT[key].name)}</h3><p>${tr(RULE_TEXT[key].how)}</p>
        <p class="rules__rate">${say(`Catches <strong>${percent(rate.recall)}</strong>, with ${formatNumber(rate.falsePerMonth, { minimumFractionDigits: 1 })} false alarms a month.`, `Fanger <strong>${percent(rate.recall)}</strong>, med ${formatNumber(rate.falsePerMonth, { minimumFractionDigits: 1 })} falske alarmer om måneden.`)}</p></article>`;
    }).join("") + `<p class="rules__base">${say("Averages over 1,000 simulated months, at a score of 0.50.", "Gennemsnit over 1.000 simulerede måneder ved en score på 0,50.")}</p>`;
  }

  // ---------- Playing ----------
  function choose(id) { chosen = id; drawQueue(); drawCase(); draw(); }
  function goTo(next) {
    const before = seenNow().length;
    hour = next;
    const seen = seenNow();
    if (seen.length !== before) {
      if (!seen.some((a) => a.account === chosen)) chosen = seen.length ? seen[0].account : null;
      drawQueue(); drawCase();
    }
    moveHead(); draw();
  }
  function tick(now) {
    if (!playing) return;
    if (onScreen && !document.hidden) goTo(Math.min(stopAt, hour + Math.min(60, now - lastFrame) * 0.018 * PACES[pace]));
    lastFrame = now;
    if (hour >= stopAt) setPlaying(false); else requestAnimationFrame(tick);
  }
  function setPlaying(on, until) {
    playing = on;
    stopAt = until || F.HOURS;
    drawButtons();
    if (!on) { describeNetwork(); return; }
    if (hour >= stopAt) goTo(0);
    lastFrame = performance.now();
    requestAnimationFrame(tick);
  }

  $("play").addEventListener("click", () => setPlaying(!playing));
  $("pace").addEventListener("click", () => { pace = (pace + 1) % PACES.length; drawButtons(); });
  $("scrub").addEventListener("input", (e) => { setPlaying(false); goTo(+e.target.value); });
  $("cut").addEventListener("input", (e) => { cut = +e.target.value; refresh(); });
  $("rare").addEventListener("input", (e) => { rarity = RARITY[+e.target.value]; drawRare(); drawCase(); });
  $("reseed").addEventListener("click", () => {
    newMonth(Math.floor(Math.random() * 1e6));
    hour = calm.matches ? F.HOURS : 0;
    refresh();
    if (!calm.matches) setPlaying(true);
  });
  $("queue").addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (button) { setPlaying(false); choose(+button.dataset.id); }
  });
  $("case").addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    decided.set(keyOf(shown.find((a) => a.account === chosen)), button.dataset.do);
    drawQueue(); drawCase(); drawVerdict();
  });
  $("verdict").addEventListener("click", (e) => { if (e.target.id === "reveal") { graded = true; drawQueue(); drawVerdict(); } });
  canvas.addEventListener("click", (e) => {
    const box = canvas.getBoundingClientRect();
    const near = seenNow().map((a) => {
      const [x, y] = placeOn(a.account, box.width, box.height);
      return [Math.hypot(x - (e.clientX - box.left), y - (e.clientY - box.top)), a.account];
    }).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 24) { setPlaying(false); choose(near[1]); }
  });
  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }).observe(canvas);
  new MutationObserver(() => { readColours(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("langchange", refresh);
  document.fonts.ready.then(draw);

  // ---------- Start ----------
  // Open just before the first example case closes its loop, and play
  // the last days so the visitor sees the money come home.
  readColours();
  newMonth(FIRST_SEED);
  const example = alerts.find((a) => a.account === FIRST_CASE);
  hour = example.hour + 3;
  chosen = FIRST_CASE;
  refresh();
  if (!calm.matches && !new URLSearchParams(location.search).has("still")) { hour = example.hour - 70; refresh(); chosen = FIRST_CASE; setPlaying(true, example.hour + 3); }
})();
