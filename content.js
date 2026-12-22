// ---------------------------------------------------------------
// EDIT THIS DATA to change the CV, the projects and the skills.
// Everything below it renders straight from these arrays. A text that
// differs between the languages is written as [English, Danish].
// ---------------------------------------------------------------

const SKILLS = [
  { name: "Python", note: ["pandas, data cleaning and reconciliation", "pandas, datarensning og afstemning"] },
  { name: "Excel", note: ["formulas, pivot tables, audits", "formler, pivottabeller, kontroller"] },
  { name: ["Data analysis", "Dataanalyse"], note: ["reconciliation, QA checks", "afstemning, kvalitetstjek"] },
  { name: ["Risk management", "Risikostyring"], note: ["procurement risk, safety checks", "indkøbsrisiko, sikkerhedstjek"] },
];

const EXPERIENCE = [
  {
    period: ["2026 to present", "2026 til nu"],
    title: ["Student Assistant (Temporary), Capital Region of Denmark", "Studentermedhjælper (midlertidig), Region Hovedstaden"],
    bullets: [
      ["Responsible for quality assurance and preparation of a procurement list exceeding DKK 40 million, including risk management and safety checks on equipment.",
       "Ansvarlig for kvalitetssikring og klargøring af en indkøbsliste på over 40 mio. kr., herunder risikostyring og sikkerhedstjek af udstyr."],
      ["Participated in data extraction and systematic data cleaning and structuring in Python and Excel, with a focus on data quality prior to analysis.",
       "Deltog i dataudtræk og systematisk rensning og strukturering af data i Python og Excel med fokus på datakvalitet forud for analyse."],
      ["Developed a data-driven dashboard in Python that gave management a consolidated overview of key metrics and supported decision-making.",
       "Udviklede et datadrevet dashboard i Python, der gav ledelsen et samlet overblik over nøgletal og støttede beslutninger."],
    ],
  },
];

const EDUCATION = [
  {
    period: ["2025 to 2028", "2025 til 2028"],
    title: ["BSc Computer Science & Economics", "BSc i Datalogi-Økonomi"],
    desc: ["University of Copenhagen.", "Københavns Universitet."],
    coursesLabel: ["Selected coursework", "Udvalgte fag"],
    // Each link goes to the KU course description.
    courses: [
      { name: ["Programming and Problem Solving", "Programmering og Problemløsning"], url: "https://kurser.ku.dk/course/ndab15009u/2025-2026" },
      { name: ["Discrete Mathematics and Algorithms", "Diskret Matematik og Algoritmer"], url: "https://kurser.ku.dk/course/ndab23002u/2025-2026" },
      { name: ["Linear Algebra", "Lineær Algebra"], url: "https://kurser.ku.dk/course/nmab15002u/2025-2026" },
      { name: ["Basic Statistics and Probability Theory", "Grundlæggende Statistik og Sandsynlighedsteori"], url: "https://kurser.ku.dk/course/ndab19003u/2025-2026" },
      { name: ["Microeconomics A", "Mikroøkonomi A"], url: "https://kurser.ku.dk/course/ndab19004u/2025-2026" },
      { name: ["Econometrics A", "Økonometri A"], url: "https://kurser.ku.dk/course/ndab20005u/2026-2027" },
      { name: ["Numerical Methods", "Numeriske Metoder"], url: "https://kurser.ku.dk/course/ndab22009u/2026-2027" },
    ],
  },
  {
    period: ["2022 to 2025", "2022 til 2025"],
    title: ["Biology, Mathematics & Business Economics", "Biologi, Matematik og Virksomhedsøkonomi"],
    desc: '<span lang="da">Frederiksborg Gymnasium og HF</span>.',
  },
];

