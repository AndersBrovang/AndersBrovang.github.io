// ---------------------------------------------------------------
// Finance page: the rotating valuation surface and the mortgage. The
// calculations are in finance-models.js, the older models in models.js.
// ---------------------------------------------------------------
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const kroner = (v) => formatNumber(v) + " kr.";
  const percent = (v, digits) => formatNumber(v, { maximumFractionDigits: digits || 0 }) + say("%", " %");
  const millions = (v) => formatNumber(v / 1e6, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + say(" million kr.", " mio. kr.");

  // ---------------------------------------------------------------
  // The surface: value for every pair of growth and discount rate
  // ---------------------------------------------------------------
  const CASH = 100000, G = [0, 10], R = [2, 14], STEP = 0.5;
  const canvas = $("surface"), pen = canvas.getContext("2d");
  let growth = 2, discount = 8, years = 10, terminal = true, turn = 3.55, colours = {};

  const valueAt = (g, r, extra) => Finance.dcfValue(Object.assign({ cashFlow: CASH, growth: g, discount: r, years, terminal }, extra));
  // Without a terminal value everything is far smaller, so the axis is too.
  const ceiling = () => (terminal ? 4e6 : Math.ceil(valueAt(G[1], R[0]).value / 5e5) * 5e5);

  // Values shoot up towards the line where growth equals the discount
  // rate. One over the value is close to a straight line there, so the
  // cut-off edge is found on that scale and comes out smooth.
  function clip(corners, top) {
    const kept = [];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length], inA = a.w >= 1 / top, inB = b.w >= 1 / top;
      if (inA) kept.push(a);
      if (inA !== inB) {
        const t = (1 / top - a.w) / (b.w - a.w);
        kept.push({ g: a.g + (b.g - a.g) * t, r: a.r + (b.r - a.r) * t, w: 1 / top });
      }
    });
    return kept;
  }

  function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function readColours() {
    const style = getComputedStyle(document.documentElement), get = (name) => style.getPropertyValue(name).trim();
    colours = { ink: get("--ink"), soft: get("--ink-soft"), line: get("--line"), paper: get("--paper"), low: hexToRgb(get("--surface-low")), high: hexToRgb(get("--surface-high")) };
  }

  function drawSurface() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!w) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    const top = ceiling(), small = w < 520;
    const size = Math.min(w * (small ? 0.265 : 0.285), h * 0.375), tilt = 0.55;
    const sin = Math.sin(turn), cos = Math.cos(turn), st = Math.sin(tilt), ct = Math.cos(tilt);
    // From growth, discount rate and value to a place on the screen.
    const place = (g, r, v) => {
      const x = ((g - G[0]) / (G[1] - G[0])) * 2 - 1, y = ((r - R[0]) / (R[1] - R[0])) * 2 - 1, z = (Math.min(v, top) / top) * 1.05;
      const across = x * cos - y * sin, away = x * sin + y * cos;
      const near = 5 / (5 + away * ct - z * st);
      return { x: w * 0.53 + across * size * near, y: h * 0.59 - (z * ct + away * st) * size * near, far: away };
    };
    const path = (points) => { pen.beginPath(); points.forEach((p, i) => (i ? pen.lineTo(p.x, p.y) : pen.moveTo(p.x, p.y))); };
    const text = (words, p, align) => { pen.textAlign = align || "center"; pen.fillText(words, p.x, p.y); };

    // Floor and its grid.
    pen.lineWidth = 1; pen.strokeStyle = colours.line;
    for (let g = G[0]; g <= G[1]; g += 2) { path([place(g, R[0], 0), place(g, R[1], 0)]); pen.stroke(); }
    for (let r = R[0]; r <= R[1]; r += 2) { path([place(G[0], r, 0), place(G[1], r, 0)]); pen.stroke(); }

    // Where growth is at least the discount rate there is no answer.
    if (terminal) {
      path([place(R[0], R[0], 0), place(G[1], G[1], 0), place(G[1], R[0], 0)]); pen.closePath();
      pen.save(); pen.clip(); pen.strokeStyle = colours.soft; pen.globalAlpha = 0.55;
      for (let k = R[0]; k < G[1]; k += 0.4) { path([place(k, R[0], 0), place(G[1], G[1] - k + R[0], 0)]); pen.stroke(); }
      pen.restore();
    }

    // Tiles, furthest first.
    const tiles = [];
    const corner = (g, r) => { const v = valueAt(g, r); return { g, r, w: terminal ? (v.possible ? 1 / v.value : (r - g) / 100 / CASH) : 1 / v.value }; };
    for (let g = G[0]; g < G[1]; g += STEP) {
      for (let r = R[0]; r < R[1]; r += STEP) {
        const shape = clip([corner(g, r), corner(g + STEP, r), corner(g + STEP, r + STEP), corner(g, r + STEP)], top);
        if (shape.length < 3) continue;
        const points = shape.map((c) => place(c.g, c.r, 1 / c.w));
        const level = shape.reduce((sum, c) => sum + 1 / c.w, 0) / shape.length / top;
        tiles.push({ points, level, far: points.reduce((sum, p) => sum + p.far, 0) / points.length });
      }
    }
    tiles.sort((a, b) => b.far - a.far);
    const spot = valueAt(growth, discount), marked = (spot.possible || !terminal) && spot.value <= top;
    const foot = place(growth, discount, 0), peak = place(growth, discount, spot.value);
    let stem = marked;
    tiles.forEach((tile) => {
      // The stem stands inside the surface, so it is drawn when the
      // tiles behind it are done.
      if (stem && tile.far <= foot.far) { stem = false; pen.strokeStyle = colours.ink; pen.lineWidth = 1.5; path([foot, peak]); pen.stroke(); }
      const t = Math.pow(Math.min(1, tile.level), 0.7);
      pen.fillStyle = `rgb(${colours.low.map((c, i) => Math.round(c + (colours.high[i] - c) * t)).join()})`;
      pen.strokeStyle = colours.paper; pen.lineWidth = 0.7;
      path(tile.points); pen.closePath(); pen.fill(); pen.stroke();
    });

    // The chosen point, always visible.
    if (marked) {
      pen.beginPath(); pen.arc(peak.x, peak.y, 8, 0, 2 * Math.PI);
      pen.fillStyle = colours.ink; pen.strokeStyle = colours.paper; pen.lineWidth = 3; pen.fill(); pen.stroke();
      pen.font = `600 ${small ? 13 : 16}px "IBM Plex Sans", sans-serif`; pen.textBaseline = "middle"; pen.lineWidth = 5; pen.lineJoin = "round";
      const words = millions(spot.value), right = peak.x < w * 0.62;
      pen.textAlign = right ? "left" : "right";
      pen.strokeText(words, peak.x + (right ? 16 : -16), peak.y - 14); pen.fillText(words, peak.x + (right ? 16 : -16), peak.y - 14);
    }

    // Axes go on the edges closest to the viewer.
    pen.fillStyle = colours.soft; pen.textBaseline = "middle"; pen.font = `${small ? 11 : 13}px "IBM Plex Sans", sans-serif`;
    const nearR = place(5, R[0], 0).y > place(5, R[1], 0).y ? R[0] : R[1], nearG = place(G[0], 8, 0).y > place(G[1], 8, 0).y ? G[0] : G[1];
    const beyond = (p, q, by) => { const d = Math.hypot(p.x - q.x, p.y - q.y) || 1; return { x: p.x + ((p.x - q.x) / d) * by, y: p.y + ((p.y - q.y) / d) * by }; };
    const farR = nearR === R[0] ? R[1] : R[0], farG = nearG === G[0] ? G[1] : G[0];
    for (let g = G[0]; g <= G[1]; g += small ? 4 : 2) text(percent(g), beyond(place(g, nearR, 0), place(g, farR, 0), small ? 13 : 18));
    for (let r = R[0]; r <= R[1]; r += small ? 4 : 2) text(percent(r), beyond(place(nearG, r, 0), place(farG, r, 0), small ? 15 : 22));
    // Titles grow away from the figure, so they never cover the numbers.
    const title = (words, p) => {
      const wide = pen.measureText(words).width, align = p.x > w / 2 + 30 ? "left" : p.x < w / 2 - 30 ? "right" : "center";
      const low = align === "left" ? 4 : align === "right" ? wide + 4 : wide / 2 + 4;
      text(words, { x: Math.max(low, Math.min(w - (align === "left" ? wide + 4 : align === "right" ? 4 : wide / 2 + 4), p.x)), y: Math.min(h - 10, p.y + (align === "center" ? 0 : 6)) }, align);
    };
    pen.fillStyle = colours.ink; pen.font = `500 ${small ? 12 : 14}px "IBM Plex Sans", sans-serif`;
    title(say("Growth a year", "Vækst om året"), beyond(place(5, nearR, 0), place(5, farR, 0), small ? 30 : 44));
    title(say("Discount rate", "Diskonteringsrente"), beyond(place(nearG, 8, 0), place(farG, 8, 0), small ? 30 : 44));

    // Height, on the corner furthest to the left.
    const posts = [[G[0], R[0]], [G[0], R[1]], [G[1], R[0]], [G[1], R[1]]].sort((a, b) => place(a[0], a[1], 0).x - place(b[0], b[1], 0).x)[0];
    pen.strokeStyle = colours.soft; pen.lineWidth = 1; path([place(posts[0], posts[1], 0), place(posts[0], posts[1], top)]); pen.stroke();
    pen.fillStyle = colours.soft; pen.font = `${small ? 11 : 13}px "IBM Plex Sans", sans-serif`;
    for (let k = 1; k <= 4; k++) { const p = place(posts[0], posts[1], (top * k) / 4); text(formatNumber((top * k) / 4e6, { maximumFractionDigits: 1 }) + say("m", " mio."), { x: p.x - 8, y: p.y }, "right"); }
  }

  function describeSurface() {
    const now = valueAt(growth, discount);
    $("s-growth-out").textContent = percent(growth, 1);
    $("s-discount-out").textContent = percent(discount, 1);
    $("s-years-out").textContent = years;
    const nothing = terminal && !now.possible;
    $("s-value").textContent = nothing ? say("No answer", "Intet svar") : millions(now.value);
    let words;
    if (nothing) {
      words = say(
        "When growth is as high as the discount rate, the cash flows never shrink in today's money, so their sum has no end. The formula breaks down, and the surface has a hole.",
        "Når væksten er lige så høj som diskonteringsrenten, bliver pengestrømmene aldrig mindre i dagens penge, så summen har ingen ende. Formlen bryder sammen, og fladen har et hul.");
    } else {
      const lower = valueAt(growth, discount - 1), lift = !terminal || lower.possible ? lower.value / now.value - 1 : null;
      words = (terminal ? say(
        `${percent((now.later / now.value) * 100)} of this comes after year ${years}, from years nobody has looked at. `,
        `${percent((now.later / now.value) * 100)} af det ligger efter år ${years}, i år som ingen har set nærmere på. `) : "") + (lift === null
        ? say("One point lower on the discount rate, and there is no answer at all.", "Ét procentpoint lavere diskonteringsrente, og der er slet intet svar.")
        : say(`One point lower on the discount rate adds ${percent(lift * 100)}.`, `Ét procentpoint lavere diskonteringsrente lægger ${percent(lift * 100)} til.`));
      if (now.value > ceiling()) words += say(" It is above the top of the chart.", " Det ligger over toppen af figuren.");
    }
    $("s-words").textContent = words;
    $("surface-text").textContent = say(
      `Surface of value over growth from 0 to 10% and discount rate from 2 to 14%. It rises steeply as the two come closer. At ${percent(growth, 1)} growth and ${percent(discount, 1)} discount: ${$("s-value").textContent}.`,
      `Flade af værdi over vækst fra 0 til 10 % og diskonteringsrente fra 2 til 14 %. Den stiger stejlt, når de to nærmer sig hinanden. Ved ${percent(growth, 1)} vækst og ${percent(discount, 1)} rente: ${$("s-value").textContent}.`);
  }
  let waiting = false;
  function redraw() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; describeSurface(); drawSurface(); });
  }

  const slide = (id, use) => $(id).addEventListener("input", (e) => { use(+e.target.value); redraw(); });
  slide("s-growth", (v) => { growth = v; });
  slide("s-discount", (v) => { discount = v; });
  slide("s-years", (v) => { years = v; });
  $("s-terminal").addEventListener("change", (e) => { terminal = e.target.checked; redraw(); });
  $("s-left").addEventListener("click", () => { turn += 0.3; redraw(); });
  $("s-right").addEventListener("click", () => { turn -= 0.3; redraw(); });
  let grip = null;
  canvas.addEventListener("pointerdown", (e) => { grip = { x: e.clientX, turn }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (grip) { turn = grip.turn - (e.clientX - grip.x) * 0.008; redraw(); } });
  ["pointerup", "pointercancel"].forEach((t) => canvas.addEventListener(t, () => { grip = null; }));

  // ---------------------------------------------------------------
  // The mortgage
  // ---------------------------------------------------------------
  const M = { need: 2000000, rate: 4, price: 98, contribution: 0.7, freeYears: 0, years: 30 };
  let year = 1;

  function drawMortgage() {
    const loan = Finance.mortgage(M), plain = Finance.mortgage(Object.assign({}, M, { freeYears: 0 }));
    $("m-need-out").textContent = kroner(M.need);
    $("m-rate-out").textContent = percent(M.rate, 2);
    $("m-price-out").textContent = formatNumber(M.price, { maximumFractionDigits: 1 });
    $("m-fee-out").textContent = percent(M.contribution, 2);
    $("m-free-out").textContent = M.freeYears;
    $("m-year-out").textContent = year;

    const W = 720, H = 300, base = 262, left = 0, slot = W / 30;
    const top = Math.max(...loan.byYear.map((r) => r.interest + r.fee + r.repaid));
    const tall = (v) => (v / top) * (base - 14);
    $("m-chart").innerHTML = loan.byYear.map((r) => {
      const x = left + (r.year - 1) * slot + 1.5, wide = slot - 3, a = tall(r.repaid), b = tall(r.interest), c = tall(r.fee);
      const gap = a > 0 ? 1.5 : 0, part = (kind, y, height) => (height > 0.2 ? `<rect class="${kind}" x="${x}" y="${y.toFixed(1)}" width="${wide}" height="${Math.max(0.4, height).toFixed(1)}"/>` : "");
      return `<g class="${r.year === year ? "is-open" : ""}">${part("m-repaid", base - a, a)}${part("m-interest", base - a - b, b - gap)}${part("m-fee", base - a - b - c, c - 1.5)}</g>`
        + (r.year % 5 === 0 || r.year === 1 ? `<text class="m-axis" x="${x + wide / 2}" y="${base + 20}" text-anchor="middle">${r.year}</text>` : "");
    }).join("") + `<line class="m-base" x1="0" x2="${W}" y1="${base}" y2="${base}"/>
      <path class="m-pointer" d="M${left + (year - 0.5) * slot} ${base + 27}l6 9h-12z"/>`;
    $("m-chart").setAttribute("viewBox", `0 0 ${W} ${H}`);

    const r = loan.byYear[year - 1];
    $("m-row").innerHTML = [
      ["m-repaid", say("Repayment", "Afdrag"), r.repaid],
      ["m-interest", say("Interest", "Rente"), r.interest],
      ["m-fee", say("Contribution", "Bidrag"), r.fee],
      ["", say("Still owed at year end", "Restgæld ved årets slutning"), r.balance],
    ].map(([kind, name, value]) => `<div><dt>${kind ? `<i class="${kind}"></i>` : ""}${name}</dt><dd>${kroner(value)}</dd></div>`).join("");

    const month = (q) => kroner(loan.quarterly[q] / 3);
    $("m-facts").innerHTML = [
      [month(0), say("a month to begin with, before tax", "om måneden til at begynde med, før skat")],
      [kroner(loan.debt), say("owed, to get the money you need", "i gæld for at få det beløb, du skal bruge")],
      [kroner(loan.cost), say("paid on top over 30 years", "betalt oveni over 30 år")],
    ].map(([value, name]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("");
    $("m-words").textContent = M.freeYears
      ? say(
        `Skipping repayments for ${M.freeYears} years makes the start ${kroner((plain.quarterly[0] - loan.quarterly[0]) / 3)} a month cheaper. Then the payment jumps to ${month(M.freeYears * 4)}, and the whole loan costs ${kroner(loan.cost - plain.cost)} more.`,
        `${M.freeYears} år uden afdrag gør starten ${kroner((plain.quarterly[0] - loan.quarterly[0]) / 3)} billigere om måneden. Derefter hopper ydelsen til ${month(M.freeYears * 4)}, og hele lånet koster ${kroner(loan.cost - plain.cost)} mere.`)
      : say(
        `In the first year ${percent((loan.byYear[0].repaid / (loan.byYear[0].repaid + loan.byYear[0].interest + loan.byYear[0].fee)) * 100)} of the payment buys down the debt. In the last year it is ${percent((loan.byYear[29].repaid / (loan.byYear[29].repaid + loan.byYear[29].interest + loan.byYear[29].fee)) * 100)}. Try adding years without repayments.`,
        `Det første år går ${percent((loan.byYear[0].repaid / (loan.byYear[0].repaid + loan.byYear[0].interest + loan.byYear[0].fee)) * 100)} af ydelsen til at nedbringe gælden. Det sidste år er det ${percent((loan.byYear[29].repaid / (loan.byYear[29].repaid + loan.byYear[29].interest + loan.byYear[29].fee)) * 100)}. Prøv at lægge år uden afdrag ind.`);
    $("m-chart").setAttribute("aria-label", say("Stacked bars of repayment, interest and contribution for each of 30 years. The figures for one year are listed below.", "Stablede søjler med afdrag, rente og bidrag for hvert af 30 år. Tallene for ét år står nedenunder."));
  }
  const set = (id, key) => $(id).addEventListener("input", (e) => { M[key] = +e.target.value; drawMortgage(); });
  set("m-need", "need"); set("m-rate", "rate"); set("m-price", "price"); set("m-fee-in", "contribution"); set("m-free", "freeYears");
  const pickYear = (y) => { year = Math.max(1, Math.min(30, y)); $("m-year").value = year; drawMortgage(); };
  $("m-year").addEventListener("input", (e) => pickYear(+e.target.value));
  $("m-chart").addEventListener("pointermove", (e) => {
    const box = $("m-chart").getBoundingClientRect(), y = Math.ceil(((e.clientX - box.left) / box.width) * 30);
    if (y !== year) pickYear(y);
  });

  // ---------- Start ----------
  new ResizeObserver(redraw).observe(canvas);
  new MutationObserver(() => { readColours(); redraw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("langchange", () => { redraw(); drawMortgage(); });
  document.fonts.ready.then(redraw);
  readColours(); describeSurface(); drawSurface(); drawMortgage();

  // One slow turn on arrival shows that the figure is three-dimensional.
  if (!calm.matches) {
    const goal = turn, begin = performance.now();
    const ease = (now) => {
      if (grip || turn !== turnNow) return;
      const t = Math.min(1, (now - begin) / 1600);
      turn = turnNow = goal + 0.75 * Math.pow(1 - t, 3);
      drawSurface();
      if (t < 1) requestAnimationFrame(ease);
    };
    let turnNow = turn;
    requestAnimationFrame(ease);
  }
})();
