// ---------------------------------------------------------------
// Live DCF model
//
// Each year's cash flow grows at `growth`, then gets discounted back
// to today at `discount`. Drawn as an inline SVG, no chart library.
// ---------------------------------------------------------------

const inKroner = (value) => formatNumber(value) + " kr.";
const inPercent = (value, digits) => formatNumber(value, { maximumFractionDigits: digits || 0 }) + say("%", " %");

function computeDcf({ cashFlow, growth, discount, years }) {
  const rows = [];
  let presentValue = 0;

  for (let year = 1; year <= years; year++) {
    const nominal = cashFlow * Math.pow(1 + growth / 100, year - 1);
    const discounted = nominal / Math.pow(1 + discount / 100, year);
    presentValue += discounted;
    rows.push({ year, nominal, discounted });
  }

  return { rows, presentValue };
}

function dcfChartMarkup(rows) {
  const width = 320;
  const height = 116;
  const baseline = height - 16; // leave room for the year labels
  const top = 6;
  const peak = Math.max(...rows.map((r) => r.nominal));
  const slot = width / rows.length;
  const nominalWidth = Math.min(slot * 0.62, 30);
  const valueWidth = nominalWidth * 0.56;

  const scale = (value) => ((value / peak) * (baseline - top)) || 0;

  return rows
    .map((row) => {
      const centre = slot * (row.year - 0.5);
      const nominalHeight = scale(row.nominal);
      const valueHeight = scale(row.discounted);

      return `
        <rect class="model__bar-nominal"
              x="${(centre - nominalWidth / 2).toFixed(2)}"
              y="${(baseline - nominalHeight).toFixed(2)}"
              width="${nominalWidth.toFixed(2)}"
              height="${nominalHeight.toFixed(2)}" rx="1.5"/>
        <rect class="model__bar-value"
              x="${(centre - valueWidth / 2).toFixed(2)}"
              y="${(baseline - valueHeight).toFixed(2)}"
              width="${valueWidth.toFixed(2)}"
              height="${valueHeight.toFixed(2)}" rx="1.5"/>
        <text class="model__axis" x="${centre.toFixed(2)}" y="${height - 4}"
              text-anchor="middle">${row.year}</text>`;
    })
    .join("") +
    `<line class="model__baseline" x1="0" y1="${baseline}" x2="${width}" y2="${baseline}"/>`;
}