// `group` decides which section of the finance page a project lands in.
// The CV page ignores it and just takes the first few.
const PROJECTS = [
  {
    group: "osint",
    title: "newsmon",
    tag: "OSINT",
    desc: ["A command line tool for open-source intelligence. It collects news feeds and writes a digest by topic, where every item shows its source and how reliable that source usually is.",
      "Et kommandolinjeværktøj til open-source intelligence. Det henter nyhedsfeeds og skriver et overblik efter emne, hvor alt viser sin kilde, og hvor pålidelig den normalt er."],
    link: "https://github.com/AndersBrovang/newsmon",
  },
  {
    group: "finance",
    title: "Portfolio Management Dashboard",
    tag: "CAPM",
    desc: ["Builds an equal-weighted portfolio from a list of 40 large US companies and compares its risk and return with the S&P 500.",
      "Bygger en ligevægtet portefølje ud fra en liste med 40 store amerikanske selskaber og sammenligner risiko og afkast med S&P 500."],
    link: "https://github.com/AndersBrovang/portfolio-project",
    detail: {
      stack: ["Python", "Streamlit", "yfinance", "pandas", "NumPy", "Plotly"],
      points: [
        ["Calculates beta, CAPM return, Jensen's alpha, Sharpe and Sortino from daily prices.",
         "Beregner beta, CAPM-afkast, Jensens alfa, Sharpe og Sortino ud fra daglige kurser."],
        ["R² sits next to every beta, because a beta says little if the market explains almost nothing.",
         "R² står ved siden af hver beta, for en beta siger ikke meget, hvis markedet næsten intet forklarer."],
        ["Known weakness: the list only has companies that are large today, and past returns stand in for future ones.",
         "Kendt svaghed: listen har kun selskaber, der er store i dag, og tidligere afkast bruges som skøn for fremtidige."],
      ],
    },
  },
  {
    group: "finance",
    title: "Financial Modelling Dashboard",
    tag: "Streamlit",
    desc: ["Three models in one app: loan amortisation, DCF valuation and three linked financial statements. Runs on typed assumptions or an uploaded file.",
      "Tre modeller i én app: afdragsplan for lån, DCF-værdiansættelse og tre sammenkoblede regnskaber. Kører på indtastede antagelser eller en uploadet fil."],
    link: "https://github.com/AndersBrovang/financial-modelling-dashboard",
    detail: {
      stack: ["Python", "Streamlit", "pandas", "numpy-financial", "openpyxl"],
      points: [
        ["DCF: warns and leaves out the terminal value when growth is as high as the discount rate.",
         "DCF: advarer og udelader terminalværdien, når væksten er lige så høj som diskonteringsrenten."],
        ["Three statements: checks every year that the balance sheet balances.",
         "Tre regnskaber: kontrollerer hvert år, at balancen stemmer."],
        ["In an uploaded CSV or Excel file, every row becomes a scenario.",
         "I en uploadet CSV- eller Excel-fil bliver hver række til et scenarie."],
      ],
    },
  },
  {
    group: "finance",
    title: "Stock EDA Dashboard",
    tag: "yfinance",
    desc: ["Shows any ticker from Yahoo Finance as a candlestick chart, a histogram of daily returns and a table to export.",
      "Viser en valgfri aktie fra Yahoo Finance som candlestick-graf, histogram over daglige afkast og en tabel til eksport."],
    link: "https://github.com/AndersBrovang/Aktie-Dashboard",
    detail: {
      stack: ["Python", "Streamlit", "yfinance", "pandas", "Plotly"],
      points: [
        ["Calculates 20 and 50-day moving averages. The chart shows the 20-day one.",
         "Beregner 20- og 50-dages glidende gennemsnit. Grafen viser det på 20 dage."],
        ["The annual Sharpe ratio uses a risk-free rate the user sets.",
         "Den årlige Sharpe-ratio bruger en risikofri rente, som brugeren vælger."],
        ["The interface is in Danish.",
         "Brugerfladen er på dansk."],
      ],
    },
  },
  {
    group: "numerical",
    title: ["Simple Linear Regression", "Simpel lineær regression"],
    tag: "NumPy",
    desc: ["Fits a line in two independent ways, so the answers can be checked against each other.",
      "Finder en linje på to uafhængige måder, så svarene kan kontrolleres mod hinanden."],
    link: "https://github.com/AndersBrovang/slr",
    detail: {
      stack: ["Python", "NumPy"],
      points: [
        ["By hand: β₁ = cov(x, y) / var(x) and β₀ = ȳ - β₁x̄.",
         "I hånden: β₁ = cov(x, y) / var(x) og β₀ = ȳ - β₁x̄."],
        ["With matrices: β = (X'X)⁻¹X'y, which also works with more variables.",
         "Med matricer: β = (X'X)⁻¹X'y, som også virker med flere variable."],
        ["R² is computed as 1 - SSR/SST, without a library function.",
         "R² beregnes som 1 - SSR/SST uden en færdig funktion."],
      ],
    },
  },
  {
    group: "numerical",
    title: ["LU Decomposition", "LU-faktorisering"],
    tag: "NumPy",
    desc: ["Splits a square matrix into a lower and an upper triangular one, with Gaussian elimination and partial pivoting.",
      "Deler en kvadratisk matrix i en nedre og en øvre trekantsmatrix med Gauss-elimination og delvis pivotering."],
    link: "https://github.com/AndersBrovang/LU-decomposition",
    detail: {
      stack: ["Python", "NumPy"],
      points: [
        ["Every number below the diagonal in L is the factor used to eliminate that position.",
         "Hvert tal under diagonalen i L er den faktor, der fjernede tallet på den plads."],
        ["Pivoting picks the largest number in the column, because dividing by one near zero magnifies rounding errors.",
         "Pivotering vælger det største tal i kolonnen, for division med et tal tæt på nul forstørrer afrundingsfejl."],
      ],
    },
  },
  {
    group: "numerical",
    title: "Catastrophic Cancellation",
    tag: "Python",
    desc: ["Shows how subtracting two nearly equal numbers destroys precision, and how a rewrite avoids it.",
      "Viser, hvordan præcisionen forsvinder, når to næsten ens tal trækkes fra hinanden, og hvordan en omskrivning undgår det."],
    link: "https://github.com/AndersBrovang/catastrophic-cancellation",
    detail: {
      stack: ["Python"],
      points: [
        ["The rewrite: √(x+1) - √x = 1 / (√(x+1) + √x). Equal on paper, but only one survives in a computer.",
         "Omskrivningen: √(x+1) - √x = 1 / (√(x+1) + √x). Ens på papiret, men kun den ene overlever i en computer."],
        ["Compared at x = 10⁶, 10⁸, 10¹⁰ and 10¹².",
         "Sammenlignet for x = 10⁶, 10⁸, 10¹⁰ og 10¹²."],
      ],
    },
  },
];

