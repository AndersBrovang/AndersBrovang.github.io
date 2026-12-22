// ---------------------------------------------------------------
// EDIT THIS to change the texts and assumptions of "Follow the money".
// Everything is invented. Each text is [English, Danish].
// ---------------------------------------------------------------

const RULE_TEXT = {
  structuring: {
    name: ["Just under the limit", "Lige under grænsen"],
    how: [
      "Three or more payments of 8,000 to 10,000 kr. in a week, just under an invented limit. Known as structuring.",
      "Tre eller flere betalinger på 8.000 til 10.000 kr. på en uge, lige under en opdigtet grænse. Kaldes structuring.",
    ],
  },
  fanin: {
    name: ["Crowd of senders", "Mange afsendere"],
    how: [
      "At least five senders in three days, and then the money moves on. Typical of a mule, someone who lends out their account.",
      "Mindst fem afsendere på tre dage, og så ryger pengene videre. Typisk for et muldyr, en person der låner sin konto ud.",
    ],
  },
  passthrough: {
    name: ["In and straight out", "Ind og lige ud igen"],
    how: [
      "More than 20,000 kr. arrives, and at least 85% of it is gone within a day.",
      "Mere end 20.000 kr. kommer ind, og mindst 85 % er væk igen inden for et døgn.",
    ],
  },
  circular: {
    name: ["Money came home", "Pengene kom hjem"],
    how: [
      "A payment passes through at least two other accounts and returns to where it started.",
      "En betaling går gennem mindst to andre konti og vender tilbage, hvor den startede.",
    ],
  },
};

// Findings. `guilty` and `clean` say how often each one turns up for a
// laundering and an ordinary account. They are assumptions, not data.
// `grade` is an Admiralty rating: source reliability A to F, then
// credibility of the claim 1 to 6. Findings that share an `origin` go
// back to the same place and count once.
const BUSINESS_FINDINGS = [
  { text: ["Registered four months before the first payment", "Stiftet fire måneder før den første betaling"], source: ["Company register", "Virksomhedsregister"], grade: "A1", guilty: 0.35, clean: 0.06 },
  { text: ["Shares its address with 31 other companies", "Deler adresse med 31 andre virksomheder"], source: ["Company register", "Virksomhedsregister"], grade: "A1", guilty: 0.4, clean: 0.14 },
  { text: ["Its warehouse photo is two years older than the company", "Billedet af lageret er to år ældre end virksomheden"], source: ["Photo metadata", "Billedets metadata"], grade: "C2", guilty: 0.2, clean: 0.04 },
  { text: ["Named in a report on invoice fraud", "Nævnt i en artikel om fakturasvindel"], source: ["Regional paper", "Regional avis"], grade: "B3", guilty: 0.14, clean: 0.02, origin: "agency" },
  { text: ["The same report, republished by another paper", "Samme artikel, genbrugt af en anden avis"], source: ["National paper", "Landsdækkende avis"], grade: "B3", guilty: 0.14, clean: 0.02, origin: "agency" },
  { text: ["Published accounts fit the size of the payments", "Årsregnskabet passer til beløbenes størrelse"], source: ["Annual report", "Årsrapport"], grade: "B2", guilty: 0.2, clean: 0.62 },
];

// Private people are not looked up in open sources. The bank only has
// what it already knows and what the customer says.
const PRIVATE_FINDINGS = [
  { text: ["Account opened three months ago", "Kontoen er åbnet for tre måneder siden"], source: ["The bank's own records", "Bankens egne oplysninger"], grade: "A1", guilty: 0.45, clean: 0.08 },
  { text: ["Two questions from the bank were not answered", "To spørgsmål fra banken er ikke besvaret"], source: ["The bank's own records", "Bankens egne oplysninger"], grade: "A1", guilty: 0.4, clean: 0.15 },
  { text: ["Customer explained the payments and sent receipts", "Kunden har forklaret betalingerne og sendt kvitteringer"], source: ["The customer", "Kunden"], grade: "C2", guilty: 0.12, clean: 0.6 },
  { text: ["Same pattern last year, already explained", "Samme mønster sidste år, allerede forklaret"], source: ["Earlier case", "Tidligere sag"], grade: "B2", guilty: 0.05, clean: 0.3 },
];

// How much of a finding's weight survives, by letter and by number.
const TRUST = { A: 1, B: 0.8, C: 0.6, D: 0.3, E: 0.1, F: 0, 1: 1, 2: 0.8, 3: 0.6, 4: 0.3, 5: 0.1, 6: 0 };

if (typeof module !== "undefined" && module.exports) {
  module.exports = { RULE_TEXT, BUSINESS_FINDINGS, PRIVATE_FINDINGS, TRUST };
}
