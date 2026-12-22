// ---------------------------------------------------------------
// EDIT THIS to change the examples on the OSINT page. All headlines,
// papers and companies are invented. Texts for the visitor are
// [English, Danish]; headlines stay in the language they were written.
// ---------------------------------------------------------------

// `from` is where the story came from: another article, or the agency.
const STORY = [
  { id: "daily", paper: "Example Daily", lang: "en", title: "Tanker owner tied to sanctions evasion", from: "agency",
    clue: ["The last line credits Example Agency.", "Sidste linje krediterer Example Agency."] },
  { id: "nyheder", paper: "Example Nyheder", lang: "da", title: "Rederi kobles til brud på sanktioner", from: "agency",
    clue: ["Marked as a translated agency story.", "Mærket som en oversat bureauhistorie."] },
  { id: "business", paper: "Example Business", lang: "en", title: "Shipping shares fall after sanctions report", from: "daily",
    clue: ["“According to Example Daily.” No reporting of its own.", "“Ifølge Example Daily.” Ingen egen research."] },
  { id: "post", paper: "Example Post", lang: "en", title: "Shipowner accused of dodging sanctions", from: "agency",
    clue: ["No credit given, but it repeats the agency's misspelt ship name.", "Ingen kreditering, men den gentager bureauets stavefejl i skibets navn."] },
  { id: "radio", paper: "Example Radio", lang: "da", title: "Dansk partner i sanktionssag tavs", from: "nyheder",
    clue: ["The host reads from Example Nyheder.", "Værten læser op fra Example Nyheder."] },
];

// `fits` says whether the headline belongs under newsmon's third
// question: which changes in sanctions and export controls could affect
// companies?
const HEADLINES = [
  { lang: "da", fits: true, text: "EU vedtager nye sanktioner mod skibsfart" },
  { lang: "da", fits: true, text: "Sanktionerne rammer dansk pumpefabrik" },
  { lang: "da", fits: true, text: "Handelssanktioner forsinker levering af stål" },
  { lang: "da", fits: true, text: "Skyggeflåden skifter flag igen" },
  { lang: "en", fits: true, text: "Ministry tightens export controls on chips" },
  { lang: "en", fits: true, text: "Shipping firm hit by new EU sanctions" },
  { lang: "en", fits: true, text: "Embargo on timber lifted after ten years" },
  { lang: "da", fits: true, text: "Bank fryser konti efter ny EU-liste" },
  { lang: "da", fits: false, text: "Forbund giver klub sportslige sanktioner" },
  { lang: "da", fits: false, text: "Kommune dropper sanktion mod kontanthjælpsmodtager" },
  { lang: "en", fits: false, text: "Council gives sanction to new bridge" },
  { lang: "da", fits: false, text: "Angrebsspiller skifter klub" },
  { lang: "da", fits: false, text: "Havnen får ny kran" },
];

// The sanctions topic in newsmon's example configuration.
const SANCTIONS_KEYWORDS = [
  "sanktion*", "eksportkontrol*", "skyggeflåde*", "sanctions", "sanctioned", "export control*",
  "export restriction*", "eksportrestriktion*", "asset freeze*", "shadow fleet*", "embargo*",
];

const RELIABILITY = {
  A: ["Completely reliable", "Fuldstændig pålidelig"],
  B: ["Usually reliable", "Normalt pålidelig"],
  C: ["Fairly reliable", "Nogenlunde pålidelig"],
  D: ["Not usually reliable", "Normalt ikke pålidelig"],
  E: ["Unreliable", "Upålidelig"],
  F: ["Cannot be judged", "Kan ikke bedømmes"],
};
const CREDIBILITY = {
  1: ["Confirmed by other sources", "Bekræftet af andre kilder"],
  2: ["Probably true", "Sandsynligvis sandt"],
  3: ["Possibly true", "Muligvis sandt"],
  4: ["Doubtful", "Tvivlsomt"],
  5: ["Improbable", "Usandsynligt"],
  6: ["Cannot be judged", "Kan ikke bedømmes"],
};

// First note whose cells include the chosen one is shown.
const GRADE_NOTES = [
  { cells: /^F6$/, text: ["An unknown source and an unchecked claim. Most things found online start here.", "En ukendt kilde og en ukontrolleret påstand. Her starter det meste, man finder på nettet."] },
  { cells: /^[AB][45]$/, text: ["A good source, but the claim does not fit. It may be misquoted. Find the original.", "En god kilde, men påstanden passer ikke. Den kan være fejlciteret. Find originalen."] },
  { cells: /^[DE]1$/, text: ["A poor source that happens to be right. Cite the ones that confirm it instead.", "En dårlig kilde, der tilfældigvis har ret. Henvis til dem, der bekræfter den."] },
  { cells: /^[A-C]1$/, text: ["As good as it gets. Check that the confirming sources are independent.", "Så godt, som det bliver. Tjek, at de bekræftende kilder er uafhængige."] },
  { cells: /^[A-C][23]$/, text: ["Good enough to act on carefully. Say that it is not confirmed.", "Godt nok til at handle forsigtigt på. Sig, at det ikke er bekræftet."] },
  { cells: /^F[1-5]$/, text: ["Nothing is known about the source. What else points the same way?", "Man ved intet om kilden. Hvad peger ellers i samme retning?"] },
  { cells: /^[A-E]6$/, text: ["The claim cannot be checked. Keep it apart from what is known.", "Påstanden kan ikke efterprøves. Hold den adskilt fra det, man ved."] },
  { cells: /./, text: ["Weak. It can show where to look next, but cannot carry a conclusion.", "Svagt. Det kan vise, hvor man skal lede videre, men ikke bære en konklusion."] },
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { STORY, HEADLINES, SANCTIONS_KEYWORDS, GRADE_NOTES };
}
