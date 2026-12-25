// Step 03A: what the code review of Needs Review found. Each of these failed before its repair
const test = require("node:test"), assert = require("node:assert"), { desk, close } = require("../support/desk.cjs"); test.after(close);
const run = (name, f, o = {}) => test(name, async () => { const d = await desk({ say: [["charged", { team: "Billing", level: "High" }], ["nobody can sign in", { team: "Support", level: "Critical" }]], ...o }); try { await f(d); assert.deepEqual(d.errs, [], "no errors on the page"); } finally { await d.close(); } });
const odd = "stranger@new.example", match = (d, v, c) => d.ev(`Live.match(${JSON.stringify(v.id)},${JSON.stringify(c)}),Live.verify(${JSON.stringify(v.id)},"crm")`), openIt = async d => { await d.open("agent"); await d.f().locator("#needs-review .box").first().locator("[data-rev]").first().click(); };

run("C-01 a name or number with code in it can't reach the page through a notification", async d => {
  const bad = `"><img src=x onerror="window.hit=1">`; d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); d.mail(odd, "csm", "Hello.", { id: `m${bad}` }); d.mail("quillon", "csm", "We were charged twice.", { id: `q${bad}` }); await d.deliver(560); d.ticket({ status: "In progress", owner: "", ownerName: `Robert "Bob" ${bad}` }); await d.deliver(600);
  await d.f().locator("#bell").click(); await d.p.waitForTimeout(150); assert.equal(await d.f().evaluate(() => window.hit), undefined); assert.equal(await d.f().locator("img[src=x]").count(), 0);
  await d.f().locator("#bells [data-popgo]", { hasText: "Robert" }).click(); assert.match(await d.f().locator("#sheet[open]").innerText(), /Robert "Bob"/); await d.open("flow"); assert.equal(await d.f().evaluate(() => window.hit), undefined);
});
run("C-02 two messages in one conversation make one draft", async d => {
  d.mail(odd, "csm", "We were charged twice.", { th: "Q" }); d.mail(odd, "csm", "Here is the invoice number.", { th: "Q" }); await d.deliver(560); for (const v of await d.reviews()) await match(d, v, "harlow");
  const p = await d.drafts("harlow"); assert.equal(p.length, 1); assert.match(p[0].text, /charged twice[\s\S]*invoice number/); assert.deepEqual((await d.reviews()).map(v => v.done.out), ["draft", "added"]); assert.deepEqual(await d.sentOut(), []);
});
run("C-02b a message in the conversation of an open ticket points to that ticket", async d => {
  d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(560); d.mail(odd, "mina", "It is the same for me.", { th: "A" }); await d.deliver(580); const [r] = await d.reqs("harlow"); await match(d, (await d.reviews())[0], "harlow");
  assert.equal((await d.reviews())[0].done.out, "same"); assert.equal(await d.ev("S.pend[0].x.match"), r.id); assert.equal((await d.reqs()).length, 1); assert.deepEqual(await d.sentOut(), []);
});
run("C-03 a matched draft still waits for approval when the customer writes again", async d => {
  d.mail(odd, "csm", "Something is strange.", { th: "Q" }); await d.deliver(560); await match(d, (await d.reviews())[0], "harlow"); d.mail("harlow", "csm", "Nobody can sign in.", { th: "Q" }); await d.deliver(600);
  const p = await d.drafts("harlow"); assert.equal(p.length, 1); assert.equal(p[0].level, "Critical"); assert.equal(p[0].done, ""); assert.deepEqual(await d.sentOut(), []); assert.equal(await d.ev("S.pend[0].m.orig.id"), odd);
}, { say: [["nobody can sign in", { team: "Support", level: "Critical" }], ["something is strange", { sure: false }]] });
run("C-04 a ticket that fails again comes back to Needs Review", async d => {
  d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(560); const k = d.ticket({ status: "In progress", owner: "mina" }), broken = async t => { await d.ev("window.keepT=Rules.clock;Rules.clock=()=>{throw new Error('test fault')}"); k.log.push({ t, who: "mina", text: `Note ${t}` }); k.upd = t; try { await d.deliver(t); } finally { await d.ev("Rules.clock=window.keepT"); } };
  await broken(600); const open = async () => (await d.reviews()).filter(v => !v.done).length; if (!(await d.reviews()).length) throw new Error("the fault didn't happen"); assert.equal(await open(), 1); await d.deliver(620); assert.equal(await open(), 0); await broken(640); assert.equal(await open(), 1); const [v] = await d.reviews(); assert.deepEqual(v.log.map(x => x.how), ["solved", "again"]); assert.match(v.text, /Note 640/); await d.deliver(660); assert.equal(await open(), 0); assert.equal((await d.reviews()).length, 1); d.errs.splice(0);
});
run("C-05 a ticket is shown, also when the CSM closed the email before it", async d => {
  d.mail(odd, "csm", "Hello.", { th: "Q" }); await d.deliver(560); await openIt(d); await d.f().click("#sheet [data-rvno]"); d.ticket({ c: "newco", th: "Q", owner: "mina", log: [{ t: 570, who: "mina", text: "They called." }] }); await d.deliver(600); await d.deliver(620); const v = await d.reviews(); assert.equal(v.length, 2); assert.equal(v[1].kind, "customer"); assert.ok(!v[1].done);
});
run("C-05b an email that became a draft, and its ticket, end as one ticket", async d => {
  d.mail(odd, "csm", "We were charged twice.", { th: "Q" }); await d.deliver(560); await match(d, (await d.reviews())[0], "harlow"); d.ticket({ c: "newco", th: "Q", team: "Billing", owner: "", log: [{ t: 590, who: "mina", text: "They called." }] }); await d.deliver(600); assert.equal((await d.reviews()).length, 1, "the CSM already said who this conversation belongs to");
  const r = await d.reqs("harlow"); assert.equal(r.length, 1); assert.equal((await d.drafts("harlow")).filter(p => !p.done).length, 0); assert.ok(r[0].items.some(i => i.text === "They called.")); assert.deepEqual(await d.sentOut(), []);
});
run("C-06 the real writer stays visible when a matched draft becomes a ticket by itself", async d => {
  d.mail(odd, "csm", "We were charged twice.", { th: "Q" }); await d.deliver(560); await match(d, (await d.reviews())[0], "harlow"); d.ticket({ c: "harlow", th: "Q", team: "Billing", status: "In progress", owner: "irene" }); await d.deliver(600);
  const [r] = await d.reqs("harlow"); assert.equal(r.items[0].who, odd); await d.ev(`openAt({req:${JSON.stringify(r.id)}})`); assert.match(await d.f().locator("#sheet").innerText(), /What stranger@new\.example wrote/);
});
run("C-07 a ticket without a number stays one review while it changes", async d => {
  const k = d.ticket({ id: "", c: "harlow", owner: "mina", log: [] }); await d.deliver(560); k.log.push({ t: 570, who: "mina", text: "First note." }); k.upd = 570; await d.deliver(580); assert.equal((await d.reviews()).length, 1); assert.match((await d.reviews())[0].text, /First note/);
  await openIt(d); await d.f().click("#sheet [data-rvno]"); k.log.push({ t: 590, who: "mina", text: "Second note." }); await d.deliver(600); assert.equal((await d.reviews()).length, 1);
});
