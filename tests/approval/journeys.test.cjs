// Step 03B, the journeys A to G in the complete page: the simulated company, its simulated Salesforce, and Desk. Nothing outside this page is reached
const test = require("node:test"), assert = require("node:assert"), { company, close } = require("../support/company.cjs"), { steps } = require("../support/approval.cjs"); test.after(close);
const odd = "dana.reed@new-client.example";
const go = (name, o, f) => test(name, async () => {
  const a = await company({ seed: 5, ...o }); try {
    await a.toDesk(); const s = steps(a), w = {
      mail: (from, to, body, x = {}) => a.p.evaluate(async m => { W.t += 5; const n = 90000 + W.mails.length; W.mails.push({ id: `m${n}`, th: `j${n}`, t: W.t, subject: "Message", ...m }); feed(); await new Promise(r => setTimeout(r, 500)); }, { from, to, body, ...x }),
      cases: () => a.p.evaluate(() => W.cases.map(k => ({ id: k.id, no: k.no, c: k.c, team: k.team, ops: k.ops, log: k.log.map(l => l.text) }))), world: f => a.p.evaluate(f), feed: () => a.p.evaluate(async () => { W.t += 5; feed(); await new Promise(r => setTimeout(r, 400)); }),
      drafts: () => a.json("S.pend.map(p=>({id:p.m.id,type:p.x.type,level:p.x.level,done:S.ag.done[p.x.id]||'',st:p.st||'',out:p.out?.state||''}))"), async reload() { await a.p.waitForTimeout(1800); await a.p.reload(); await a.f().waitForFunction(() => window.__ev && !document.documentElement.classList.contains("wait")); await a.toDesk(); await a.p.waitForTimeout(400); }
    };
    await f(a, s, w); assert.deepEqual(a.errs, []);
  } finally { await a.close(); }
});
const problem = level => `Object.values(Problems.list).find(x=>x.level===${JSON.stringify(level)}&&x.team!=="Customer Success").open`;

