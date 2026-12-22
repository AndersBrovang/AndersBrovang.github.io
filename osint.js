// ---------------------------------------------------------------
// OSINT page: tracing a story, matching keywords, reading a photo and
// rating a source. The examples are in osint-content.js.
// ---------------------------------------------------------------
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const tr = (pair) => say(pair[0], pair[1]);
  // Metadata comes from files strangers made, so it is never trusted as HTML.
  const safe = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // ---------- Five articles, one source ----------
  const traced = new Set();
  const rootOf = (id) => {
    if (id === "agency" || !traced.has(id)) return id;
    return rootOf(STORY.find((s) => s.id === id).from);
  };

  function drawTrace() {
    const roots = new Set(STORY.map((s) => rootOf(s.id))).size, done = traced.size === STORY.length;
    $("trace-count").innerHTML = done
      ? say("<strong>1</strong> source, repeated five times", "<strong>1</strong> kilde, gentaget fem gange")
      : say(`<strong>${roots}</strong> ${roots === 1 ? "source" : "sources"}, as far as you know`, `<strong>${roots}</strong> ${roots === 1 ? "kilde" : "kilder"}, så vidt du ved`);
    $("trace-all").textContent = done ? say("Start over", "Start forfra") : say("Trace them all", "Spor dem alle");
    const held = document.activeElement && document.activeElement.dataset.trace;
    $("trace-list").innerHTML = STORY.map((s) => `<li class="${traced.has(s.id) ? "is-traced" : ""}" data-id="${s.id}">
      <div><span class="trace__paper">${s.paper}</span><span class="trace__title" lang="${s.lang}">${s.title}</span>
      ${traced.has(s.id) ? `<span class="trace__clue">${tr(s.clue)}</span>` : ""}</div>
      ${traced.has(s.id) ? "" : `<button type="button" class="btn" data-trace="${s.id}" aria-label="${say("Trace", "Spor")}: ${s.paper}">${say("Trace", "Spor")}</button>`}</li>`).join("");
    if (held) { const next = $("trace-list").querySelector("button") || $("trace-all"); next.focus(); }
    $("trace-origin").classList.toggle("is-known", STORY.some((s) => rootOf(s.id) === "agency"));
    drawLines();
  }

  function drawLines(fresh) {
    const field = $("trace-field").getBoundingClientRect(), svg = $("trace-lines");
    svg.setAttribute("viewBox", `0 0 ${field.width} ${field.height}`);
    const edge = (id) => { const r = $("trace-list").querySelector(`[data-id="${id}"]`).getBoundingClientRect(); return [r.right - field.left, r.top - field.top + r.height / 2]; };
    const o = $("trace-origin").getBoundingClientRect(), stacked = o.top >= $("trace-list").getBoundingClientRect().bottom - 4;
    const goal = [o.left - field.left, o.top - field.top + o.height / 2];
    svg.innerHTML = STORY.filter((s) => traced.has(s.id)).map((s) => {
      const [x, y] = edge(s.id);
      let d;
      if (s.from === "agency" && !stacked) d = `M${x} ${y}C${x + (goal[0] - x) * 0.55} ${y} ${goal[0] - (goal[0] - x) * 0.55} ${goal[1]} ${goal[0]} ${goal[1]}`;
      else if (s.from === "agency") { const end = o.top - field.top; d = `M${x} ${y}C${x + 34} ${y} ${x + 34} ${end - 50} ${Math.min(x - 24, o.right - field.left - 24)} ${end}`; }
      else { const [x2, y2] = edge(s.from), out = stacked ? 18 : 70; d = `M${x} ${y}C${x + out} ${y} ${x2 + out} ${y2} ${x2} ${y2}`; }
      return `<path d="${d}" pathLength="1" class="${s.id === fresh ? "is-new" : ""}"/><circle cx="${x}" cy="${y}" r="4"/>`;
    }).join("");
  }

  $("trace-list").addEventListener("click", (e) => {
    const id = e.target.dataset.trace;
    if (id) { traced.add(id); drawTrace(); drawLines(id); }
  });
  $("trace-all").addEventListener("click", () => {
    if (traced.size === STORY.length) { traced.clear(); drawTrace(); return; }
    STORY.forEach((s) => traced.add(s.id));
    drawTrace();
  });
  new ResizeObserver(() => drawLines()).observe($("trace-field"));

  // ---------- Keywords ----------
  const TRIES = [
    ["sanktion*", ["sanktion*"]],
    ["*sanktion*", ["*sanktion*"]],
    ["sanction*", ["sanction*"]],
    ["all", SANCTIONS_KEYWORDS],
  ];
  function drawMatch() {
    const keywords = $("keyword").value.split(",").map((k) => k.trim()).filter(Topics.isUsable);
    let right = 0, wrong = 0;
    $("match-try").innerHTML = TRIES.map(([name, list], i) => `<button type="button" class="btn${name === "all" ? "" : " mono"}" data-try="${i}">${name === "all" ? say("All of newsmon's sanctions keywords", "Alle newsmons søgeord om sanktioner") : list[0]}</button>`).join("");
    $("match-list").innerHTML = HEADLINES.map((h) => {
      const hits = Topics.matchingKeywords(keywords, h.text), hit = hits.length > 0;
      if (hit) { if (h.fits) right += 1; else wrong += 1; }
      const span = hit && Topics.matchSpan(hits[0], h.text);
      const text = span ? `${h.text.slice(0, span[0])}<mark>${h.text.slice(span[0], span[1])}</mark>${h.text.slice(span[1])}` : h.text;
      const note = hit
        ? h.fits ? say(`Found by <code>${safe(hits[0])}</code>`, `Fundet af <code>${safe(hits[0])}</code>`) : say(`Found by <code>${safe(hits[0])}</code>, but about something else`, `Fundet af <code>${safe(hits[0])}</code>, men handler om noget andet`)
        : h.fits ? say("Missed", "Overset") : "";
      return `<li class="${hit ? (h.fits ? "is-right" : "is-wrong") : h.fits ? "is-missed" : "is-quiet"}"><span lang="${h.lang}">${text}</span>${note ? `<small>${note}</small>` : ""}</li>`;
    }).join("");
    const relevant = HEADLINES.filter((h) => h.fits).length;
    $("match-score").innerHTML = [
      [say(`${right} of ${relevant}`, `${right} af ${relevant}`), say("relevant headlines found", "relevante overskrifter fundet")],
      [wrong, say("false hits", "falske træf")],
    ].map(([v, t]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("");
  }
  $("keyword").addEventListener("input", drawMatch);
  $("match-try").addEventListener("click", (e) => {
    const i = e.target.closest("button") && e.target.closest("button").dataset.try;
    if (i === undefined || i === null) return;
    $("keyword").value = TRIES[i][1].join(", ");
    drawMatch();
    $("match-try").querySelector(`[data-try="${i}"]`).focus();
  });

  // ---------- Photo ----------
  let photo = { example: true, name: "warehouse.jpg", found: null, problem: null }, address = null;

  function readableTime(text) {
    const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(text || "");
    if (!m) return safe(text);
    const date = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]));
    return new Intl.DateTimeFormat(isDanish() ? "da-DK" : "en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }).format(date);
  }
  function position(lat, lon) {
    const one = (v, plus, minus) => formatNumber(Math.abs(v), { minimumFractionDigits: 4, maximumFractionDigits: 4 }) + "° " + (v < 0 ? minus : plus);
    return `${one(lat, say("N", "N"), say("S", "S"))}, ${one(lon, say("E", "Ø"), say("W", "V"))}`;
  }
  function drawPhoto() {
    const host = $("photo-facts"), f = photo.found;
    $("photo-img").alt = photo.example ? say("Drawing of a warehouse with a forklift outside", "Tegning af et lager med en gaffeltruck udenfor") : say("The photo you chose", "Fotoet, du valgte");
    $("photo-reset").hidden = photo.example;
    if (photo.problem) { host.innerHTML = `<p class="photo__none">${tr(photo.problem)}</p>`; return; }
    if (!f) {
      host.innerHTML = `<h3>${say("No metadata found", "Ingen metadata fundet")}</h3><p>${say(
        "That is normal, and proves nothing. Social media and chat apps remove it when a photo is uploaded. The absence says how the file travelled, not whether the picture is genuine.",
        "Det er normalt og beviser intet. Sociale medier og beskedtjenester fjerner det, når et foto uploades. Fraværet siger noget om filens rejse, ikke om billedet er ægte.")}</p>`;
      return;
    }
    const camera = [f.make, f.model].filter(Boolean).join(" "), rows = [];
    const add = (name, value, note) => rows.push(`<tr><th scope="row">${name}</th><td>${value}${note ? `<small>${note}</small>` : ""}</td></tr>`);
    const ex = photo.example;
    if (f.taken) add(say("Taken", "Taget"), readableTime(f.taken), ex ? say("Two years before the claimed opening", "To år før den påståede åbning") : say("By the camera's own clock, which can be wrong", "Efter kameraets eget ur, som kan gå forkert"));
    if (f.changed && f.changed !== f.taken) add(say("Last saved", "Sidst gemt"), readableTime(f.changed), ex ? say("Saved again shortly before it was posted", "Gemt igen, kort før det blev lagt op") : "");
    if (f.software) add(say("Software", "Program"), safe(f.software), ex ? say("Opened in an editing program", "Åbnet i et redigeringsprogram") : "");
    if (camera) add(say("Camera", "Kamera"), safe(camera), "");
    if (f.lens) add(say("Lens", "Objektiv"), safe(f.lens), "");
    if (f.artist) add(say("Photographer", "Fotograf"), safe(f.artist), "");
    if (f.copyright) add("Copyright", safe(f.copyright), "");
    if (f.latitude !== undefined) add(say("Position", "Position"), `<span class="mono">${position(f.latitude, f.longitude)}</span>`, ex ? say("In the Baltic Sea, where there are no warehouses", "I Østersøen, hvor der ikke er nogen lagre") : say("Anyone who gets the original file can read this", "Alle, der får den originale fil, kan læse det"));
    host.innerHTML = `<h3>${ex ? say("The file tells another story", "Filen fortæller en anden historie") : say("What the file says", "Hvad filen siger")}</h3>
      <table class="photo__table"><tbody>${rows.join("")}</tbody></table>
      <p>${ex
        ? say("The date does not fit the claim. But the position is at sea, so the file is not to be trusted either. Anyone can edit metadata, which makes it a lead to follow, not proof.", "Datoen passer ikke til påstanden. Men positionen ligger til havs, så filen kan man heller ikke stole blindt på. Alle kan redigere metadata, og derfor er det et spor at følge, ikke et bevis.")
        : say("Anyone can edit metadata. Treat it as a lead to check, not as proof.", "Alle kan redigere metadata. Brug det som et spor at tjekke, ikke som bevis.")}</p>`;
  }
  async function openPhoto(file) {
    if (address) { URL.revokeObjectURL(address); address = null; }
    const buffer = await file.arrayBuffer(), start = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength));
    if (start[0] !== 0xff || start[1] !== 0xd8) {
      photo = { example: false, name: file.name, found: null, problem: ["This only reads JPEG photos. iPhone photos in HEIC format can be exported as JPEG first.", "Den læser kun fotos i JPEG. iPhone-fotos i HEIC-format kan eksporteres som JPEG først."] };
    } else {
      photo = { example: false, name: file.name, found: Exif.readExif(buffer), problem: null };
      address = URL.createObjectURL(file);
      $("photo-img").src = address;
    }
    drawPhoto();
  }
  $("photo-file").addEventListener("change", (e) => { if (e.target.files[0]) openPhoto(e.target.files[0]); e.target.value = ""; });
  const drop = $("photo-drop");
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
  drop.addEventListener("drop", (e) => { if (e.dataTransfer.files[0]) openPhoto(e.dataTransfer.files[0]); });
  $("photo-reset").addEventListener("click", loadExample);
  // Drawing the picture on a canvas keeps the pixels and drops the notes.
  $("photo-clean").addEventListener("click", () => {
    const img = $("photo-img"), canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.getContext("2d").drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      const link = document.createElement("a"), url = URL.createObjectURL(blob);
      link.href = url; link.download = photo.name.replace(/\.[^.]*$/, "") + "-clean.jpg"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/jpeg", 0.92);
  });
  async function loadExample() {
    photo = { example: true, name: "warehouse.jpg", found: null, problem: null };
    $("photo-img").src = "warehouse.jpg";
    try {
      photo.found = Exif.readExif(await (await fetch("warehouse.jpg")).arrayBuffer());
    } catch (e) {
      photo.problem = ["The example could not be loaded. Your own photo still works.", "Eksemplet kunne ikke hentes. Dit eget foto virker stadig."];
    }
    drawPhoto();
  }

  // ---------- Admiralty grid ----------
  let cell = "B4";
  function drawGrid() {
    const letters = Object.keys(RELIABILITY), numbers = Object.keys(CREDIBILITY);
    const held = document.activeElement && document.activeElement.dataset.cell;
    // Darker means more weight, using the same scale as the fraud lab.
    const letterWeight = { A: 1, B: 0.8, C: 0.6, D: 0.3, E: 0.1, F: 0 }, numberWeight = { 1: 1, 2: 0.8, 3: 0.6, 4: 0.3, 5: 0.1, 6: 0 };
    $("admiralty").innerHTML = `<caption class="visually-hidden">${say("Source reliability by claim credibility", "Kildens pålidelighed mod påstandens troværdighed")}</caption>
      <thead><tr><td></td>${numbers.map((n) => `<th scope="col"><span class="mono">${n}</span><small>${tr(CREDIBILITY[n])}</small></th>`).join("")}</tr></thead>
      <tbody>${letters.map((l) => `<tr><th scope="row"><span class="mono">${l}</span><small>${tr(RELIABILITY[l])}</small></th>${numbers.map((n) => {
        const weight = letterWeight[l] * numberWeight[n];
        return `<td><button type="button" data-cell="${l}${n}" aria-pressed="${cell === l + n}" class="mono${weight > 0.7 ? " is-heavy" : ""}" style="--w:${(weight > 0.7 ? 88 + weight * 12 : 4 + weight * 80).toFixed(0)}%">${l}${n}</button></td>`;
      }).join("")}</tr>`).join("")}</tbody>`;
    const note = GRADE_NOTES.find((g) => g.cells.test(cell));
    $("admiralty-note").innerHTML = `<h3><span class="mono">${cell}</span></h3>
      <p>${say("Source", "Kilde")}: ${tr(RELIABILITY[cell[0]]).toLowerCase()}.<br>${say("Claim", "Påstand")}: ${tr(CREDIBILITY[cell[1]]).toLowerCase()}.</p>
      <p>${tr(note.text)}</p>
      <p class="admiralty__scale">${say("A darker cell carries more weight in the fraud lab. That scale is my own choice, not part of the system.", "Et mørkere felt vejer tungere i Fraud lab. Den skala er mit eget valg og ikke en del af systemet.")}</p>`;
    if (held) $("admiralty").querySelector(`[data-cell="${held}"]`).focus();
  }
  $("admiralty").addEventListener("click", (e) => { if (e.target.dataset.cell) { cell = e.target.dataset.cell; drawGrid(); } });
  $("admiralty").addEventListener("keydown", (e) => {
    const at = e.target.dataset.cell, step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (!at || !step) return;
    const letter = "ABCDEF"["ABCDEF".indexOf(at[0]) + step[0]], number = +at[1] + step[1];
    const next = letter && $("admiralty").querySelector(`[data-cell="${letter}${number}"]`);
    if (next) { e.preventDefault(); next.focus(); }
  });

  function drawAll() { drawTrace(); drawMatch(); drawPhoto(); drawGrid(); }
  document.addEventListener("langchange", drawAll);
  document.fonts.ready.then(() => drawLines());
  drawAll();
  loadExample();
})();