// Seeded generator, so nudging a slider widens or narrows the same
// fan instead of reshuffling every path. "Resample" draws a new seed.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Box-Muller: two uniforms in, one normal draw out.
function normalDraw(random, mean, sd) {
  let u = 0;
  let v = 0;
  while (u === 0) u = random();
  while (v === 0) v = random();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function simulateDcf(assumptions, volatility, runs, seed) {
  const { cashFlow, growth, discount, years } = assumptions;
  const random = mulberry32(seed);
  const rate = 1 + discount / 100;
  const paths = [];
  const values = [];

  for (let run = 0; run < runs; run++) {
    const path = [cashFlow];
    let presentValue = cashFlow / rate;

    for (let year = 2; year <= years; year++) {
      const drawn = normalDraw(random, growth, volatility) / 100;
      // A year can wipe out most of the cash flow, but not flip its sign.
      const next = path[path.length - 1] * (1 + Math.max(drawn, -0.95));
      path.push(next);
      presentValue += next / Math.pow(rate, year);
    }

    paths.push(path);
    values.push(presentValue);
  }

  return { paths, values };
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const index = Math.min(
    sorted.length - 1,
    Math.max(0, Math.round((p / 100) * (sorted.length - 1)))
  );
  return sorted[index];
}

// The nearest 1, 2 or 5 times a power of ten, for readable axis steps.
function roundStep(raw) {
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  return [1, 2, 5, 10].find((n) => n * power >= raw * 0.999) * power;
}

function simChartMarkup(paths, values, years, width) {
  const height = 190;
  const baseline = height - 18;
  const top = 10;

  // Statistics use every run; only a sample gets drawn, to keep the
  // fan readable and the re-render cheap.
  const stride = Math.max(1, Math.ceil(paths.length / 100));
  const drawn = paths.filter((_, i) => i % stride === 0);

  // The axis fits the paths on screen. A runaway path may leave through
  // the top, so that it cannot flatten all the others.
  const all = drawn.flat().sort((a, b) => a - b);
  const high = Math.min(all[all.length - 1], percentile(all, 95) * 1.6);
  const step = roundStep((high - all[0]) / 3 || high / 3 || 1);
  const floor = Math.floor(all[0] / step) * step;
  const ceiling = Math.max(high, floor + step);
  const left = formatNumber(ceiling).length * 5.6 + 8; // room for the amounts
  const stepX = years > 1 ? (width - left) / (years - 1) : width - left;
  const toX = (i) => left + i * stepX;
  const toY = (value) => baseline - ((value - floor) / (ceiling - floor)) * (baseline - top);

  const pointsFor = (path) =>
    path.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(" ");
  const fan = drawn.map((path) => `<polyline class="sim__path" points="${pointsFor(path)}"/>`).join("");

  let grid = "";
  for (let v = floor; v <= ceiling + step * 0.01; v += step) {
    grid += `<line class="sim__baseline" x1="${left}" y1="${toY(v).toFixed(1)}" x2="${width}" y2="${toY(v).toFixed(1)}"/>
      <text class="sim__axis" x="${left - 8}" y="${(toY(v) + 3).toFixed(1)}" text-anchor="end">${formatNumber(v)}</text>`;
  }

  // Highlight a real path: the one whose present value is the median.
  const ranked = values
    .map((value, index) => ({ value, index }))
    .sort((a, b) => a.value - b.value);
  const medianPath = paths[ranked[Math.floor(ranked.length / 2)].index];

  const axis = Array.from({ length: years }, (_, i) => {
    const x = Math.min(toX(i), width - 8);
    return `<text class="sim__axis" x="${x.toFixed(1)}" y="${height - 4}"
             text-anchor="middle">${i + 1}</text>`;
  }).join("");

  return `
    <clipPath id="sim-clip"><rect x="0" y="0" width="${width}" height="${height}"/></clipPath>
    ${grid}
    <g clip-path="url(#sim-clip)">
      ${fan}
      <polyline class="sim__median" points="${pointsFor(medianPath)}"/>
    </g>
    ${axis}`;
}

function initModel() {
  const chart = document.getElementById("model-chart");
  if (!chart) return;

  const simChart = document.getElementById("sim-chart");

  const inputs = {
    cashFlow: document.getElementById("in-cf"),
    growth: document.getElementById("in-growth"),
    discount: document.getElementById("in-discount"),
    years: document.getElementById("in-years"),
    volatility: document.getElementById("in-vol"),
    runs: document.getElementById("in-runs"),
  };
  const outputs = {
    cashFlow: document.getElementById("out-cf"),
    growth: document.getElementById("out-growth"),
    discount: document.getElementById("out-discount"),
    years: document.getElementById("out-years"),
    volatility: document.getElementById("out-vol"),
    runs: document.getElementById("out-runs"),
    total: document.getElementById("out-npv"),
    label: document.getElementById("model-result-label"),
    p10: document.getElementById("sim-p10"),
    p50: document.getElementById("sim-p50"),
    p90: document.getElementById("sim-p90"),
  };

  let seed = 20260906;
  let queued = false;

  function render() {
    const assumptions = {
      cashFlow: Number(inputs.cashFlow.value),
      growth: Number(inputs.growth.value),
      discount: Number(inputs.discount.value),
      years: Number(inputs.years.value),
    };
    const volatility = Number(inputs.volatility.value);
    const runs = Number(inputs.runs.value);

    outputs.cashFlow.textContent = inKroner(assumptions.cashFlow);
    outputs.growth.textContent = inPercent(assumptions.growth);
    outputs.discount.textContent = inPercent(assumptions.discount);
    outputs.years.textContent = assumptions.years;
    outputs.volatility.textContent = "±" + inPercent(volatility);
    outputs.runs.textContent = formatNumber(runs);

    // Deterministic view.
    const { rows, presentValue } = computeDcf(assumptions);
    chart.innerHTML = dcfChartMarkup(rows);
    outputs.label.textContent =
      say(`Worth today, ${assumptions.years} years of cash flow`, `Værdi i dag af ${assumptions.years} års pengestrøm`);
    outputs.total.textContent = inKroner(presentValue);

    // Simulated view.
    const { paths, values } = simulateDcf(assumptions, volatility, runs, seed);
    // On a phone the drawing is as wide as the screen, so its labels
    // are not shrunk until nobody can read them.
    const width = Math.min(640, simChart.clientWidth || 640);
    simChart.setAttribute("viewBox", `0 0 ${width} 190`);
    simChart.innerHTML = simChartMarkup(paths, values, assumptions.years, width);

    const sorted = values.slice().sort((a, b) => a - b);
    outputs.p10.textContent = inKroner(percentile(sorted, 10));
    outputs.p50.textContent = inKroner(percentile(sorted, 50));
    outputs.p90.textContent = inKroner(percentile(sorted, 90));
  }

  // Dragging a slider fires continuously; only redraw once per frame.
  function update() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  }

  Object.values(inputs).forEach((input) =>
    input.addEventListener("input", update)
  );

  const resample = document.getElementById("sim-resample");
  if (resample) {
    resample.addEventListener("click", () => {
      seed = (Math.random() * 4294967296) >>> 0;
      render();
    });
  }

  document.addEventListener("langchange", render);
  window.addEventListener("resize", update);
  render();
}