// The skills page. Every claim points at something a reader can go
// and check, rather than a number I assigned myself.
const SKILL_GROUPS = [
  {
    name: ["Languages", "Programmering"],
    skills: [
      {
        name: "Python",
        summary: ["My main language, at work and for every tool I build outside it.",
          "Mit hovedsprog, både på arbejdet og til alle de værktøjer, jeg bygger ved siden af."],
        evidence: [
          { label: "newsmon", url: "https://github.com/AndersBrovang/newsmon" },
          { label: "Portfolio Management Dashboard", url: "https://github.com/AndersBrovang/portfolio-project" },
          { label: "Financial Modelling Dashboard", url: "https://github.com/AndersBrovang/financial-modelling-dashboard" },
          { label: "Stock EDA Dashboard", url: "https://github.com/AndersBrovang/Aktie-Dashboard" },
          { label: ["Simple Linear Regression", "Simpel lineær regression"], url: "https://github.com/AndersBrovang/slr" },
        ],
      },
    ],
  },
  {
    name: ["Data and analysis", "Data og analyse"],
    skills: [
      {
        name: "pandas",
        summary: ["Moving averages, daily returns and data cleaning.",
          "Glidende gennemsnit, daglige afkast og datarensning."],
        evidence: [
          { label: "Stock EDA Dashboard", url: "https://github.com/AndersBrovang/Aktie-Dashboard" },
        ],
      },
      {
        name: "NumPy",
        summary: ["Matrix work: normal equations, and elimination by hand.",
          "Matrixregning: normalligninger og elimination i hånden."],
        evidence: [
          { label: ["Simple Linear Regression", "Simpel lineær regression"], url: "https://github.com/AndersBrovang/slr" },
          { label: ["LU Decomposition", "LU-faktorisering"], url: "https://github.com/AndersBrovang/LU-decomposition" },
        ],
      },
      {
        name: ["Data cleaning and reconciliation", "Datarensning og afstemning"],
        summary: ["Making data trustworthy before anyone analyses it. Most of my work at the Capital Region of Denmark.",
          "At gøre data til at stole på, før nogen analyserer dem. Det meste af mit arbejde i Region Hovedstaden."],
        evidence: [],
      },
      {
        name: "Excel",
        summary: ["Formulas, pivot tables and audit work on the procurement list.",
          "Formler, pivottabeller og kontrolarbejde på indkøbslisten."],
        evidence: [],
      },
      {
        name: ["Risk management", "Risikostyring"],
        summary: ["Assessing and documenting risk on a procurement list above DKK 40 million, including safety checks.",
          "Vurdering og dokumentation af risiko på en indkøbsliste på over 40 mio. kr., herunder sikkerhedstjek."],
        evidence: [],
      },
      {
        name: ["Numerical methods", "Numeriske metoder"],
        summary: ["Knowing where computer arithmetic breaks, and how to work around it.",
          "At vide, hvor computerens regning går i stykker, og hvordan man kommer udenom."],
        evidence: [
          { label: "Catastrophic Cancellation", url: "https://github.com/AndersBrovang/catastrophic-cancellation" },
          { label: ["LU Decomposition", "LU-faktorisering"], url: "https://github.com/AndersBrovang/LU-decomposition" },
        ],
      },
      {
        name: ["Regression", "Regression"],
        summary: ["Least squares, by hand and with matrices. I have passed Econometrics A.",
          "Mindste kvadraters metode, i hånden og med matricer. Jeg har bestået Økonometri A."],
        evidence: [
          { label: ["Simple Linear Regression", "Simpel lineær regression"], url: "https://github.com/AndersBrovang/slr" },
        ],
      },
    ],
  },
  {
    name: ["Open sources and testing", "Åbne kilder og test"],
    skills: [
      {
        name: ["Source evaluation", "Kildevurdering"],
        summary: ["Rating the source separately from the claim, and writing down why.",
          "At vurdere kilden adskilt fra påstanden og skrive ned hvorfor."],
        evidence: [
          { label: ["newsmon collection plan", "newsmons indsamlingsplan"], url: "https://github.com/AndersBrovang/newsmon/blob/main/docs/collection-plan.md" },
          { label: ["OSINT on this site", "OSINT på denne side"], url: "osint.html" },
        ],
      },
      {
        name: ["Testing and CI", "Test og CI"],
        summary: ["pytest and linting on every change, against three Python versions.",
          "pytest og kodetjek ved hver ændring, mod tre Python-versioner."],
        evidence: [
          { label: "newsmon", url: "https://github.com/AndersBrovang/newsmon" },
        ],
      },
    ],
  },
  {
    name: ["Financial modelling", "Finansiel modellering"],
    skills: [
      {
        name: ["Portfolio risk and return", "Risiko og afkast i porteføljer"],
        summary: ["Beta, CAPM, Jensen's alpha, Sharpe and Sortino from daily prices.",
          "Beta, CAPM, Jensens alfa, Sharpe og Sortino ud fra daglige kurser."],
        evidence: [
          { label: "Portfolio Management Dashboard", url: "https://github.com/AndersBrovang/portfolio-project" },
        ],
      },
      {
        name: ["DCF valuation", "DCF-værdiansættelse"],
        summary: ["Projecting cash flows and discounting them back to today.",
          "At fremskrive pengestrømme og regne dem tilbage til i dag."],
        evidence: [
          { label: ["Live model", "Levende model"], url: "finance.html" },
          { label: "Financial Modelling Dashboard", url: "https://github.com/AndersBrovang/financial-modelling-dashboard" },
        ],
      },
      {
        name: ["Amortisation schedules", "Afdragsplaner"],
        summary: ["Splitting each payment into interest and repayment, also for a Danish mortgage.",
          "At dele hver ydelse i rente og afdrag, også for et dansk realkreditlån."],
        evidence: [
          { label: ["Mortgage model", "Realkreditmodel"], url: "finance.html#loan-title" },
          { label: "Financial Modelling Dashboard", url: "https://github.com/AndersBrovang/financial-modelling-dashboard" },
        ],
      },
      {
        name: ["Three-statement modelling", "Tre-regnskabsmodel"],
        summary: ["Linking income statement, cash flow and balance sheet so they move together.",
          "At koble resultatopgørelse, pengestrøm og balance, så de følges ad."],
        evidence: [
          { label: "Financial Modelling Dashboard", url: "https://github.com/AndersBrovang/financial-modelling-dashboard" },
        ],
      },
    ],
  },
  {
    name: ["Tools", "Værktøjer"],
    skills: [
      {
        name: "Streamlit",
        summary: ["The front end for all three dashboards.",
          "Brugerfladen til alle tre dashboards."],
        evidence: [],
      },
      {
        name: "Plotly",
        summary: ["Candlesticks, histograms and interactive figures.",
          "Candlesticks, histogrammer og interaktive figurer."],
        evidence: [],
      },
      {
        name: ["Git and GitHub", "Git og GitHub"],
        summary: ["Version control for everything here.",
          "Versionsstyring af alt her."],
        evidence: [],
      },
    ],
  },
  {
    name: ["Currently learning", "Lærer lige nu"],
    skills: [
      {
        name: "Open-source intelligence",
        summary: ["Practising with newsmon and the OSINT page.",
          "Jeg øver mig med newsmon og OSINT-siden."],
        evidence: [],
      },
      {
        name: "Machine learning",
        summary: ["Starting from regression, so the statistics come before the tools.",
          "Jeg starter med regression, så statistikken kommer før værktøjerne."],
        evidence: [],
      },
      {
        name: ["Financial modelling", "Finansiel modellering"],
        summary: ["I can build the models. The valuation theory behind them is next.",
          "Jeg kan bygge modellerne. Teorien bag værdiansættelse er det næste."],
        evidence: [],
      },
    ],
  },
];

