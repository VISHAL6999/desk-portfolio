// Everything that depends on the machine is decided here, and nowhere else.
// DESK_NODE_MODULES  folder that holds playwright (and axe-core), when they are not found by themselves
// CHROME_PATH        a Chrome or Chromium program, when Playwright doesn't find Chrome by itself
// DESK_TEST_PORT     fixed port for the local server, otherwise a free one is taken
const fs = require("fs"), os = require("os"), path = require("path"), { execSync } = require("child_process"), { createRequire } = require("module");
const root = path.resolve(__dirname, "../.."), results = path.join(root, "tests/results");
let globalDir; const spots = () => [process.env.DESK_NODE_MODULES, path.join(root, "node_modules"), ...(process.env.NODE_PATH || "").split(path.delimiter), globalDir ??= (() => { try { return execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } })()].filter(Boolean);
function find(name) {
  for (const d of spots()) { const p = path.join(d, name); if (fs.existsSync(p)) return p; }
  throw new Error(`${name} was not found. Set DESK_NODE_MODULES to the folder that holds it. See docs/TESTING.md.`);
}
// The browser can only reach this machine: every other name leads nowhere, even if a page rule is missed
const launch = { ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }), args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost", "--disable-background-networking", "--disable-sync", "--no-first-run"] };
// A throwaway copy of the app. Tests never serve or change the original files
let copy; const app = () => {
  if (copy) return copy; copy = fs.mkdtempSync(path.join(os.tmpdir(), "desk-test-")); fs.cpSync(path.join(root, "virtual-company"), copy, { recursive: true });
  process.on("exit", () => fs.rmSync(copy, { recursive: true, force: true })); return copy;
};
const out = (...p) => { const f = path.join(results, ...p); fs.mkdirSync(path.dirname(f), { recursive: true }); return f; };
module.exports = {
  root, results, out, launch, port: +(process.env.DESK_TEST_PORT || 0), fixtures: path.join(root, "tests/fixtures"),
  get playwright() { return createRequire(path.join(find("playwright"), "package.json"))("playwright"); },
  get axe() { return path.join(find("axe-core"), "axe.min.js"); }, get app() { return app() + path.sep; },
  get fonts() { return fs.readFileSync(path.join(root, "tests/fixtures/fonts/fonts.css"), "utf8"); },
  // Saved days: the fixture in the repository first, then one that a shift test has just written
  dump: n => [path.join(root, `tests/fixtures/dump-${n}.json`), path.join(results, `original/dump-${n}.json`)].find(f => fs.existsSync(f)) || path.join(results, `original/dump-${n}.json`)
};
