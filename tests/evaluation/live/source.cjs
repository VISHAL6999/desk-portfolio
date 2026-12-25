// Where the question to the AI comes from. Nothing is copied: the text is built by Desk's own function, in Desk's own page.
// This file only takes a fingerprint of that function, so that nobody can compare two runs that asked different questions.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { root } = require("../../support/env.cjs");
const sha = s => crypto.createHash("sha256").update(s).digest("hex"), lockFile = path.join(__dirname, "prompt-lock.json");
const between = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0 || s.indexOf(from, a + 1) >= 0) throw new Error(`The place "${from.trim()}" was not found exactly once in Desk's source.`); return s.slice(a, b); };
const file = "virtual-company/desk-src/live.js", built = ["virtual-company/desk/index.html", "virtual-company/desk/new.html"];
function source(read = f => fs.readFileSync(path.join(root, f), "utf8")) {
  const s = read(file), ask = between(s, "  const ask = (c, via, text, open) =>", "\n  function check("), check = between(s, "  function check(a, text, open)", "\n  const bag =");
  // The page that people open must hold the same function as the source file
  const stale = built.filter(f => { const t = read(f); return !t.includes(ask) || !t.includes(check); });
  return { file, text: ask, askSha256: sha(ask), checkSha256: sha(check), version: `desk-prompt-${sha(ask + "\n" + check).slice(0, 12)}`, stale };
}
const lock = () => JSON.parse(fs.readFileSync(lockFile, "utf8"));
// What differs from the frozen version, in words. An empty list means: the same question as in the benchmark
function drift(now, frozen = lock()) {
  const out = now.stale?.map(f => `${f} was not built from the current source`) || [];
  for (const k of ["askSha256", "checkSha256", "version", "promptsSha256"]) if (k in now && now[k] !== frozen[k]) out.push(`${k} is ${String(now[k]).slice(0, 12)}, the benchmark has ${String(frozen[k]).slice(0, 12)}`); return out;
}
module.exports = { source, lock, lockFile, drift, sha, file, built };
