const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { matchingKeywords, matchSpan } = require("../osint-match.js");
const { readExif } = require("../osint-exif.js");

const bytes = (name) => { const b = fs.readFileSync(path.join(__dirname, name)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

test("keyword matching gives the same answers as newsmon's Python", () => {
  const rows = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/topics.json"), "utf8"));
  const all = rows.pop().all;
  let hits = 0;
  rows.forEach(({ text, keywords }) => { hits += keywords.length; assert.deepEqual(matchingKeywords(all, text), keywords, text); });
  assert.ok(rows.length * all.length > 1000 && hits > 30);
});

test("empty keywords match nothing", () => {
  assert.deepEqual(matchingKeywords(["", " ", "*", "**"], "anything"), []);
});

test("the highlighted part is the part that matched", () => {
  const text = "EU vedtager nye sanktioner";
  assert.equal(text.slice(...matchSpan("sanktion*", text)), "sanktioner");
});

test("the sample photo's metadata is read", () => {
  const found = readExif(bytes("../warehouse.jpg"));
  assert.equal(found.taken, "2024:03:14 11:42:07");
  assert.equal(found.changed, "2026:05:30 09:15:44");
  assert.equal(found.make, "Example Cameras");
  assert.ok(Math.abs(found.latitude - 55.1) < 1e-6 && Math.abs(found.longitude - 16.0416667) < 1e-6);
});

test("the other byte order, and positions south and west", () => {
  const found = readExif(bytes("fixtures/big-endian-south-west.jpg"));
  assert.equal(found.taken, "2024:03:14 11:42:07");
  assert.ok(Math.abs(found.latitude + 33.86) < 1e-6 && Math.abs(found.longitude + 70.67) < 1e-6);
});

test("files without metadata, broken files and other files give null, never an error", () => {
  assert.equal(readExif(bytes("fixtures/no-metadata.jpg")), null);
  assert.equal(readExif(new ArrayBuffer(0)), null);
  assert.equal(readExif(bytes("osint.test.js")), null);
  const good = new Uint8Array(bytes("fixtures/big-endian-south-west.jpg"));
  for (let cut = 0; cut < good.length; cut += 3) assert.doesNotThrow(() => readExif(good.slice(0, cut).buffer));
  let seed = 1;
  for (let i = 0; i < 4000; i++) {
    const bad = good.slice();
    for (let k = 0; k < 4; k++) { seed = (seed * 48271) % 2147483647; bad[seed % 420] = seed >> 8; }
    assert.doesNotThrow(() => readExif(bad.buffer));
  }
});
