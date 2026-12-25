// Takes the reference pictures: every important screen at three sizes, with one saved day.
// node tests/screens.cjs            into tests/results/screens
// node tests/screens.cjs --baseline into tests/baseline/screens (only when a new look is agreed)
const fs = require("fs"), path = require("path"), env = require("./support/env.cjs"), { company, close } = require("./support/company.cjs");
const dir = process.argv.includes("--baseline") ? path.join(__dirname, "baseline/screens") : path.join(env.results, "screens"), sizes = { desktop: [1440, 900], tablet: [1024, 768], mobile: [390, 844] }, notes = [];
const id = (a, s) => a.ev(s), list = [
  ["01-dashboard", a => a.open("home")], ["02-customers", a => a.open("live")], ["03-customer-profile", a => id(a, `go("live","marrick")`)], ["04-tickets", a => a.open("all")],
  ["05-ticket-details", async a => { await a.open("all"); await id(a, `openAt({req:openRows()[0].id})`); }], ["06-approvals", a => a.open("flow")], ["07-approval-panel", async a => { await a.open("flow"); await id(a, `openAt({ask1:toApprove().find(q=>!unsure(q.x)).id})`); }],
  ["08-departments", a => a.open("dept")], ["09-department-support", async a => { await a.open("dept"); await a.f().locator('#view [data-at="Support"]').first().click(); }], ["10-overdue-tickets", async a => { await a.open("all"); await a.f().locator(".tbs [data-tb=late]").click(); }],
  ["11-reports", a => a.open("report")], ["12-daily-briefing", async a => { await a.open("home"); await a.f().locator(".br1").scrollIntoViewIfNeeded(); }], ["13-notifications", async a => { await a.open("home"); await a.f().locator("#bell").click(); }], ["14-rules-and-settings", a => a.open("rules")], ["15-email-and-meetings", a => a.open("agent")], ["16-plan-my-day", a => a.open("day")], ["17-search", async a => { await a.open("home"); await a.f().locator("#gsb").click(); await a.f().fill("#gs", "inv"); }],
  ["20-company-start", a => a.home()], ["21-company-customers", a => a.p.click("nav [data-env=customers]")], ["22-company-departments", a => a.p.click("nav [data-env=departments]")], ["23-company-csm", a => a.p.click("nav [data-env=csm]")], ["24-company-ai-test", a => a.p.click("nav [data-env=exam]")], ["25-company-end-check", async a => { await a.home(); await a.p.click("text=See the check"); }]
];
(async () => {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await Promise.all(Object.entries(sizes).map(async ([size, [width, height]]) => {
    // A fixed clock, a saved day and local fonts, so the same app gives the same picture
    const a = await company({ dump: "76", ai: "good", brief: "good", width, height, now: "2026-12-23T18:00:00-08:00" }); await a.toDesk(); await a.p.waitForTimeout(500);
    for (const [name, go] of list) {
      const n0 = a.errs.length; try {
        await a.ev('bellBox(false);document.querySelector("#cmd").open&&document.querySelector("#cmd").close()'); await go(a); await a.p.waitForTimeout(250); const f = /^2/.test(name) ? a.p : a.f(), m = await f.evaluate(() => {
          const W = innerWidth, seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && e.offsetParent; };
          const cut = [...document.querySelectorAll("button,h1,h2,h3,p,td,th,label,b,strong")].filter(e => seen(e) && e.scrollWidth > e.clientWidth + 1 && ["hidden", "clip"].includes(getComputedStyle(e).overflowX)); const small = [...document.querySelectorAll("button,select,input:not([type=checkbox]):not([type=radio])")].filter(e => seen(e) && (e.getBoundingClientRect().height < 24));
          return { over: document.documentElement.scrollWidth - W, cut: cut.map(e => e.innerText.slice(0, 40)).slice(0, 4), cutN: cut.length, small: small.length, broken: [...document.images].filter(i => !i.complete || !i.naturalWidth).length, ownFont: [...document.fonts].some(x => x.status === "loaded") };
        });
        await a.p.screenshot({ path: path.join(dir, `${name}-${size}.png`) }); notes.push({ screen: name, size, ...m, errors: a.errs.slice(n0) });
      } catch (e) { notes.push({ screen: name, size, failed: String(e).split("\n")[0].slice(0, 160) }); }
    } await a.close();
  }));
  await close(); notes.sort((x, y) => (x.screen + x.size).localeCompare(y.screen + y.size)); fs.writeFileSync(path.join(dir, "notes.json"), JSON.stringify(notes, null, 1));
  const ok = notes.filter(n => !n.failed), bad = notes.filter(n => n.failed); console.log(`${ok.length} pictures in ${path.relative(env.root, dir)}, ${bad.length} failed, ${ok.filter(n => n.over > 0).length} wider than the screen, ${ok.filter(n => n.errors.length).length} with page errors`); for (const b of bad) console.log(b.screen, b.size, b.failed); process.exit(bad.length ? 1 : 0);
})();
