// The expected answers, by version. v1 is the original and never changes. The candidate exists only until a person decides about it
const fs = require("fs"), path = require("path"), { sha } = require("./live/source.cjs"), dir = path.join(__dirname, "dataset"), FILES = { v1: "labels.json", "v2-candidate": "candidate/labels-v2-candidate.json" };
const manifest = () => JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")), hash = f => sha(fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n"));
function labels(v = "v1") { if (!Object.hasOwn(FILES, v)) throw new Error(`There are no expected answers "${v}".`); return { version: `${v}${v === "v1" ? "" : ", not approved"} (${hash(FILES[v]).slice(0, 12)})`, cases: JSON.parse(fs.readFileSync(path.join(dir, FILES[v]), "utf8")).cases }; }
// Files that differ from the frozen fingerprints
const changed = () => Object.entries(manifest().files).filter(([f, h]) => hash(f) !== h).map(([f]) => f);
module.exports = { labels, manifest, changed, hash, dir, inputsVersion: () => `v${manifest().version} (${hash("inputs.json").slice(0, 12)})` };
