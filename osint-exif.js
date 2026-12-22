// ---------------------------------------------------------------
// Reads the metadata a camera hides in a JPEG photo (EXIF). Works on the
// file in memory: nothing is sent anywhere.
// ---------------------------------------------------------------
(function (root) {
  "use strict";
  const MAIN = { 0x010f: "make", 0x0110: "model", 0x0131: "software", 0x0132: "changed", 0x013b: "artist", 0x8298: "copyright" };
  const PHOTO = { 0x9003: "taken", 0x9011: "timezone", 0xa434: "lens" };
  const PLACE = { 1: "latRef", 2: "lat", 3: "lonRef", 4: "lon" };
  const SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

  // Finds the EXIF block: a JPEG is a row of marked segments.
  function findExif(view) {
    if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null;
    let at = 2;
    while (at + 4 <= view.byteLength) {
      if (view.getUint8(at) !== 0xff) return null;
      const marker = view.getUint8(at + 1);
      if (marker === 0xff) { at += 1; continue; }
      if (marker === 0xda || marker === 0xd9) return null; // picture data starts
      const length = view.getUint16(at + 2);
      if (length < 2 || at + 2 + length > view.byteLength) return null;
      if (marker === 0xe1 && length >= 8 && view.getUint32(at + 4) === 0x45786966 && view.getUint16(at + 8) === 0) {
        return new DataView(view.buffer, view.byteOffset + at + 10, length - 8);
      }
      at += 2 + length;
    }
    return null;
  }

  function readTable(view, little, start, names, found) {
    if (start + 2 > view.byteLength) return;
    const count = view.getUint16(start, little);
    for (let i = 0; i < count; i++) {
      const entry = start + 2 + i * 12;
      if (entry + 12 > view.byteLength) return;
      const tag = view.getUint16(entry, little);
      if (!(tag in names)) continue;
      const type = view.getUint16(entry + 2, little), n = view.getUint32(entry + 4, little);
      const bytes = (SIZE[type] || 0) * n;
      if (!bytes || bytes > view.byteLength) continue;
      const at = bytes <= 4 ? entry + 8 : view.getUint32(entry + 8, little);
      if (at + bytes > view.byteLength) continue;
      if (type === 2) {
        const text = new TextDecoder().decode(new Uint8Array(view.buffer, view.byteOffset + at, n)).split("\0")[0].trim();
        if (text) found[names[tag]] = text;
      } else if (type === 5) {
        found[names[tag]] = Array.from({ length: n }, (_, k) => view.getUint32(at + k * 8, little) / view.getUint32(at + k * 8 + 4, little));
      } else if (type === 4) {
        found[names[tag]] = view.getUint32(at, little);
      }
    }
  }

  // Returns an object with the fields that are there, or null if the
  // file is not a JPEG or carries no metadata.
  function readExif(buffer) {
    const view = findExif(new DataView(buffer));
    if (!view || view.byteLength < 8) return null;
    const order = view.getUint16(0);
    if (order !== 0x4949 && order !== 0x4d4d) return null;
    const little = order === 0x4949, found = {};
    if (view.getUint16(2, little) !== 42) return null;
    readTable(view, little, view.getUint32(4, little), Object.assign({ 0x8769: "photoAt", 0x8825: "placeAt" }, MAIN), found);
    if (found.photoAt) readTable(view, little, found.photoAt, PHOTO, found);
    const place = {};
    if (found.placeAt) readTable(view, little, found.placeAt, PLACE, place);
    delete found.photoAt; delete found.placeAt;

    const degrees = (parts, ref, negative) => {
      if (!Array.isArray(parts) || parts.length !== 3 || !parts.every(Number.isFinite)) return null;
      return (parts[0] + parts[1] / 60 + parts[2] / 3600) * (ref === negative ? -1 : 1);
    };
    const lat = degrees(place.lat, place.latRef, "S"), lon = degrees(place.lon, place.lonRef, "W");
    if (lat !== null && lon !== null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) { found.latitude = lat; found.longitude = lon; }
    return Object.keys(found).length ? found : null;
  }

  const api = { readExif };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Exif = api;
})(this);
