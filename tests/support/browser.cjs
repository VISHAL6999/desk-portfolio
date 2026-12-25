// One isolated browser and one local server per test file. Only this server can be reached.
const http = require("http"), fs = require("fs"), path = require("path"), env = require("./env.cjs");
const types = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".png": "image/png" };
let server, starting, browser; const blocked = {}, reached = {};
// change(file, text) may add a test hook to the served text. The files on disk are never changed
async function serve(change = (f, t) => t, pages = {}) {
  if (starting) return starting; const dir = env.app;
  server = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split("?")[0]); if (pages[u]) { r.setHeader("content-type", "text/html"); return r.end(pages[u]); } if (u === "/") u = "/index.html";
    const f = path.normalize(path.join(dir, u)); if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    const b = fs.readFileSync(f), x = path.extname(f); r.setHeader("content-type", types[x] || "application/octet-stream"); r.end(x === ".png" ? b : change(u, String(b)));
  });
  return starting = new Promise((ok, no) => server.once("error", no).listen(env.port, "localhost", () => ok(origin())));
}
const origin = () => `http://localhost:${server.address().port}`;
async function context(o = {}) {
  browser ??= env.playwright.chromium.launch(env.launch);
  const c = await (await browser).newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block", locale: "en-US", timezoneId: "America/Los_Angeles", ...o });
  await c.routeWebSocket(/.*/, ws => { blocked["websocket " + new URL(ws.url()).host] = (blocked["websocket " + new URL(ws.url()).host] || 0) + 1; ws.close(); });
  await c.route("**/*", r => {
    const u = new URL(r.request().url());
    if (u.origin === origin()) { reached[u.origin] = 1; return r.continue(); }
    if (u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    blocked[u.host] = (blocked[u.host] || 0) + 1;
    return u.host === "fonts.googleapis.com" ? r.fulfill({ contentType: "text/css", body: env.fonts }) : r.abort("blockedbyclient"); // the font list is answered from a local file
  });
  // A second look, independent of the rule above: any answer that came from another place is an error
  c.on("response", r => { const u = new URL(r.url()); if (!["data:", "blob:"].includes(u.protocol) && u.origin !== origin() && u.host !== "fonts.googleapis.com") reached[u.origin] = 1; });
  return c;
}
function watch(page) { const errs = []; page.on("pageerror", e => errs.push(String(e.stack || e).slice(0, 300))); page.on("console", m => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errs.push("console: " + m.text().slice(0, 300))); return errs; }
async function close() {
  if (server?.address()) delete reached[origin()]; // our own server. A second start gets another port, so its old address must not look like an outside place
  const f = env.out("network", `${path.basename(process.argv[1] || "test")}-${process.pid}.json`); fs.writeFileSync(f, JSON.stringify({ blocked, reached: Object.keys(reached).filter(o => !server || o !== origin()) }));
  try { await (await browser)?.close(); } catch { } finally { server?.close(); server?.closeAllConnections?.(); server = starting = browser = undefined; } // also when Chrome never started
}
module.exports = { serve, context, watch, close, origin, blocked, reached };
