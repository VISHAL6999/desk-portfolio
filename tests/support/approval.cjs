// Shared steps for the tests of identity, approval and history. They press the same buttons a person presses
const test = require("node:test"), assert = require("node:assert"), { desk } = require("./desk.cjs");
const odd = "dana.reed@new-client.example", say = [["charged", { team: "Billing", level: "High", title: "Charged twice for December" }], ["nobody can sign in", { team: "Support", level: "Critical", title: "Nobody can sign in" }]];
const run = (name, f, o = {}) => test(name, async () => { const d = await desk({ say, ...o }); try { await f(d, steps(d)); assert.deepEqual(d.errs, [], "no errors on the page"); } finally { await d.close(); } });
const steps = d => {
  const f = () => d.f(), shut = () => f().waitForFunction(() => !document.querySelector("#sheet").open), s = {
    async review(words) { await d.open("agent"); await f().locator("#needs-review .box").first().locator("[data-rev]", { hasText: words }).first().click(); await f().locator("#sheet[open]").waitFor(); },
    async match(c) { if (!await f().locator("#rv-c").isVisible()) await f().locator("#rv-other > summary").click(); await f().selectOption("#rv-c", c); await f().click("#sheet [data-rvmatch]"); await d.p.waitForTimeout(80); },
    async verify(method = "contact", note = "") { await f().selectOption("#rv-m", method); if (note) await f().fill("#rv-w", note); await f().click("#sheet [data-rvok]"); await shut(); },
    async all(words, c) { await s.review(words); await s.match(c); await s.verify(); },
    async draft(words) { await d.open("flow"); await f().locator("#view [data-ask1]", { hasText: words }).first().click(); await f().locator("#sheet[open]").waitFor(); },
    async approve(words) { await s.draft(words); await f().click("#rq-ok"); await d.sync("the approved ticket"); },
    sheet: () => f().locator("#sheet").innerText(), tickets: async () => (await d.sentOut("ticket")).filter(x => x.x.op),
    async answer(x) { const t = await s.tickets(); await d.p.evaluate(m => send({ world: "done", ...m }), { op: t.at(-1).x.op, ...x }); await d.sync("the answer of Salesforce"); },
    trail: type => d.json(`(S.trail||[]).filter(e=>${JSON.stringify(type || "")}===""||e.type===${JSON.stringify(type || "")})`), pend: i => d.json(`S.pend[${i || 0}]`), stop: id => d.json(`Gate.blocks(Gate.draft(${JSON.stringify(id)}))`)
  }; return s;
};
module.exports = { run, steps, say, odd, assert, test };
