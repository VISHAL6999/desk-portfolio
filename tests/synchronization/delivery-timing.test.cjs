// The tests of the test helper itself. Desk must be seen to send exactly what it sent, on a fast and on a slow computer, and a missing or wrong message must stay an error.
// The road between Desk and the test is made slower, or loses messages, only here in the test page. Desk is not changed
const { run, assert } = require("../support/safety.cjs"), complaint = "We were charged twice for December.";
const slow = (d, ms) => d.p.evaluate(ms => { const real = window.arrive; window.arrive = m => setTimeout(() => real(m), ms); }, ms);
const lose = (d, kind) => d.p.evaluate(kind => { const real = window.arrive; window.arrive = m => { if (kind === "all" || m.act === kind) (window.lost ||= []).push(m); else real(m); }; }, kind);
const open = async (d, s) => { d.mail("harlow", "csm", complaint); await d.deliver(560); await s.draft("Charged twice"); }, press = d => () => d.f().click("#rq-ok"), state = d => d.json("S.pend[0].out");
const tell = async (d, m) => { await d.p.evaluate(m => send({ world: "done", ...m }), m); await d.sync("the answer of Salesforce"); };
// What a normal test says when it expects one ticket
const oneTicket = async s => assert.equal((await s.tickets()).length, 1, "one ticket"), fails = f => assert.rejects(f, { code: "ERR_ASSERTION" });

for (const [n, ms] of [[1, 0], [2, 15], [3, 50], [4, 100], [5, 250], [6, 500]]) run(`T-0${n} a ticket that arrives after ${ms} ms is seen, and only that one`, async (d, s) => {
  await open(d, s); if (ms) await slow(d, ms); assert.deepEqual(await d.sentOut(), [], "nothing before the approval"); const t0 = Date.now(), sent = await d.sentBy(press(d), "ticket");
  assert.equal(sent.length, 1); assert.equal(sent[0].x.c, "harlow"); assert.equal(sent[0].x.op, (await state(d)).op); await oneTicket(s); assert.ok(Date.now() - t0 >= ms, "it waited for the message");
});
run("T-07 a ticket that never arrives stays an error", async (d, s) => { await open(d, s); await lose(d, "ticket"); await press(d)(); await d.sync("the marker, which is not lost"); assert.equal(await d.p.evaluate(() => window.lost.length), 1, "Desk sent it, and it got lost"); await fails(() => oneTicket(s)); });
run("T-07b when nothing arrives any more, the test stops with a clear message", async (d, s) => {
  await open(d, s); await lose(d, "all"); await press(d)(); await assert.rejects(() => d.sync("the approved ticket", 400), /did not arrive within 400 ms\. The test waited for: the approved ticket\. Arrived so far: nothing\. Last marker back: \d+ of \d+/);
});
run("T-08 a message of another kind is not taken for the ticket", async (d, s, x) => {
  const id = await x.dana(); await x.show(id); await x.change("harlow"); const all = await d.sentBy(() => x.send().click()); assert.deepEqual(all.map(m => m.act), ["mail"], "only an email went out"); await fails(async () => assert.equal(all.filter(m => m.act === "ticket").length, 1));
  assert.deepEqual(await d.sentBy(() => d.open("home"), "ticket"), []);
});
run("T-09 an old confirmation is not taken for a new one", async (d, s) => {
  await open(d, s); await s.approve("Charged twice"); await s.answer({ k: "k1", no: "00001001" }); const [old] = await s.tickets(); assert.match(await d.f().locator("body").innerText(), /Billing received the ticket/, "the old confirmation is on the screen");
  d.mail("quillon", "csm", "Nobody can sign in since this morning."); await d.deliver(600); await s.draft("Nobody can sign in"); await slow(d, 100); assert.deepEqual(await d.sentBy(() => d.open("flow"), "ticket"), [], "looking around sends nothing, although an older ticket is in the list");
  await s.draft("Nobody can sign in"); const [now, ...more] = await d.sentBy(press(d), "ticket"); assert.equal(more.length, 0); assert.notEqual(now.x.op, old.x.op); assert.equal(now.x.c, "quillon"); assert.equal((await d.json("S.pend[1].out")).state, "sending", "the new ticket is not confirmed yet");
});
run("T-10 the same confirmation twice counts once", async (d, s) => {
  await open(d, s); await s.approve("Charged twice"); await slow(d, 50); const { op } = await state(d), m = { op, k: "k1", no: "00001001" }; assert.deepEqual(await d.sentBy(async () => { await tell(d, m); await tell(d, m); }), [], "Desk sends nothing because of it"); await oneTicket(s); assert.equal((await state(d)).state, "sent"); assert.equal((await s.trail("sent")).length, 1);
});
run("T-10b a ticket that really goes out twice is counted twice", async (d, s) => { await open(d, s); await d.p.evaluate(() => { const real = window.arrive; window.arrive = m => { real(m); if (m.act === "ticket") real(m); }; }); await press(d)(); assert.equal((await s.tickets()).length, 2); await fails(() => oneTicket(s)); });
run("T-11 a refused ticket is not a success", async (d, s) => { await open(d, s); await s.approve("Charged twice"); await slow(d, 50); await s.answer({ error: "Salesforce refused it." }); const o = await state(d); assert.equal(o.state, "failed"); assert.match(o.err, /refused it/); await fails(async () => assert.equal((await state(d)).state, "sent")); });
run("T-12 a confirmation for another ticket confirms nothing", async (d, s) => { await open(d, s); await s.approve("Charged twice"); const { op } = await state(d); await tell(d, { op: op + "-other", k: "k9", no: "00009999" }); assert.equal((await state(d)).state, "sending"); assert.equal((await d.json("S.reqs"))[0].no, undefined); await fails(async () => assert.equal((await state(d)).state, "sent")); await tell(d, { op, k: "k1", no: "00001001" }); assert.equal((await state(d)).state, "sent"); });
run("T-13 an answer that reaches Desk late is waited for too", async (d, s) => { await open(d, s); await s.approve("Charged twice"); const { op } = await state(d); await d.p.evaluate(() => { const real = window.send; window.send = m => setTimeout(() => real(m), 250); }); await tell(d, { op, k: "k1", no: "00001001" }); assert.equal((await state(d)).state, "sent"); });
