// Step 03B: what the code review found. Each test failed before its repair
const { run, odd, assert, test } = require("../support/approval.cjs"); test.after(require("../support/desk.cjs").close);
const bill = "We were charged twice for December.";
// The next answer of the AI waits until free() is called, so that the CSM can do something in between
const hold = d => d.ev("window.gate1=new Promise(r=>{window.free=r});{const j=sample.json;sample.json=async p=>{await gate1;return j(p)}}");

run("CR-1 what the CSM saves while the AI reads a new message again is not lost", async (d, s) => {
  d.mail("harlow", "csm", "Something is odd.", { th: "Q" }); await d.deliver(560); const id = (await d.drafts())[0].id; assert.equal((await d.drafts())[0].sure, false); await hold(d); d.mail("harlow", "csm", "It is the invoice.", { th: "Q" }); d.world.t = 580; await d.p.evaluate(w => send({ world: "feed", feed: { ...w, seq: 99 } }), d.world); await d.p.waitForTimeout(250);
  assert.equal(await d.ev(`Gate.save(${JSON.stringify(id)},{t:"My title",to:"Billing",lv:"High",h:"My words"})`), ""); await d.f().evaluate(() => free()); await d.p.waitForTimeout(400); const p = await s.pend(); assert.equal(p.e?.title, "My title"); assert.equal(p.e.handoff, "My words"); assert.equal(p.x.team, "Billing"); assert.equal(p.m.msgs.length, 2);
}, { say: [["odd", { sure: false, title: "Unclear" }]] });
run("CR-2 when a second reading finds an open ticket, the draft points to it and can't be approved as a new one", async (d, s) => {
  d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(550); const rid = (await d.reqs("harlow"))[0].id; d.mail("harlow", "csm", "Something is odd.", { th: "Q" }); await d.deliver(560); await d.ev(`{const j=sample.json;sample.json=async p=>{const a=await j(p);return /You read every customer email/.test(p)?{...a,sure:true,match:${JSON.stringify(rid)}}:a}}`); d.mail("harlow", "csm", "It is the upload again.", { th: "Q" }); await d.deliver(580);
  const p = await s.pend(); assert.equal(p.x.match, rid); assert.match((await s.stop(p.m.id)).join(" "), /already covers this problem/); assert.match(await d.ev(`Gate.approve(${JSON.stringify(p.m.id)},{})`), /already covers/); assert.deepEqual(await d.sentOut(), []);
}, { say: [["odd", { sure: false, title: "Unclear" }]] });
run("CR-3 doubting one person takes only that person's messages out of the draft", async (d, s) => {
  d.mail("harlow", "csm", bill, { th: "Q" }); await d.deliver(560); d.mail(odd, "csm", "I see it too.", { th: "Q", name: "Dana Reed" }); await d.deliver(580); await s.all("I see it too", "harlow"); d.mail("harlow", "csm", "The amount is 900 dollars.", { th: "Q" }); await d.deliver(600); assert.equal((await s.pend()).m.msgs.length, 3);
  await s.draft("Charged"); await d.f().click("#sheet [data-idback]"); await d.p.waitForTimeout(200); const v = (await d.reviews()).find(x => !x.done); assert.match(v.text, /charged twice[\s\S]*900 dollars/, "both messages of the doubted address are checked together"); assert.equal(await d.json("draftRows().length"), 1, "Dana's message still waits in Approvals"); assert.deepEqual((await s.pend()).m.msgs.map(m => m.who), ["Dana Reed"]); assert.doesNotMatch((await s.pend()).m.text, /900 dollars/);
  await d.f().click("#sheet [data-rvbad]"); assert.equal(await d.json("draftRows().length"), 1); assert.deepEqual(await d.sentOut(), []);
});
run("CR-4 a doubted address is not trusted again by changing the customer away and back", async (d, s) => {
  d.mail("harlow", "csm", bill); await d.deliver(560); await s.draft("Charged"); await d.f().click("#sheet [data-idback]"); await d.p.waitForTimeout(150); await s.match("quillon"); await s.match("harlow"); const [v] = await d.reviews(); assert.equal(v.idn.state, "matched"); assert.ok(!v.done); assert.equal(await d.json("draftRows().length"), 0); assert.ok(await d.f().locator("#rv-m").isVisible()); assert.deepEqual(await d.sentOut(), []);
});