// ---------------------------------------------------------------
// Beta as a regression slope
//
// Simulates asset returns from a market series with a known beta,
// then estimates that beta back out with ordinary least squares.
// Same estimator as the slr repository: beta = cov(x, y) / var(x).
// ---------------------------------------------------------------

const MARKET_SD = 4; // standard deviation of market returns, in %

function simulateReturns({ trueBeta, noise, observations }, seed) {
  const random = mulberry32(seed);
  const points = [];

  for (let i = 0; i < observations; i++) {
    const market = normalDraw(random, 0, MARKET_SD);
    // Asset return = beta * market + something only this asset does.
    const asset = trueBeta * market + normalDraw(random, 0, noise);
    points.push({ x: market, y: asset });
  }

  return points;
}

function fitOls(points) {
  const n = points.length;
  const meanX = points.reduce((a, p) => a + p.x, 0) / n;
  const meanY = points.reduce((a, p) => a + p.y, 0) / n;

  let sxy = 0;
  let sxx = 0;
  points.forEach((p) => {
    sxy += (p.x - meanX) * (p.y - meanY);
    sxx += (p.x - meanX) ** 2;
  });

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;

  let ssr = 0;
  let sst = 0;
  points.forEach((p) => {
    ssr += (p.y - (intercept + slope * p.x)) ** 2;
    sst += (p.y - meanY) ** 2;
  });

  // Standard error of the slope: how much this estimate would move
  // if you drew a different sample of the same size.
  const standardError = Math.sqrt(ssr / (n - 2) / sxx);

  return { slope, intercept, r2: 1 - ssr / sst, standardError };
}