// ---------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------

// One text, or a pair in both languages.
const text = (value) => (Array.isArray(value) ? both(value[0], value[1]) : value);

function renderSkills() {
  const list = document.getElementById("skills-list");
  if (!list) return;
  list.innerHTML = SKILLS.map(
    (s) => `
    <li class="skill__row">
      <span class="skill__name">${text(s.name)}</span>
      <span class="skill__note">${text(s.note)}</span>
    </li>`
  ).join("");
}

function courseListMarkup(item) {
  const chips = item.courses
    .map((c) => {
      // Add a `url` to a course to turn its chip into a real link.
      const classes =
        "course" +
        (c.inProgress ? " course--in-progress" : "") +
        (c.url ? " course--link" : "");
      const inner =
        text(c.name) +
        (c.inProgress ? `<span class="course__note">${both("in progress", "i gang")}</span>` : "");

      return c.url
        ? `<li><a class="${classes}" href="${c.url}" target="_blank" rel="noopener">${inner}</a></li>`
        : `<li><span class="${classes}">${inner}</span></li>`;
    })
    .join("");

  return `
    <div class="courses">
      <span class="courses__label">${text(item.coursesLabel)}</span>
      <ul class="courses__list">${chips}</ul>
    </div>`;
}

function renderTimelineList(items, elementId) {
  const list = document.getElementById(elementId);
  if (!list) return;
  list.innerHTML = items.map(
    (t) => `
    <li class="timeline__item">
      <span class="timeline__marker"></span>
      <span class="timeline__period mono">${text(t.period)}</span>
      <h3 class="timeline__title">${text(t.title)}</h3>
      ${t.desc ? `<p class="timeline__desc">${text(t.desc)}</p>` : ""}
      ${t.bullets ? `<ul class="timeline__bullets">${t.bullets.map((b) => `<li>${text(b)}</li>`).join("")}</ul>` : ""}
      ${t.courses ? courseListMarkup(t) : ""}
    </li>`
  ).join("");
}

