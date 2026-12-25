// The complete page: the virtual company with Desk inside, on a fast clock, with a scripted AI. Tests can also read the state of the company and add an email to it.
const B = require("./browser.cjs"), D = require("./desk.cjs"), fs = require("fs"), env = require("./env.cjs");
const change = (f, t) => { if (f !== "/index.html") return D.change(f, t); if (!t.includes("ms: 2000 }")) throw new Error("The speed setting is gone from index.html"); const end = "\n}\n</script></body></html>"; if (!t.includes(end)) throw new Error("The place for the test hook is gone from index.html"); return t.replace("ms: 2000 }", "ms: 4 }").replace(end, m => `\nfor (const [k, get] of Object.entries({ W: () => W, E: () => E, feed: () => feed, acts: () => acts })) Object.defineProperty(window, k, { get });${m}`); };
// Runs in the page before the app starts. ai: "good" reads almost perfectly, "down" always fails, "" is not there
const setup = o => {
  if (parent !== window) return;
  if (o.dump) { localStorage["virtual-company-1"] ??= o.dump[0]; localStorage["virtual-company-desk-1"] ??= o.dump[1]; }
  else if (o.seed) localStorage["virtual-company-1"] ??= JSON.stringify({ run: "s" + o.seed, t: 480, on: false, n: 0, rng: o.seed, q: [], seen: {}, mails: [], probs: [], cases: [] });
  window.__prompts = []; const read = t => {
    const msg = JSON.parse(t.match(/\nMessage: (.*)/)[1]), open = JSON.parse(t.split("Open requests of this customer: ")[1]), b = { kind: "Problem", sure: true, match: null, team: "Support", level: "Normal", why: "work is slower", title: msg.split(/[.!?]/)[0].slice(0, 60), quote: msg.split(" ").slice(0, 5).join(" "), next: "Look", reply: "Hi, I am on it.", handoff: "Please look" };
    if (/half an hour|works for me|can't make it then|about our meeting/i.test(msg)) return { ...b, kind: "Meeting", team: "You", level: "Low" };
    const hit = Object.values(Problems.list).find(x => msg.includes(x.open.slice(0, 30))); if (open.length && (!hit || open.some(q => JSON.stringify(q).includes(hit.open.slice(0, 20))))) return { ...b, match: open[0].id };
    return hit ? { ...b, team: hit.team === "Customer Success" ? "You" : hit.team, level: hit.level } : { ...b, kind: "Nothing", team: "You", level: "Low" };
  };
  const answer = async t => {
    __prompts.push(t.slice(0, 200)); await new Promise(r => setTimeout(r, 3)); if (o.ai === "down") throw { code: "rate_limited" };
    if (/daily briefing/.test(t)) { if (o.brief === "off") throw { code: "sampling_failed" }; const f = JSON.parse(t.split("Facts: ")[1]); return { summary: o.brief === "bad" ? "You have 987 open tickets." : `You have ${f.open_tickets} open tickets, and ${f.late} are late. Start with ${f.start_with.contact} at ${f.start_with.customer}.` }; }
    return /You read every customer email/.test(t) ? read(t) : { body: "" };
  };
  window.claude = { use: async k => k === "user" ? { id: async () => "u", profiles: async () => ({ u: { name: "Test CSM" } }) } : k === "sample" && o.ai ? { json: answer } : null };
};
async function company({ seed, ai = "good", dump, brief, width = 1440, height = 900, dark, now } = {}) {
  await B.serve(change); const c = await B.context({ viewport: { width, height }, colorScheme: dark ? "dark" : "light" }), p = await c.newPage(), errs = B.watch(p); p.setDefaultTimeout(8000);
  if (now) await p.clock.setFixedTime(new Date(now));
  await p.addInitScript(setup, { seed, ai, brief, dump: dump ? JSON.parse(fs.readFileSync(env.dump(dump), "utf8")) : null }); await p.goto(B.origin() + "/");
  await p.waitForSelector("nav [data-env=desk]"); const f = () => p.frames().find(x => x.url().includes("/desk/")); await f().waitForFunction(() => window.__ev && !document.documentElement.classList.contains("wait")); await p.waitForTimeout(300);
  const ev = s => f().evaluate(s => window.__ev(s), s), json = async s => JSON.parse(await ev(`JSON.stringify(${s})`));
  const a = {
    p, c, f, ev, json, errs, world: () => p.evaluate(() => JSON.parse(localStorage["virtual-company-1"])), saved: () => p.evaluate(() => { const x = localStorage["virtual-company-desk-1"]; return x ? JSON.parse(JSON.parse(x).json) : null; }),
    home: () => p.evaluate(() => document.querySelector("h1 button").click()), async toDesk() { await p.click("nav [data-env=desk]"); await p.waitForTimeout(300); },
    async open(tab) { await ev(`{const s=document.querySelector("#sheet");s.open&&s.close();go(${JSON.stringify(tab)})}`); await p.waitForTimeout(120); }, clock: () => p.textContent("#clock"),
    // The same marker as in desk.cjs: when it is back, the company has received every message Desk sent before
    async sync(what = "messages", ms = 5000) {
      const back = await p.evaluate(ms => new Promise(ok => { const w = document.querySelector("#desk").contentWindow, n = window.__marks = (window.__marks || 0) + 1, end = v => { removeEventListener("message", got); clearTimeout(late); ok(v); }, got = e => { if (e.source === w && e.data?.synced === n) end(true); }, late = setTimeout(() => end(false), ms); addEventListener("message", got); w.postMessage({ sync: n }, "*"); }), ms);
      if (!back) throw new Error(`Desk's messages did not arrive in the company within ${ms} ms. The test waited for: ${what}`);
    },
    // From "Start shift" to the end of the day. stop(clock) can end the wait earlier
    async shift({ busy, go = "#start", stop } = {}) {
      await a.home(); if (busy) await p.selectOption("#kind", "1"); await p.click(go); const t0 = Date.now();
      for (; ;) { await p.waitForTimeout(40); const s = await p.evaluate(() => ({ c: document.querySelector("#clock")?.textContent || "", end: !!document.querySelector("#start") })); if (s.end) break; if (stop?.(s.c)) return s.c; if (Date.now() - t0 > 60000) throw new Error("The shift did not end within a minute, clock " + s.c); }
      await p.waitForTimeout(1800); return "end"; // the page saves 1.5 seconds after the last change
    }, close: () => c.close()
  };
  return a;
}
module.exports = { company, close: B.close };
