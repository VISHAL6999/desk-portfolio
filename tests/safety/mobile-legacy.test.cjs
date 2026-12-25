// Notifications on every screen size, and the older demo that must not touch the current Desk
const { run, assert, test } = require("../support/safety.cjs"), B = require("../support/browser.cjs"), env = require("../support/env.cjs"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const sizes = [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [1440, 900]], long = `A long notice about "${"The monthly report of the finance team stops halfway ".repeat(4)}" for Harlow & Finch Foods, with averyveryveryveryveryveryveryverylongwordthatneverends.`;
const both = (d, a = "Critical, and it needs your approval.", b = "Approved. Sending ticket to Support.") => d.ev(`pop={id:"x",t:"",text:${JSON.stringify(a)}};showPop();toast(${JSON.stringify(b)})`), box = (d, s) => d.f().locator(s).boundingBox(), inside = (b, w, h) => b.x >= 0 && b.y >= 0 && b.x + b.width <= w + .5 && b.y + b.height <= h + .5, apart = (a, b) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y + .5 || b.y + b.height <= a.y + .5;
for (const [w, h] of sizes) run(`S-31 ${w} x ${h}: two notifications at once don't cover each other, and both can be closed`, async d => {
  await both(d); const a = await box(d, "#pop"), b = await box(d, "#toast"); assert.ok(apart(a, b), JSON.stringify([a, b])); for (const x of [a, b]) assert.ok(inside(x, w, h), JSON.stringify(x)); for (const s of ["#pop [data-popx]", "#toast button"]) { const c = await box(d, s); assert.ok(c.height >= 24 && inside(c, w, h)); await d.f().locator(s).click(); } assert.equal(await d.f().locator("#pop").isVisible(), false); assert.equal(await d.f().locator("#toast").isVisible(), false);
}, { width: w, height: h });
for (const [w, h] of sizes) run(`S-32 ${w} x ${h}: a long text can be read to its end`, async d => {
  await both(d, long, long); const a = await box(d, "#pop"), b = await box(d, "#toast"); assert.ok(apart(a, b), JSON.stringify([a, b])); for (const x of [a, b]) assert.ok(inside(x, w, h), JSON.stringify(x));
  for (const s of ["#pop", "#toast"]) assert.deepEqual(await d.f().locator(s).evaluate(e => { e.scrollTop = 1e5; return { wide: e.scrollWidth <= e.clientWidth, end: e.scrollTop + e.clientHeight >= e.scrollHeight - 1 }; }), { wide: true, end: true }); for (const s of ["#pop [data-popx]", "#toast button"]) await d.f().locator(s).click();
}, { width: w, height: h });
run("S-32b Keyboard: Escape and Enter close a notification, and a pointer keeps it open", async d => {
  await both(d); await d.f().locator("#toast button").focus(); await d.p.keyboard.press("Enter"); assert.equal(await d.f().locator("#toast").isVisible(), false); await d.f().locator("#pop [data-popx]").focus(); await d.p.keyboard.press("Escape"); assert.equal(await d.f().locator("#pop").isVisible(), false); assert.equal(await d.f().evaluate(() => document.activeElement.id), "view");
  await d.ev(`toast("Short.")`); await d.f().locator("#toast").hover(); await d.p.waitForTimeout(5200); assert.equal(await d.f().locator("#toast").isVisible(), true);
});
for (const [w, h] of sizes.slice(0, 4)) run(`S-33 ${w} x ${h}: approving and choosing a recipient work beside a notification`, async (d, s, x) => {
  const id = await x.dana(); d.mail("harlow", "csm", "Nobody can sign in since this morning."); await d.deliver(600); await both(d); await s.draft("Nobody can sign in"); for (const q of ["#rq-ok", "#rq-save", "#rq-no"]) { await d.f().locator(q).scrollIntoViewIfNeeded(); assert.ok(inside(await box(d, q), w, h), q); } await d.f().click("#rq-ok"); await d.p.waitForTimeout(80); assert.equal((await s.tickets()).length, 2);
  await both(d); await x.show(id); await d.f().locator("#sheet [data-rcopen]").first().click(); assert.equal(await d.f().locator("#sheet").evaluate(e => e.scrollWidth <= e.clientWidth), true); await d.f().check("#rc-ok"); await d.f().click("#sheet [data-rcyes]"); assert.equal((await x.who(id)).to.id, "harlow");
}, { width: w, height: h });
run("S-33b On a small screen the page can be scrolled until nothing is behind a notification", async d => {
  await d.open("report"); await both(d); const end = () => d.f().evaluate(() => { scrollTo(0, 1e6); const n = document.querySelector("#ntf").getBoundingClientRect(), a = [...document.querySelectorAll("#main button,#main a,#main input")].filter(e => e.offsetParent).at(-1); return !a || a.getBoundingClientRect().bottom <= n.top + 1; }); assert.equal(await end(), true);
}, { width: 375, height: 667 });
// ---- The older demo in csm-request-desk
run("S-34 The older demo can't change the current Desk, its rules or its saved work", async (d, s) => {
  // What the older demo leaves in this browser, with its option to submit alone switched on
  d.mail("harlow", "csm", "Nobody can sign in since this morning."); await d.deliver(560); await d.f().evaluate(() => { const S = { v: 3, data: 2, reqs: [{ id: "OLD-1", title: "From the older demo" }], auto: { submit: true, remind: true }, tab: "home" }; localStorage.setItem("csm-desk-1", JSON.stringify(S)); });
  await d.reload(); assert.equal((await d.json("S.reqs")).length, 0); assert.equal(await d.ev("!!S.auto.submit"), false); await d.deliver(570); assert.equal((await s.tickets()).length, 0); assert.match(await d.ev(`Gate.blocks(Gate.draft(S.pend[0].m.id)).join()`), /needs your approval/); assert.equal(await d.ev(`JSON.stringify(S).includes("OLD-1")`), false);
});
test("S-34b The older demo has no way to the company, and nothing in the current app opens it", () => {
  const dir = path.join(env.root, "csm-request-desk"), old = fs.readdirSync(dir).filter(f => /\.(html|js)$/.test(f)).map(f => fs.readFileSync(path.join(dir, f), "utf8")).join("\n"); assert.doesNotMatch(old, /parent\.postMessage|act:\s*"(mail|ticket)"/); assert.match(old, /data-auto="submit"/, "the old option is why this demo is marked as legacy");
  const vc = path.join(env.root, "virtual-company"); for (const f of ["index.html", "engine.js", "desk/index.html", "desk/new.html"]) assert.doesNotMatch(fs.readFileSync(path.join(vc, f), "utf8"), /csm-request-desk/, f); assert.match(fs.readFileSync(path.join(vc, "../tests/serve.cjs"), "utf8"), /legacy/i); assert.ok(fs.existsSync(path.join(env.root, "docs/LEGACY_DEMO.md")));
});
test("S-34c The files of the older demo are exactly the original ones", () => {
  const list = fs.readFileSync(path.join(env.root, "docs/baseline-files.sha256"), "utf8").trim().split("\n").map(l => l.split(/\s+/)).filter(([, f]) => f.startsWith("csm-request-desk/")); assert.ok(list.length >= 10); for (const [h, f] of list) assert.equal(crypto.createHash("sha256").update(fs.readFileSync(path.join(env.root, f))).digest("hex"), h, f);
});
for (const [w, h] of [[1440, 900], [768, 1024]]) run(`S-35 ${w} x ${h}: every page keeps its layout`, async (d, s, x) => {
  const id = await x.dana(); d.mail("quillon", "csm", "Nobody can sign in."); await d.deliver(600); for (const t of ["home", "flow", "all", "live", "agent", "dept", "report", "rules", "day"]) { await d.open(t); assert.equal(await d.f().evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, t); assert.ok(await d.f().locator("#view").isVisible()); if (w > 1000) assert.ok((await box(d, "#navb")).width > 60, t); }
  await x.show(id); const b = await box(d, "#sheet"); assert.ok(b.width <= 541 && b.x + b.width >= w - 1);
}, { width: w, height: h });