function projectDetailMarkup(project, panelId) {
  const stack = project.detail.stack
    ? `<ul class="project__stack">${project.detail.stack
        .map((s) => `<li class="mono">${s}</li>`)
        .join("")}</ul>`
    : "";
  const points = `<ul class="project__points">${project.detail.points
    .map((p) => `<li>${text(p)}</li>`)
    .join("")}</ul>`;

  return `
    <div class="project__detail" id="${panelId}">
      <div class="project__detail-inner">
        ${stack}
        ${points}
      </div>
    </div>`;
}

// Each container declares what it wants through data attributes:
// data-group picks one section of PROJECTS, data-detail="false" drops
// the expandable panels, data-limit caps how many are shown. That way
// every page calls this the same way.
function renderProjects() {
  document.querySelectorAll("[data-projects]").forEach((list) => {
    const group = list.dataset.group;
    const withDetail = list.dataset.detail !== "false";
    const limit = Number(list.dataset.limit) || PROJECTS.length;
    const chosen = PROJECTS.filter((p) => !group || p.group === group).slice(0, limit);

    list.innerHTML = chosen.map((p) => {
      // Index into PROJECTS, so panel ids stay unique across containers.
      const panelId = `project-detail-${PROJECTS.indexOf(p)}`;
    const showDetail = withDetail && p.detail;
    const toggle = showDetail
      ? `<button class="project__toggle" type="button"
                 aria-expanded="false" aria-controls="${panelId}">
           <svg class="project__chevron" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" aria-hidden="true">
             <polyline points="6 9 12 15 18 9"/>
           </svg>
           <span class="project__toggle-label">${both("More detail", "Flere detaljer")}</span>
         </button>`
      : "";

    return `
    <article class="project">
      <div class="project__head">
        <h3 class="project__title">${text(p.title)}</h3>
        <span class="project__tag mono">${p.tag}</span>
      </div>
      <p class="project__desc">${text(p.desc)}</p>
      <div class="project__actions">
        <a class="project__link" href="${p.link}" target="_blank" rel="noopener">${both("View on GitHub", "Se på GitHub")}</a>
        ${toggle}
      </div>
      ${showDetail ? projectDetailMarkup(p, panelId) : ""}
    </article>`;
    }).join("");
  });
}