function betaChartMarkup(points, fit, trueBeta, showResiduals) {
  const width = 640;
  const height = 300;
  const pad = 10;

  const spanX = Math.max(...points.map((p) => Math.abs(p.x))) * 1.08 || 1;
  const spanY = Math.max(...points.map((p) => Math.abs(p.y))) * 1.08 || 1;

  const toX = (v) => width / 2 + (v / spanX) * (width / 2 - pad);
  const toY = (v) => height / 2 - (v / spanY) * (height / 2 - pad);

  const lineAt = (b, a = 0) => {
    const x1 = -spanX;
    const x2 = spanX;
    return `x1="${toX(x1).toFixed(1)}" y1="${toY(a + b * x1).toFixed(1)}"
            x2="${toX(x2).toFixed(1)}" y2="${toY(a + b * x2).toFixed(1)}"`;
  };

  const residuals = showResiduals
    ? points
        .map((p) => {
          const fitted = fit.intercept + fit.slope * p.x;
          return `<line class="beta__residual" x1="${toX(p.x).toFixed(1)}"
                  y1="${toY(p.y).toFixed(1)}" x2="${toX(p.x).toFixed(1)}"
                  y2="${toY(fitted).toFixed(1)}"/>`;
        })
        .join("")
    : "";

  const dots = points
    .map(
      (p) =>
        `<circle class="beta__point" cx="${toX(p.x).toFixed(1)}" cy="${toY(p.y).toFixed(1)}" r="2.6"/>`
    )
    .join("");

  return `
    <line class="beta__axis" x1="0" y1="${height / 2}" x2="${width}" y2="${height / 2}"/>
    <line class="beta__axis" x1="${width / 2}" y1="0" x2="${width / 2}" y2="${height}"/>
    ${residuals}
    ${dots}
    <line class="beta__true" ${lineAt(trueBeta)}/>
    <line class="beta__fit" ${lineAt(fit.slope, fit.intercept)}/>`;
}

function initBetaModel() {
  const chart = document.getElementById("beta-chart");
  if (!chart) return;

  const inputs = {
    trueBeta: document.getElementById("in-beta"),
    noise: document.getElementById("in-noise"),
    observations: document.getElementById("in-obs"),
  };
  const residualsBox = document.getElementById("beta-residuals");
  const outputs = {
    trueBeta: document.getElementById("out-beta"),
    noise: document.getElementById("out-noise"),
    observations: document.getElementById("out-obs"),
    estimate: document.getElementById("beta-hat"),
    interval: document.getElementById("beta-interval"),
    r2: document.getElementById("beta-r2"),
    truth: document.getElementById("beta-truth"),
  };

  let seed = 7723109;
  let queued = false;

  function render() {
    const assumptions = {
      trueBeta: Number(inputs.trueBeta.value),
      noise: Number(inputs.noise.value),
      observations: Number(inputs.observations.value),
    };

    outputs.trueBeta.textContent = formatNumber(assumptions.trueBeta, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    outputs.noise.textContent = "±" + inPercent(assumptions.noise, 1);
    outputs.observations.textContent = assumptions.observations;

    const points = simulateReturns(assumptions, seed);
    const fit = fitOls(points);

    chart.innerHTML = betaChartMarkup(
      points,
      fit,
      assumptions.trueBeta,
      residualsBox.checked
    );

    const margin = 1.96 * fit.standardError;
    outputs.estimate.textContent = formatNumber(fit.slope, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    outputs.interval.textContent =
      formatNumber(fit.slope - margin, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + say(" to ", " til ") + formatNumber(fit.slope + margin, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    outputs.r2.textContent = formatNumber(fit.r2, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    outputs.truth.textContent = formatNumber(assumptions.trueBeta, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function update() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  }

  Object.values(inputs).forEach((input) =>
    input.addEventListener("input", update)
  );
  residualsBox.addEventListener("change", render);

  const resample = document.getElementById("beta-resample");
  if (resample) {
    resample.addEventListener("click", () => {
      seed = (Math.random() * 4294967296) >>> 0;
      render();
    });
  }

  document.addEventListener("langchange", render);
  render();
}

// ---------------------------------------------------------------

initModel();
initBetaModel();
