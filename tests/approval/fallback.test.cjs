// Step 03B, scenarios 12 to 20: what the simple rules may do when the AI can't help
const { run, assert, test } = require("../support/approval.cjs"); test.after(require("../support/desk.cjs").close);
const off = { say: null }, praise = "Everyone on our team loves the new report.", budget = "We went over budget and nobody got a warning.", real = "Nobody can sign in since eight o'clock. The whole office is waiting.";
const open = async d => (await d.drafts()).filter(p => !p.done);

run("S-12 S-17 praise is no complaint, whatever big words it uses", async (d, s) => {
  const all = [["harlow", praise], ["quillon", "Everybody here is happy with the search. Nobody misses the old one."], ["marrick", "All of us love it, thank you!"]]; for (const [c, t] of all) d.mail(c, "csm", t); await d.deliver(560);
  const p = await open(d); assert.equal(p.length, 3, "all three are kept for the CSM"); assert.ok(p.every(x => x.level !== "Critical"), JSON.stringify(p.map(x => x.level))); assert.deepEqual(await d.sentOut(), []); assert.equal(p.find(x => x.text === praise).type, "important", "no ticket is prepared for praise"); await d.open("agent"); assert.match(await d.text(), /The AI didn't read it, so please look at it yourself/);
}, off);
run("S-13 S-18 an unclear message is not guessed, and one word is never enough", async (d, s) => {
  d.mail("harlow", "csm", budget); d.mail("quillon", "csm", "Nobody told me about the new form."); await d.deliver(560); const p = await open(d); assert.equal(p.length, 2); assert.ok(p.every(x => x.level !== "Critical")); assert.equal(p[0].sure, false); assert.deepEqual(await d.sentOut(), []);
  assert.match((await s.stop(p[0].id)).join(" "), /isn't sure what this is about/); await d.open("flow"); assert.match(await d.text(), /Desk isn't sure/);
}, off);
run("S-14 S-16 S-19 a real emergency is suggested as Critical, marked as rules, and waits", async (d, s) => {
  d.mail("harlow", "csm", real); await d.deliver(560); const [p] = await open(d); assert.equal(p.level, "Critical"); assert.deepEqual(await d.sentOut(), []); assert.equal((await d.reqs()).length, 0); assert.ok((await d.json("S.notes")).some(n => n.id === p.id && /needs your approval/.test(n.text)));
  await d.open("flow"); assert.match(await d.text(), /Rule-based fallback/); await d.f().locator("#view [data-ask1]").first().click(); const t = await s.sheet(); assert.match(t, /AI analysis is unavailable\. This draft was prepared using business rules and requires your review\./); assert.match(t, /Suggested by\s+Rule-based fallback/); assert.doesNotMatch(t, /Desk AI|\d+ ?%|confidence/i);
  for (const m of [600, 660, 720]) await d.deliver(m); assert.deepEqual(await d.sentOut(), [], "waiting doesn't change that"); await d.f().click("#rq-ok"); assert.equal((await s.tickets()).length, 1);
}, off);
for (const [name, x] of [["an unknown level", { level: "Mega" }], ["a quote that isn't there", { quote: "something nobody wrote" }], ["an unknown department", { team: "Marketing" }], ["no title", { title: "" }]])
  run(`S-15 an AI answer with ${name} is not used, and says so`, async (d, s) => { d.mail("harlow", "csm", real); await d.deliver(560); const [p] = await open(d); assert.equal((await s.pend()).a.by, "rules"); await s.draft("Nobody"); assert.match(await s.sheet(), /The AI's answer could not be used\. This draft was prepared using business rules/); assert.deepEqual(await d.sentOut(), []); assert.ok(p.title); }, { say: [["nobody", x]] });
run("S-20 an old save with automatic sending switched on sends nothing", async (d, s) => {
  await d.ev("S.auto.submit=true"); const old = JSON.parse(await d.save()); old.auto.submit = true; await d.reload(JSON.stringify(old)); assert.equal(await d.ev("'submit' in S.auto"), false, "the old choice is gone"); await d.ev("S.auto.submit=true"); // even if something sets it again
  d.mail("harlow", "csm", real); d.mail("quillon", "csm", "The search is broken."); await d.deliver(560); assert.equal((await open(d)).length, 2); assert.deepEqual(await d.sentOut(), []); await d.open("flow"); assert.equal(await d.f().locator("[data-auto=submit]").count(), 0);
}, off);