go("Journey A: unknown person, customer, identity, draft, approval, ticket, history", {}, async (a, s, w) => {
  const text = await a.p.evaluate(problem("High")); await w.mail(odd, "csm", text); assert.equal((await w.cases()).length, 0); await s.review(text.slice(0, 20)); await s.match("harlow"); assert.equal((await w.drafts()).length, 0); await s.verify("contact", "Called the main contact"); assert.equal((await w.cases()).length, 0, "a checked identity opens no ticket"); assert.equal((await w.drafts()).length, 1);
  await s.approve(""); await a.p.waitForTimeout(300); const [k, ...more] = await w.cases(); assert.equal(more.length, 0); assert.equal(k.c, "harlow"); assert.equal(k.ops[0], await a.json("S.pend[0].out.op")); assert.equal((await w.drafts())[0].out, "sent"); await w.reload(); await w.feed(); assert.equal((await w.cases()).length, 1);
  await a.open("all"); await a.f().locator("#view [data-req]").first().click(); await a.f().locator("#trace > summary").click(); const t = await s.sheet(); assert.ok(t.includes(k.no)); for (const x of ["Approved by Test CSM", "Identity confirmed", "Called the main contact", odd]) assert.ok(t.includes(x), x);
});
go("Journey B: a possible emergency from an unknown person is shown at once and opens nothing", { ai: "down" }, async (a, s, w) => {
  await w.mail(odd, "csm", "Our entire company is unable to access the system. Nobody has been able to work since this morning."); assert.match(await a.f().locator("#pop").innerText(), /Potentially Critical/); await a.open("home"); assert.match(await a.f().locator(".urg").innerText(), /not verified/); for (let i = 0; i < 4; i++) await w.feed(); await w.reload(); await w.feed();
  assert.deepEqual(await w.cases(), []); assert.deepEqual(await w.drafts(), []); await a.open("agent"); assert.match(await a.f().locator("#needs-review").innerText(), /Potentially Critical[\s\S]*Unverified contact/);
});
go("Journey C: without the AI, praise is not Critical and opens nothing", { ai: "down" }, async (a, s, w) => {
  await w.mail("harlow", "csm", "Everyone on our team loves the new report. Nobody misses the old one."); for (let i = 0; i < 3; i++) await w.feed(); const [d] = await w.drafts(); assert.notEqual(d.level, "Critical"); assert.equal(d.type, "important"); assert.deepEqual(await w.cases(), []); assert.equal(await a.f().locator(".urg").count(), 0);
});
go("Journey D: without the AI, a real emergency is suggested, marked, approved once, and opens one ticket", { ai: "down" }, async (a, s, w) => {
  await w.mail("harlow", "csm", "Nobody can sign in since eight o'clock. The whole office is waiting."); assert.equal((await w.drafts())[0].level, "Critical"); await w.feed(); assert.deepEqual(await w.cases(), []); await s.draft("sign in"); assert.match(await s.sheet(), /AI analysis is unavailable\.[\s\S]*Rule-based fallback/); await a.f().click("#rq-ok"); await a.p.waitForTimeout(300); await w.feed(); const k = await w.cases(); assert.equal(k.length, 1); assert.equal(k[0].team, "Support");
});
go("Journey E: a ticket that a department opened, and another message about it: one ticket, no approval", {}, async (a, s, w) => {
  const text = await a.p.evaluate(problem("Normal")); await w.mail("harlow", "mina", text, { th: "E1", id: "m80001" }); await a.p.evaluate(() => { E.ticket(W, { th: "E1", c: "harlow", subject: "From the department", team: "Support", text: "Mina works on it." }); feed(); }); await a.p.waitForTimeout(500); assert.equal((await w.cases()).length, 1); await w.mail("harlow", "csm", text, { th: "E1", id: "m80002" }); await w.feed();
  assert.equal((await w.cases()).length, 1); assert.equal(await a.json("S.reqs.length"), 1); const r = await a.json("({no:S.reqs[0].no,texts:S.reqs[0].items.map(i=>i.text)})"); assert.equal(r.no, (await w.cases())[0].no); assert.ok(r.texts.filter(t => t === text).length >= 2, "both messages are on the ticket"); assert.equal(await a.json(`(S.trail||[]).filter(e=>e.type==="approved").length`), 0); assert.equal(await a.json("draftRows().length"), 0);
});
go("Journey F: a rejected draft stays readable and opens nothing after a refresh", {}, async (a, s, w) => {
  const text = await a.p.evaluate(problem("High")); await w.mail("harlow", "csm", text); await s.draft(""); await a.f().fill("#rq-n", "Solved by phone"); await a.f().click("#rq-no"); await w.reload(); for (let i = 0; i < 3; i++) await w.feed(); assert.deepEqual(await w.cases(), []); assert.equal(await a.json("draftRows().length"), 0); await a.open("flow"); await a.f().locator("#ap-old > summary").click(); await a.f().locator("[data-dec]").click(); const t = await s.sheet(); for (const x of [text.slice(0, 40), "Solved by phone", "Test CSM"]) assert.ok(t.includes(x), x);
});
go("Journey G: a double approval and a late answer make one ticket", {}, async (a, s, w) => {
  const text = await a.p.evaluate(problem("High")); await w.mail("harlow", "csm", text); await s.draft(""); await a.f().evaluate(() => { window.late = []; window.postMessage = m => { late.push(m.world); }; }); // from here on, no answer of the company arrives
  await a.f().locator("#rq-ok").dblclick(); await a.p.waitForTimeout(300); assert.equal((await w.cases()).length, 1); assert.equal((await w.drafts())[0].out, "sending"); const id = (await w.drafts())[0].id;
  assert.match(await a.ev(`Gate.approve(${JSON.stringify(id)},{})`), /already has a ticket/); // the same request arriving twice, as after a lost connection
  await a.p.evaluate(() => { const k = W.cases[0]; acts.push({ act: "ticket", x: { th: k.th, c: k.c, subject: k.subject, team: k.team, text: "again", op: k.ops[0] } }); doActs(); }); await a.p.waitForTimeout(200); const k = await w.cases(); assert.equal(k.length, 1); assert.ok(!k[0].log.includes("again"));
  const held = await a.f().evaluate(() => late.filter(x => x === "done").length); assert.ok(held >= 2); await w.reload(); await w.feed(); assert.equal((await w.cases()).length, 1); assert.equal((await w.drafts())[0].out, "sent"); assert.equal(await a.json("S.reqs.length"), 1);
});
test("Both looks: the old look asks for the same checks and the same approval", async () => {
  const a = await company({ seed: 5, ai: "down" }); try {
    await a.toDesk(); await a.p.waitForTimeout(300); await a.p.evaluate(async from => { W.t += 5; W.mails.push({ id: "m90001", th: "o1", t: W.t, from, to: "csm", subject: "Sign in", body: "Nobody can sign in since eight o'clock." }); feed(); await new Promise(r => setTimeout(r, 2200)); }, odd); await a.p.locator("#look").evaluate(x => x.click()); await a.p.waitForTimeout(900);
    const f = a.f(), tab = t => f.locator(`#tab-${t}`).evaluate(x => x.click()); assert.match(f.url(), /desk\/index\.html/); const s = steps({ f: a.f, p: a.p, open: async t => { await tab(t); await a.p.waitForTimeout(100); } }), n = () => a.p.evaluate(() => W.cases.length);
    await s.all("sign in", "harlow"); assert.equal(await n(), 0); await tab("flow"); await f.locator("#view [data-do]").first().click(); await a.p.waitForTimeout(100); const t = await f.locator("#view").innerText(); assert.match(t, /Rule-based fallback/); assert.match(t, /Verified by CSM/); assert.match(t, /eight o'clock/); await f.locator("#rq-ok").first().click(); await a.p.waitForTimeout(400); assert.equal(await n(), 1); assert.deepEqual(a.errs, []);
  } finally { await a.close(); }
});
// What the code review found, CR-5: two approvals can end on one ticket
test("CR-5 Salesforce remembers every approval on a ticket, not only the first", async () => {
  const a = await company({ seed: 5, ai: "down" }); try {
    const r = await a.p.evaluate(() => { const x = { c: "harlow", subject: "One", team: "Support", text: "First", th: "z1", op: "T-1" }, k = E.ticket(W, x), y = { ...x, k: k.id, th: "z2", op: "T-2", text: "Second" }, again = E.ticket(W, y); E.ticket(W, y); return { same: k === again, n: W.cases.length, first: W.cases[0].log.map(l => l.text), ops: W.cases[0].ops }; }); assert.equal(r.n, 1); assert.ok(r.same); assert.deepEqual(r.ops, ["T-1", "T-2"]); assert.equal(r.first.filter(t => t === "Second").length, 1, "a repeated approval adds nothing");
  } finally { await a.close(); }
});
