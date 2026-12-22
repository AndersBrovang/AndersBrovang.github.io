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
    desc: ["A command line tool for open-source intelligence (OSINT), which means answering a defined question from public sources. It collects news feeds, stores each article once in a database, and writes a digest sorted by topic. Every item shows where it came from, which keyword matched, and how reliable its source usually is.",
      "Et kommandolinjeværktøj til open-source intelligence (OSINT), som betyder at besvare et bestemt spørgsmål ud fra åbne kilder. Det henter nyhedsfeeds, gemmer hver artikel én gang i en database og skriver et overblik sorteret efter emne. Ved hver artikel står, hvor den kom fra, hvilket søgeord der ramte, og hvor pålidelig kilden normalt er."],
    link: "https://github.com/AndersBrovang/newsmon",
    detail: {
      stack: ["Python", "SQLite", "httpx", "feedparser", "pytest", "GitHub Actions"],
      points: [
        ["Starts from written questions, not from feeds. The collection plan lists what the tool is trying to find out, why each source was chosen and what is known to be missing.",
         "Starter med nedskrevne spørgsmål, ikke med feeds. Indsamlingsplanen beskriver, hvad værktøjet skal finde ud af, hvorfor hver kilde er valgt, og hvad der mangler."],
        ["Keywords take wildcards, because Danish joins and inflects words: sanktion* finds sanktionerne, and *angreb* finds cyberangrebet.",
         "Søgeord kan have stjerner, fordi dansk sætter ord sammen og bøjer dem: sanktion* finder sanktionerne, og *angreb* finder cyberangrebet."],
        ["Topics are matched when the digest is written, not when an article is collected. A keyword added today therefore also searches last week.",
         "Emner matches, når overblikket skrives, ikke når artiklen hentes. Et søgeord, der tilføjes i dag, søger derfor også i sidste uge."],
        ["Each source carries a reliability letter from A to F, taken from the Admiralty system. The digest says plainly that a reliable source can still be wrong.",
         "Hver kilde har et bogstav for pålidelighed fra A til F, hentet fra Admiralty-systemet. Overblikket siger tydeligt, at en pålidelig kilde stadig kan tage fejl."],
        ["It identifies itself to publishers, follows robots.txt, waits between requests and only downloads feeds that have changed.",
         "Det fortæller udgiverne, hvem det er, følger robots.txt, venter mellem forespørgsler og henter kun feeds, der har ændret sig."],
        ["The digest lists silent feeds, so a gap in the coverage is not mistaken for a quiet week.",
         "Overblikket viser tavse feeds, så et hul i dækningen ikke forveksles med en stille uge."],
      ],
    },
  },
  {
    group: "finance",
    title: "Portfolio Management Dashboard",
    tag: "CAPM",
    desc: ["Builds an equal-weighted portfolio from a list of 40 large US companies and measures its risk and return against the S&P 500. It calculates beta, the return the capital asset pricing model (CAPM) would expect, Jensen's alpha, and the Sharpe and Sortino ratios, all from daily prices.",
      "Bygger en ligevægtet portefølje ud fra en liste med 40 store amerikanske selskaber og måler risiko og afkast mod S&P 500. Det beregner beta, det afkast som capital asset pricing-modellen (CAPM) ville forvente, Jensens alfa samt Sharpe- og Sortino-ratio, alt sammen ud fra daglige kurser."],
    link: "https://github.com/AndersBrovang/portfolio-project",
    detail: {
      stack: ["Python", "Streamlit", "yfinance", "pandas", "NumPy", "Plotly"],
      points: [
        ["Beta is the covariance with the market divided by the variance of the market. Both come from the same covariance matrix, so they always use the same degrees of freedom.",
         "Beta er kovariansen med markedet divideret med markedets varians. Begge kommer fra samme kovariansmatrix, så de bruger altid samme antal frihedsgrader."],
        ["R\u00b2 sits next to every beta. A beta of 1.4 means far less when the market explains a tenth of the movement than when it explains most of it.",
         "R² står ved siden af hver beta. En beta på 1,4 betyder langt mindre, når markedet kun forklarer en tiendedel af udsvingene, end når det forklarer det meste."],
        ["The Security Market Line chart plots what each stock actually returned, so the vertical distance to the line is its alpha.",
         "Figuren med Security Market Line viser, hvad hver aktie faktisk gav i afkast, så den lodrette afstand til linjen er dens alfa."],
        ["Sortino only counts returns that fell short of the risk-free rate. Sharpe punishes a portfolio for rising quickly as well as for falling.",
         "Sortino tæller kun afkast under den risikofri rente. Sharpe straffer en portefølje for at stige hurtigt såvel som for at falde."],
        ["Past returns are used to estimate future ones, and the list only contains companies that are large today. The README says what that does to the results.",
         "Tidligere afkast bruges til at skønne fremtidige, og listen har kun selskaber, der er store i dag. README'en fortæller, hvad det gør ved resultaterne."],
      ],
    },
  },
  {
    group: "finance",
    title: "Financial Modelling Dashboard",
    tag: "Streamlit",
    desc: ["A Streamlit app with three financial models: a loan amortisation schedule, a discounted cash flow (DCF) valuation with an optional terminal value, and a three-statement model that links the income statement, cash flow and balance sheet. Each one runs on typed assumptions or on an uploaded CSV or Excel file, where every row becomes a scenario.",
      "En Streamlit-app med tre finansielle modeller: en afdragsplan for lån, en værdiansættelse med discounted cash flow (DCF) og valgfri terminalværdi, og en tre-regnskabsmodel, der kobler resultatopgørelse, pengestrøm og balance. Hver model kører på indtastede antagelser eller på en uploadet CSV- eller Excel-fil, hvor hver række bliver et scenarie."],
    link: "https://github.com/AndersBrovang/financial-modelling-dashboard",
    detail: {
      stack: ["Python", "Streamlit", "pandas", "numpy-financial", "openpyxl"],
      points: [
        ["Amortisation: interest accrues on the running balance, principal is whatever the payment leaves over, and the balance falls by that amount. The totals are read off the finished schedule, so they cannot disagree with it.",
         "Afdragsplan: renten beregnes af restgælden, afdraget er det, der er tilbage af ydelsen, og restgælden falder med det beløb. Totalerne læses af den færdige plan, så de kan ikke være uenige med den."],
        ["DCF: the terminal value is left out, with a warning, when growth is as high as the discount rate. The formula has no meaningful answer there.",
         "DCF: terminalværdien udelades med en advarsel, når væksten er lige så høj som diskonteringsrenten. Dér har formlen intet meningsfuldt svar."],
        ["Three statements: every year checks that assets equal debt plus equity, and the app shows an error if they do not.",
         "Tre regnskaber: hvert år kontrolleres det, at aktiver er lig gæld plus egenkapital, og appen viser en fejl, hvis de ikke er det."],
        ["Interest is charged on the debt at the start of the year, before the repayment. That avoids the circular reference between interest and cash.",
         "Renten beregnes af gælden ved årets begyndelse, før afdraget. Det undgår en cirkulær reference mellem rente og likvider."],
      ],
    },
  },
  {
    group: "finance",
    title: "Stock EDA Dashboard",
    tag: "yfinance",
    desc: ["Pulls market data for any ticker from Yahoo Finance and shows it in three views: a candlestick chart with a 20-day moving average, a histogram of daily returns for reading volatility, and a data table with CSV export. The annual Sharpe ratio is calculated from a risk-free rate the user sets.",
      "Henter markedsdata for en valgfri aktie fra Yahoo Finance og viser dem på tre måder: en candlestick-graf med 20-dages glidende gennemsnit, et histogram over daglige afkast til at aflæse udsving, og en datatabel med CSV-eksport. Den årlige Sharpe-ratio beregnes ud fra en risikofri rente, som brugeren vælger."],
    link: "https://github.com/AndersBrovang/Aktie-Dashboard",
    detail: {
      stack: ["Python", "Streamlit", "yfinance", "pandas", "Plotly"],
      points: [
        ["Calculates 20 and 50-day moving averages and daily percentage returns with pandas. The chart shows the 20-day average, and the exported data contains both.",
         "Beregner 20- og 50-dages glidende gennemsnit og daglige afkast i procent med pandas. Grafen viser 20-dages gennemsnittet, og de eksporterede data har begge."],
        ["Sharpe is the average daily return above the risk-free rate, divided by its standard deviation and scaled to a year.",
         "Sharpe er det gennemsnitlige daglige afkast over den risikofri rente, divideret med standardafvigelsen og omregnet til et år."],
        ["Price and risk are kept in separate views: candlesticks answer where the price went, the histogram answers how violently it got there.",
         "Kurs og risiko holdes adskilt: candlesticks viser, hvor kursen bevægede sig hen, og histogrammet viser, hvor voldsomt den gjorde det."],
        ["The interface is in Danish.",
         "Brugerfladen er på dansk."],
      ],
    },
  },
  {
    group: "numerical",
    title: ["Simple Linear Regression", "Simpel lineær regression"],
    tag: "NumPy",
    desc: ["Estimates y = β₀ + β₁x + u two independent ways so the answers can be checked against each other: the closed-form covariance solution, and the matrix normal equations (X'X)⁻¹X'y. Also reports R², the share of variation in y explained by x.",
      "Skønner y = β₀ + β₁x + u på to uafhængige måder, så svarene kan kontrolleres mod hinanden: den lukkede løsning med kovarians og normalligningerne på matrixform, (X'X)⁻¹X'y. Beregner også R², den del af variationen i y, som x forklarer."],
    link: "https://github.com/AndersBrovang/slr",
    detail: {
      stack: ["Python", "NumPy"],
      points: [
        ["slr_direct computes β₁ = cov(x, y) / var(x) and β₀ = ȳ - β₁x̄, the closed form you derive by hand.",
         "slr_direct beregner β₁ = cov(x, y) / var(x) og β₀ = ȳ - β₁x̄, den lukkede form, man udleder i hånden."],
        ["slr_matrix solves the same problem as β = (X'X)⁻¹X'y with X built as [1, x]. Same answer, but this is the form that generalises: adding regressors just means adding columns to X.",
         "slr_matrix løser samme problem som β = (X'X)⁻¹X'y, hvor X er bygget som [1, x]. Samme svar, men denne form kan udvides: flere forklarende variable er bare flere kolonner i X."],
        ["Running both and checking they agree is the point of the exercise. Two derivations that must produce the same number give you a free test of whether either was implemented correctly.",
         "Pointen er at køre begge og se, om de er enige. To udledninger, der skal give samme tal, er en gratis test af, om begge er rigtigt lavet."],
        ["R² is computed as 1 - SSR/SST rather than pulled from a library, so the decomposition of variation stays visible.",
         "R² beregnes som 1 - SSR/SST og ikke med et bibliotek, så opdelingen af variationen er synlig."],
      ],
    },
  },
  {
    group: "numerical",
    title: ["LU Decomposition", "LU-faktorisering"],
    tag: "NumPy",
    desc: ["Factors a square matrix into L and U with Gaussian elimination and partial pivoting, so that A = LU up to row order. L is unit lower triangular and doubles as a record of the elimination multipliers; U is what elimination leaves behind.",
      "Deler en kvadratisk matrix op i L og U med Gauss-elimination og delvis pivotering, så A = LU på nær rækkernes orden. L er en nedre trekantsmatrix med ettaller i diagonalen og gemmer eliminationens faktorer. U er det, eliminationen efterlader."],
    link: "https://github.com/AndersBrovang/LU-decomposition",
    detail: {
      stack: ["Python", "NumPy"],
      points: [
        ["L is never computed separately. Every entry below the diagonal is the multiplier used to eliminate that position, so L ends up being a record of the elimination steps themselves.",
         "L beregnes aldrig for sig. Hvert tal under diagonalen er den faktor, der fjernede tallet på den plads, så L ender som en log over eliminationen."],
        ["Partial pivoting picks the largest-magnitude entry in each column as the pivot before eliminating with it. Back-substitution divides by the pivot, so a pivot close to zero amplifies whatever rounding error already exists by roughly 1/pivot.",
         "Delvis pivotering vælger det numerisk største tal i hver kolonne som pivot. Tilbagesubstitution dividerer med pivoten, så en pivot tæt på nul forstørrer den afrundingsfejl, der allerede er der, med cirka 1/pivot."],
        ["Elimination runs on a float copy of A rather than on A itself, and each row swap is applied to both U and the already-filled part of L.",
         "Eliminationen kører på en kopi af A med decimaltal, og hvert rækkebytte udføres både i U og i den udfyldte del af L."],
        ["Same underlying concern as the catastrophic cancellation experiment: the algebra is exact, the arithmetic is not, and the implementation has to account for the gap.",
         "Samme bekymring som i eksperimentet om catastrophic cancellation: algebraen er eksakt, men regnemaskinen er det ikke, og koden skal tage højde for forskellen."],
      ],
    },
  },
  {
    group: "numerical",
    title: "Catastrophic Cancellation",
    tag: "Python",
    desc: ["A numerical-analysis experiment in floating point precision. Computing √(x+1) - √x directly loses most of its significant digits as x grows, because subtracting two near-equal numbers leaves mostly rounding error. Benchmarks the naive form against an algebraically equivalent rewrite at x from 10⁶ up to 10¹².",
      "Et eksperiment i numerisk analyse om præcisionen i decimaltal. Beregner man √(x+1) - √x direkte, forsvinder de fleste betydende cifre, når x vokser, fordi to næsten ens tal trukket fra hinanden mest efterlader afrundingsfejl. Sammenligner den naive form med en algebraisk ligeværdig omskrivning for x fra 10⁶ til 10¹²."],
    link: "https://github.com/AndersBrovang/catastrophic-cancellation",
    detail: {
      stack: ["Python"],
      points: [
        ["Uses the identity √(x+1) - √x = 1 / (√(x+1) + √x). Both forms are exact in real arithmetic, but only one of them survives floating point.",
         "Bruger identiteten √(x+1) - √x = 1 / (√(x+1) + √x). Begge former er eksakte på papiret, men kun den ene overlever i computeren."],
        ["The direct form subtracts two numbers that agree in almost every significant digit, so the matching digits cancel and what is left is mostly rounding error. The rewrite removes the subtraction entirely.",
         "Den direkte form trækker to tal fra hinanden, der er ens i næsten alle cifre. De ens cifre går ud, og tilbage er mest afrundingsfejl. Omskrivningen fjerner subtraktionen helt."],
        ["Evaluated at x = 10⁶, 10⁸, 10¹⁰ and 10¹², where the two forms visibly diverge as x grows.",
         "Beregnet for x = 10⁶, 10⁸, 10¹⁰ og 10¹², hvor de to former tydeligt skilles, efterhånden som x vokser."],
        ["The same failure mode turns up in finance whenever you difference two large, nearly equal quantities, which is why it is worth recognising rather than debugging from scratch later.",
         "Samme fejl dukker op i finans, når man trækker to store, næsten lige store beløb fra hinanden. Derfor er den værd at genkende."],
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
        summary: ["My main language. Used at work for cleaning and reconciling data, and for every data or finance tool I build outside it.",
          "Mit hovedsprog. Bruges på arbejdet til at rense og afstemme data og til alle de data- og finansværktøjer, jeg bygger ved siden af."],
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
        summary: ["Rolling windows and derived columns. Used for the moving averages and daily return series in the stock dashboard, and for cleaning at work.",
          "Rullende vinduer og afledte kolonner. Bruges til de glidende gennemsnit og daglige afkast i aktie-dashboardet og til datarensning på arbejdet."],
        evidence: [
          { label: "Stock EDA Dashboard", url: "https://github.com/AndersBrovang/Aktie-Dashboard" },
        ],
      },
      {
        name: "NumPy",
        summary: ["Matrix work rather than array convenience: building design matrices, solving normal equations, and running elimination by hand instead of calling a solver.",
          "Matrixregning mere end bekvemme lister: designmatricer, normalligninger og elimination i hånden i stedet for et færdigt funktionskald."],
        evidence: [
          { label: ["Simple Linear Regression", "Simpel lineær regression"], url: "https://github.com/AndersBrovang/slr" },
          { label: ["LU Decomposition", "LU-faktorisering"], url: "https://github.com/AndersBrovang/LU-decomposition" },
        ],
      },
      {
        name: ["Data cleaning and reconciliation", "Datarensning og afstemning"],
        summary: ["Extracting, cleaning and structuring data so it can be trusted before anyone analyses it. This is the bulk of what I do at the Capital Region of Denmark.",
          "At udtrække, rense og strukturere data, så de er til at stole på, før nogen analyserer dem. Det er størstedelen af mit arbejde i Region Hovedstaden."],
        evidence: [],
      },
      {
        name: "Excel",
        summary: ["Formulas, pivot tables and audit work. Used alongside Python on the procurement list, where the spreadsheet is still the format everyone else works in.",
          "Formler, pivottabeller og kontrolarbejde. Bruges sammen med Python på indkøbslisten, hvor regnearket stadig er det format, alle andre arbejder i."],
        evidence: [],
      },
      {
        name: ["Risk management", "Risikostyring"],
        summary: ["Assessing and documenting risk on a procurement list above DKK 40 million, including safety checks on operating-room equipment before anything is signed off.",
          "Vurdering og dokumentation af risiko på en indkøbsliste på over 40 mio. kr., herunder sikkerhedstjek af udstyr til operationsstuer før godkendelse."],
        evidence: [],
      },
      {
        name: ["Numerical methods", "Numeriske metoder"],
        summary: ["Knowing where floating point arithmetic quietly breaks and how to work around it: rewriting an expression to avoid cancellation, or pivoting so elimination does not divide by something near zero.",
          "At vide, hvor computerens decimaltal stille går i stykker, og hvordan man kommer udenom: omskrive et udtryk, eller vælge en pivot, så man ikke dividerer med noget tæt på nul."],
        evidence: [
          { label: "Catastrophic Cancellation", url: "https://github.com/AndersBrovang/catastrophic-cancellation" },
          { label: ["LU Decomposition", "LU-faktorisering"], url: "https://github.com/AndersBrovang/LU-decomposition" },
        ],
      },
      {
        name: ["Regression", "Regression"],
        summary: ["Ordinary least squares from both sides: the closed form you derive by hand, and the matrix formulation that generalises to more regressors. I have passed Econometrics A.",
          "Mindste kvadraters metode fra begge sider: den lukkede form, man udleder i hånden, og matrixformen, der kan udvides til flere variable. Jeg har bestået Økonometri A."],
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
        summary: ["Rating how reliable a source usually is, separately from whether one claim is true, and writing down why. Counting two articles that share a publisher as one source.",
          "At vurdere, hvor pålidelig en kilde normalt er, adskilt fra om en bestemt påstand er sand, og skrive ned hvorfor. To artikler fra samme udgiver tæller som én kilde."],
        evidence: [
          { label: ["newsmon collection plan", "newsmons indsamlingsplan"], url: "https://github.com/AndersBrovang/newsmon/blob/main/docs/collection-plan.md" },
          { label: ["OSINT on this site", "OSINT på denne side"], url: "osint.html" },
        ],
      },
      {
        name: ["Testing and CI", "Test og CI"],
        summary: ["pytest and linting that run on every change, against three Python versions. The keyword matching is tested on labelled headlines, including the ones it should not match.",
          "pytest og kodetjek, der kører ved hver ændring mod tre Python-versioner. Søgningen testes på mærkede overskrifter, også dem den ikke må ramme."],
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
        summary: ["Beta, CAPM, Jensen's alpha, Sharpe and Sortino, calculated from daily prices and compared with the market over the same period.",
          "Beta, CAPM, Jensens alfa, Sharpe og Sortino, beregnet ud fra daglige kurser og sammenlignet med markedet i samme periode."],
        evidence: [
          { label: "Portfolio Management Dashboard", url: "https://github.com/AndersBrovang/portfolio-project" },
        ],
      },
      {
        name: ["DCF valuation", "DCF-værdiansættelse"],
        summary: ["Projecting cash flows, discounting them back to present value, and reading the result year by year rather than as a single number. Built in Python and again as a live model on this site.",
          "At fremskrive pengestrømme, regne dem tilbage til nutidsværdi og læse resultatet år for år og ikke som ét tal. Bygget i Python og igen som levende model på denne side."],
        evidence: [
          { label: ["Live model", "Levende model"], url: "finance.html" },
          { label: "Financial Modelling Dashboard", url: "https://github.com/AndersBrovang/financial-modelling-dashboard" },
        ],
      },
      {
        name: ["Amortisation schedules", "Afdragsplaner"],
        summary: ["Period-by-period loan schedules, splitting each payment into interest and principal. The Danish mortgage on this site adds bond price and contribution.",
          "Låneplaner periode for periode, hvor hver ydelse deles i rente og afdrag. Realkreditlånet på denne side lægger kurs og bidrag til."],
        evidence: [
          { label: ["Mortgage model", "Realkreditmodel"], url: "finance.html#loan-title" },
          { label: "Financial Modelling Dashboard", url: "https://github.com/AndersBrovang/financial-modelling-dashboard" },
        ],
      },
      {
        name: ["Three-statement modelling", "Tre-regnskabsmodel"],
        summary: ["Linking revenue and debt assumptions through the income statement, cash flow and balance sheet so the three move together, and checking every year that the balance sheet balances.",
          "At koble antagelser om omsætning og gæld gennem resultatopgørelse, pengestrøm og balance, så de tre følges ad, og kontrollere hvert år, at balancen stemmer."],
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
        summary: ["The front end for all three dashboards: inputs, tabs, file upload and CSV export.",
          "Brugerfladen til alle tre dashboards: felter, faner, filupload og CSV-eksport."],
        evidence: [],
      },
      {
        name: "Plotly",
        summary: ["Candlestick charts, histograms and interactive figures.",
          "Candlestick-grafer, histogrammer og interaktive figurer."],
        evidence: [],
      },
      {
        name: ["Git and GitHub", "Git og GitHub"],
        summary: ["Version control for everything here, including this site.",
          "Versionsstyring af alt her, også denne side."],
        evidence: [],
      },
    ],
  },
  {
    name: ["Currently learning", "Lærer lige nu"],
    skills: [
      {
        name: "Open-source intelligence",
        summary: ["Answering questions from public sources without fooling myself on the way. newsmon and the OSINT page are where I practise.",
          "At besvare spørgsmål ud fra åbne kilder uden at narre mig selv undervejs. newsmon og OSINT-siden er der, hvor jeg øver mig."],
        evidence: [],
      },
      {
        name: "Machine learning",
        summary: ["Starting from the regression end rather than the framework end, so that the statistics are in place before the tooling.",
          "Jeg starter med regression og ikke med værktøjerne, så statistikken er på plads først."],
        evidence: [],
      },
      {
        name: ["Financial modelling", "Finansiel modellering"],
        summary: ["Building the models has taught me the mechanics. The valuation theory underneath them is what I am working through next.",
          "At bygge modellerne har lært mig mekanikken. Teorien om værdiansættelse bag dem er det næste, jeg arbejder mig igennem."],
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
            <p class="skill-card__summary">${text(s.summary)}</p>
            ${
              s.evidence && s.evidence.length
                ? `<div class="skill-card__evidence">
                     <span class="skill-card__evidence-label">${both("Where I have used it", "Hvor jeg har brugt det")}</span>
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
