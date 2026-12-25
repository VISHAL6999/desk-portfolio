// Step 03B: the new screens with the keyboard, for accessibility, light and dark, at three sizes. An automatic check doesn't prove full accessibility
const { desk, close } = require("../support/desk.cjs"), { steps, say, odd, assert, test } = require("../support/approval.cjs"); test.after(close);
let axe = ""; try { axe = require("node:fs").readFileSync(require("../support/env.cjs").axe, "utf8"); } catch { }
for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]]) test(`Approvals, identity check and history follow the accessibility rules at ${width}`, { skip: axe ? false : "axe-core is not installed, see docs/TESTING.md" }, async () => {
  const d = await desk({ say, width, height }), s = steps(d), f = d.f(); try {
    d.mail(odd, "csm", "Nobody can sign in.", { name: "Dana Reed" }); d.mail("lee@x.example", "csm", "We were charged twice.", { name: "Lee" }); d.mail("harlow", "csm", "We were charged twice for December."); d.mail("quillon", "csm", "We were charged for users."); await d.deliver(560); await s.all("charged", "marrick"); await s.draft("Charged"); await f.fill("#rq-n", "Solved"); await f.click("#rq-no"); await s.approve("Charged"); await s.answer({ error: "Salesforce refused it." }); await f.evaluate(axe);
    const check = async where => { await d.p.waitForTimeout(350); const v = await f.evaluate(async () => (await axe.run({ include: [["#view"], ["#sheet"]] }, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target + " " + n.failureSummary).join(" ")}`)); assert.deepEqual(v, [], where); assert.ok(await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where}: nothing is wider than the screen`); };
    for (const m of ["light", "dark"]) {
      await f.evaluate(m => { document.documentElement.dataset.theme = m; }, m); await d.open("home"); await check(`overview ${m}`); await d.open("flow"); if (!await f.locator("#ap-old").evaluate(x => x.open)) await f.locator("#ap-old > summary").click(); await check(`approvals ${m}`); await f.locator("[data-dec]").first().click(); await check(`decided ${m}`); await d.open("flow"); await f.locator("#view [data-ask1]").first().click(); await f.evaluate(() => document.querySelectorAll("#sheet details").forEach(x => { x.open = true; })); await check(`draft ${m}`);
      await s.review("sign in"); await check(`customer ${m}`); if (m === "light") await s.match("harlow"); await check(`identity ${m}`);
    }
    assert.deepEqual(d.errs, []);
  } finally { await d.close(); }
});
test("a draft can be approved with the keyboard alone, and Escape sends nothing", async () => {
  const d = await desk({ say }), s = steps(d), f = d.f(); try {
    d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); await d.open("flow"); await f.locator("#view [data-ask1]").first().focus(); await d.p.keyboard.press("Enter"); await f.locator("#sheet[open]").waitFor(); await d.p.keyboard.press("Escape"); await d.p.waitForTimeout(80); assert.equal(await f.locator("#sheet[open]").count(), 0); assert.deepEqual(await d.sentOut(), []);
    await f.locator("#view [data-ask1]").first().focus(); await d.p.keyboard.press("Enter"); let on = ""; for (let i = 0; i < 40 && on !== "rq-ok"; i++) { await d.p.keyboard.press("Tab"); on = await f.evaluate(() => document.activeElement.id); } assert.equal(on, "rq-ok", "the button is reached with Tab"); const ring = await f.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== "none" && c.outlineWidth !== "0px" || c.boxShadow !== "none"; }); assert.ok(ring, "the focus can be seen"); await d.p.keyboard.press("Enter"); await d.p.waitForTimeout(100); assert.equal((await s.tickets()).length, 1);
  } finally { await d.close(); }
});