function renderSkillGroups() {
  const list = document.getElementById("skill-groups");
  if (!list) return;
  list.innerHTML = SKILL_GROUPS.map(
    (group) => `
    <section class="cv-block skill-group">
      <h2 class="cv-block__title">${text(group.name)}</h2>
      <div class="skill-group__items">
        ${group.skills
          .map(
            (s) => `
          <article class="skill-card">
            <h3 class="skill-card__name">${text(s.name)}</h3>
            <div>
            <p class="skill-card__summary">${text(s.summary)}</p>
            ${
              s.evidence && s.evidence.length
                ? `<div class="skill-card__evidence">
                     <ul class="skill-card__links">
                       ${s.evidence
                         .map((e) => {
                           const external = e.url.startsWith("http");
                           const attrs = external
                             ? ' target="_blank" rel="noopener"'
                             : "";
                           return `<li><a class="course course--link" href="${e.url}"${attrs}>${text(e.label)}</a></li>`;
                         })
                         .join("")}
                     </ul>
                   </div>`
                : ""
            }
            </div>
          </article>`
          )
          .join("")}
      </div>
    </section>`
  ).join("");
}

// Progressive disclosure: keep the CV scannable, but let a reader who
// is actually interested open up the detail.
function initProjectToggles() {
  document.querySelectorAll(".project__toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const panel = document.getElementById(
        toggle.getAttribute("aria-controls")
      );
      if (!panel) return;

      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.classList.toggle("is-open", !open);
      panel.classList.toggle("is-open", !open);
      toggle.querySelector(".project__toggle-label").innerHTML = open
        ? both("More detail", "Flere detaljer")
        : both("Less detail", "Færre detaljer");
    });
  });
}

// ---------------------------------------------------------------

renderSkills();
renderTimelineList(EXPERIENCE, "experience-list");
renderTimelineList(EDUCATION, "education-list");
renderProjects();
renderSkillGroups();
initProjectToggles();
