// Step 03A: tickets that name people, departments or customers Desk doesn't know. Every record is invented
const test = require("node:test"), assert = require("node:assert"), { desk, close } = require("../support/desk.cjs"); test.after(close);
const run = (name, f) => test(name, async () => { const d = await desk(); try { await f(d); assert.deepEqual(d.errs, [], "no errors on the page"); } finally { await d.close(); } });
const finished = async d => assert.equal(await d.caught(), d.sent(), "every delivery is finished"), staff = ["Mina Cole", "Theo Lang", "Paul Hess", "Joel Park", "Irene Walsh", "Ana Reyes", "Samir Nasser", "Nadia Flores", "Lena Brook"];
const start = async (d, x) => { d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(560); const k = d.ticket({ status: "In progress", ...x }); await d.deliver(600); return k; }, panel = async d => { const [r] = await d.reqs("harlow"); await d.open("all"); await d.f().locator(`#view [data-req="${r.id}"]`).first().click(); return d.f().locator("#sheet").innerText(); };

run("R-05 an unknown owner is shown as not verified", async d => {
  await start(d, { owner: "newguy" }); await finished(d); const [r] = await d.reqs("harlow"); assert.equal(r.person, "newguy (not verified)"); const t = await panel(d); assert.match(t, /newguy \(not verified\)/); assert.doesNotMatch(t, /undefined|null/);
  const [v] = await d.reviews(); assert.equal(v.kind, "person"); assert.equal(v.raw.owner, "newguy"); assert.equal(v.about, r.id); assert.equal(v.c, "harlow");
  assert.equal(await d.ev(`Object.values(S.prep).some(p=>/newguy/.test(p.draft||""))`), false, "the name is in no message to the customer");
});
run("R-06 an unknown writer of a note is kept with text and time", async d => {
  await start(d, { owner: "mina", log: [{ t: 575, who: "mina", text: "I took it." }, { t: 590, who: "newguy", name: "Robin Vale", text: "The storage was full." }] }); await finished(d);
  const n = (await d.reqs("harlow"))[0].items.filter(i => /note/i.test(i.via)); assert.deepEqual(n.map(i => [i.who, i.text, i.t]), [["Mina Cole", "I took it.", "9:35 AM"], ["Robin Vale (not verified)", "The storage was full.", "9:50 AM"]]); assert.equal((await d.reviews())[0].notes[0].text, "The storage was full.");
});
run("R-07 a known customer keeps the customer, ticket and history when the colleague is unknown", async d => {
  await start(d, { owner: "newguy", log: [{ t: 590, who: "newguy", text: "I am on it." }] }); const [r] = await d.reqs("harlow"); assert.equal(r.c, "harlow"); assert.equal(r.team, "Support"); assert.equal(r.state, "live"); assert.ok(r.items.some(i => i.text === "Our upload fails.")); assert.ok(r.items.some(i => i.text === "I am on it.")); assert.equal((await d.reviews()).length, 1, "one person on one ticket is one review");
  for (const t of ["home", "flow", "all", "live", "agent", "day", "dept", "report"]) { await d.open(t); assert.doesNotMatch(await d.text(), /\bundefined\b|\bnull\b|This page didn't open/, t); }
});
run("R-08 updates by known colleagues continue after an unknown one", async d => {
  const k = await start(d, { owner: "newguy", log: [{ t: 590, who: "newguy", text: "I am on it." }] }); k.owner = "mina"; k.log.push({ t: 610, who: "mina", text: "I found the cause." }); await d.deliver(620); let [r] = await d.reqs("harlow"); assert.equal(r.person, "Mina Cole"); assert.ok(r.items.some(i => i.who === "Mina Cole" && i.text === "I found the cause."));
  k.log.push({ t: 640, who: "mina", text: "It works again." }); k.status = "Solved"; await d.deliver(660); [r] = await d.reqs("harlow"); assert.equal(r.state, "review"); assert.equal(r.items.filter(i => i.text === "I am on it.").length, 1); await finished(d);
});
run("R-17 an unknown owner never becomes a known colleague", async d => {
  for (const x of [{ owner: "min" }, { owner: "x9", ownerName: "Mina Cole" }, { owner: "constructor" }, { owner: "", ownerName: "Mina" }, { owner: "quillon" }]) { d.world.mails.length = d.world.cases.length = 0; d.world.run = JSON.stringify(x); d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(560); d.ticket({ status: "In progress", ...x }); await d.deliver(600); const [r] = await d.reqs("harlow"); assert.ok(!staff.includes(r.person) && r.person !== "Nobody yet", `${JSON.stringify(x)}: ${r.person}`); if (x.owner !== "quillon") assert.match(r.person, /\(not verified\)$/); }
});
run("R-22 the CSM confirms a person, and only this ticket changes", async d => {
  await start(d, { owner: "newguy", log: [{ t: 590, who: "newguy", text: "I am on it." }] }); await d.open("agent"); await d.f().locator("#needs-review [data-rev]").click(); await d.f().click("#sheet [data-rvyes]"); let [r] = await d.reqs("harlow"); assert.equal(r.person, "newguy"); await d.deliver(620); [r] = await d.reqs("harlow"); assert.equal(r.person, "newguy", "also after the next delivery"); assert.deepEqual(await d.sentOut(), []);
  d.mail("quillon", "mina", "Our search is broken.", { th: "B" }); await d.deliver(640); d.ticket({ id: "k2", c: "quillon", th: "B", status: "In progress", owner: "newguy" }); await d.deliver(660); assert.equal((await d.reqs("quillon"))[0].person, "newguy (not verified)");
});
run("R-23 when an unknown owner is late, Desk asks the head of the department", async d => {
  await start(d, { owner: "newguy" }); await d.deliver(540 + 1440 * 2); const [r] = await d.reqs("harlow"), t = await d.json(`(r=>{const x=said({r,j:judge(r)});return {to:x.to,draft:x.draft,kind:judge(r).kind}})(get(${JSON.stringify(r.id)}))`); assert.equal(t.kind, "stuck"); assert.equal(t.to, "Paul Hess"); assert.doesNotMatch(t.draft, /newguy/);
});
run("R-24 an unknown department keeps the ticket where it was", async d => {
  const k = await start(d, { owner: "mina" }); k.team = "Legal"; await d.deliver(620); const [r] = await d.reqs("harlow"); assert.equal(r.team, "Support"); assert.equal((await d.reviews())[0].kind, "team"); k.team = "Product"; await d.deliver(640); assert.equal((await d.reqs("harlow"))[0].team, "Product"); await finished(d);
});
run("R-25 a ticket of an unknown customer is reviewed, matched and then followed", async d => {
  const k = d.ticket({ c: "newco", th: "Z", subject: "Upload fails", origin: "Phone", owner: "mina", status: "In progress", log: [{ t: 550, who: "mina", text: "They called about uploads." }] }); await d.deliver(560); k.log.push({ t: 565, who: "mina", text: "I am looking." }); await d.deliver(580); await finished(d);
  const [v] = await d.reviews(); assert.equal(v.kind, "customer"); assert.match(v.text, /They called about uploads[\s\S]*I am looking/); await d.open("agent"); await d.f().locator("#needs-review [data-rev]").click(); await d.f().selectOption("#rv-c", "harlow"); await d.f().click("#sheet [data-rvmatch]"); await d.f().selectOption("#rv-m", "crm"); await d.f().click("#sheet [data-rvok]"); await d.p.waitForTimeout(200);
  let [r] = await d.reqs("harlow"); assert.equal(r.items.filter(i => i.text === "I am looking.").length, 1); assert.deepEqual(await d.sentOut(), []); k.status = "Solved"; k.log.push({ t: 600, who: "mina", text: "Fixed." }); await d.deliver(620); const all = await d.reqs("harlow"); assert.equal(all.length, 1); assert.equal(all[0].state, "review");
});
run("R-26 a broken ticket doesn't stop the tickets after it", async d => {
  d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); d.mail("quillon", "mina", "Our search is broken.", { th: "B" }); await d.deliver(560); d.world.cases.push(null, { id: "k0", th: "A", team: "Support", status: "In progress", owner: "mina", log: [null, { who: 5, text: { a: 1 } }] }, { subject: "No number", c: "harlow", log: [] }); d.ticket({ id: "k2", c: "quillon", th: "B", status: "In progress", owner: "theo" }); await d.deliver(600); await d.deliver(620); await finished(d);
  assert.equal((await d.reqs("quillon"))[0].person, "Theo Lang"); assert.equal((await d.reqs("harlow"))[0].person, "Mina Cole"); assert.equal((await d.reviews()).length, 2); await d.open("agent"); assert.doesNotMatch(await d.text(), /undefined|\bnull\b|NaN/);
});
