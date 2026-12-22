// ---------------------------------------------------------------
// Keyword matching, ported from newsmon (src/newsmon/topics.py).
// A keyword matches whole words only. An asterisk stands for any number
// of extra letters. tests/osint.test.js compares this with the Python
// original on the same inputs.
// ---------------------------------------------------------------
(function (root) {
  "use strict";
  const WORD = "[\\p{L}\\p{N}_]"; // what Python calls \w

  // Python's casefold() also turns ß into ss.
  const comparable = (text) => text.normalize("NFC").toLowerCase().replace(/ß/g, "ss");
  const escape = (text) => text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");

  // newsmon refuses a keyword that is empty or nothing but asterisks.
  const isUsable = (keyword) => keyword.replace(/\*/g, "").trim() !== "";

  function compile(keyword) {
    const words = comparable(keyword).split(/\s+/).filter(Boolean)
      .map((word) => word.split("*").map(escape).join(`${WORD}*`));
    return new RegExp(`(?<!${WORD})${words.join("[\\s\\-]+")}(?!${WORD})`, "u");
  }

  function matchingKeywords(keywords, text) {
    return keywords.filter((keyword) => isUsable(keyword) && compile(keyword).test(comparable(text)));
  }

  // Where in the text the first match is, for highlighting.
  function matchSpan(keyword, text) {
    if (!isUsable(keyword)) return null;
    const found = compile(keyword).exec(comparable(text));
    return found && comparable(text).length === text.length ? [found.index, found.index + found[0].length] : null;
  }

  const api = { matchingKeywords, matchSpan, isUsable };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Topics = api;
})(this);
