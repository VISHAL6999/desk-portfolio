// Step 03B, scenarios 01 to 11: who wrote, and how the CSM knows. Every message is invented, every AI answer is scripted
const { run, odd, assert, test } = require("../support/approval.cjs"); test.after(require("../support/desk.cjs").close);
const urgentText = "Our entire company is unable to access the system. Nobody has been able to work since this morning.";

run("S-01 a known customer's complaint becomes a draft that waits", async (d, s) => {
  d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); assert.equal((await d.reviews()).length, 0); const [p] = await d.drafts("harlow"); assert.equal(p.done, ""); assert.deepEqual(await d.sentOut(), []);
  await s.draft("Charged twice"); assert.match(await s.sheet(), /Reported by\s+Priya Nandan\s+Verified existing contact[\s\S]*The address is the one in the customer directory/);
});
run("S-02 an unknown person's complaint is kept and makes no draft", async (d, s) => {
  d.mail(odd, "csm", "We were charged twice for December.", { name: "Dana Reed", subject: "Invoice" }); await d.deliver(560); const [v] = await d.reviews(); assert.deepEqual(v.raw, d.world.mails[0]); assert.equal(v.idn, undefined); assert.equal((await d.drafts()).length, 0); assert.deepEqual(await d.sentOut(), []);
  await d.open("agent"); assert.match(await d.f().locator("#needs-review").innerText(), /Dana Reed \(not verified\)[\s\S]*Unverified contact/);
});
run("S-03 S-04 choosing the customer verifies nobody, and no way leads to a ticket", async (d, s) => {
  d.mail(odd, "csm", "Nobody can sign in. Dana Reed, Harlow & Finch Foods", { name: "Priya Nandan" }); await d.deliver(560); await s.review("Nobody can sign in"); await s.match("harlow");
  const v = (await d.reviews())[0]; assert.equal(v.idn.state, "matched"); assert.equal(v.idn.method, undefined); assert.ok(!v.done); assert.match(await s.sheet(), /doesn't confirm the person[\s\S]*Customer matched, identity not verified/); assert.equal((await d.drafts()).length, 0);
  await d.f().click("#sheet [data-rvok]"); assert.match(await d.f().locator("#rv-n").innerText(), /Choose how you checked the person/); assert.equal((await d.drafts()).length, 0);
  // Also without the buttons: the rule itself refuses
  assert.equal(await d.ev(`Live.place(${JSON.stringify(v.id)}).then(x=>x)`), ""); assert.equal(await d.ev(`Live.verify(${JSON.stringify(v.id)},"").then(x=>x)`), ""); assert.equal(await d.ev(`Live.verify(${JSON.stringify(v.id)},"because I say so").then(x=>x)`), ""); assert.equal((await d.drafts()).length, 0);
  // A draft that somehow exists for an unverified person is refused by the central rule, also with an approval in it
  await d.ev(`S.pend.push({m:{id:"F-x",from:"Email",c:"harlow",who:"Dana",text:"Nobody can sign in.",when:"now",ths:["t1"],at:560,got:0,msgs:[{id:"m00001",th:"t1",from:${JSON.stringify(odd)},who:"Dana",rev:${JSON.stringify(v.id)},text:"Nobody can sign in."}]},x:{id:"F-x",type:"request",team:"Support",level:"Critical",size:"Big",title:"Nobody can sign in",sure:true,why:"",next:"Look",draft:"Hi"},a:{kind:"Problem",team:"Support",level:"Critical",sure:true,title:"Nobody can sign in",handoff:"Look",by:"claude"}})`);
  assert.match(await d.ev(`Gate.approve("F-x",{})`), /identity of the person who wrote is not verified/); await d.ev(`(()=>{const p=Gate.draft("F-x");p.ap={v:1,key:"forged"};reqForm("F-x",Live.current("F-x"),"harlow");S.fl={...S.fl,src:"F-x",c:"harlow",text:p.m.text,a:p.a,reply:"Hi",okd:true,at:[]};route("Support")})()`);
  assert.deepEqual(await d.sentOut(), []); assert.equal((await d.reqs()).length, 0); assert.equal((await s.trail("stopped")).length, 1);
});
run("S-05 S-06 the CSM's confirmation prepares a draft and approves nothing", async (d, s) => {
  d.mail(odd, "csm", "Nobody can sign in.", { name: "Dana Reed" }); await d.deliver(560); await s.review("Nobody"); await s.match("harlow"); await s.verify("docs", "Matches the signed order form"); const [p] = await d.drafts("harlow"); assert.equal(p.done, ""); assert.deepEqual(await d.sentOut(), []); assert.equal((await d.reqs()).length, 0); assert.equal((await s.pend()).ap, undefined);
  const { idn } = (await d.reviews())[0]; assert.equal(idn.state, "verified"); assert.equal(idn.method, "Confirmed through documented account information"); assert.equal(idn.note, "Matches the signed order form"); assert.equal(idn.by, "Test CSM"); assert.match(idn.at, /January 11, 9:20 AM/); assert.deepEqual(await s.stop(p.id), ["This ticket needs your approval."]);
});
run("S-07 S-37 the identity check and its history survive a refresh", async (d, s) => {
  d.mail(odd, "csm", "We were charged twice for December.", { name: "Dana Reed" }); await d.deliver(560); await s.all("charged", "harlow"); const before = await d.reviews(), trail = await s.trail(); assert.deepEqual(trail.map(e => e.type), ["matched", "verified", "prepared"]);
  await d.reload(); await d.deliver(600); assert.deepEqual(await d.reviews(), before); assert.deepEqual(await s.trail(), trail); await s.draft("Charged"); await d.f().locator("#sheet .hstb > summary").click(); assert.match(await s.sheet(), /person is not verified yet[\s\S]*Identity confirmed[\s\S]*Test CSM/);
});
run("S-08 taking the confirmation back removes the draft, and nothing can be sent", async (d, s) => {
  d.mail(odd, "csm", "We were charged twice for December."); await d.deliver(560); await s.all("charged", "harlow"); const id = (await d.drafts())[0].id; await d.open("agent"); await d.f().locator("#rv-old > summary").click(); await d.f().locator("#rv-old [data-rev]").click(); await d.f().locator("#rv-undo > summary").click(); await d.f().fill("#rv-y", "Wrong person"); await d.f().click("#sheet [data-rvrevoke]"); await d.p.waitForTimeout(100);
  const [v] = await d.reviews(); assert.equal(v.idn.state, "revoked"); assert.ok(!v.done, "it is open again"); assert.equal(await d.json("draftRows().length"), 0); assert.match(await d.ev(`Gate.approve(${JSON.stringify(id)},{})`), /already decided/); assert.equal((await s.trail("revoked"))[0].why, "Wrong person");
  await d.reload(); await d.deliver(600); assert.deepEqual(await d.sentOut(), []); assert.equal(await d.json("draftRows().length"), 0);
  await s.review("charged"); await s.verify("crm"); const live = (await d.drafts()).filter(p => !p.done); assert.equal(live.length, 1, "the same draft comes back"); assert.equal(live[0].id, id); assert.match((await s.stop(id))[0], /needs your approval/);
});
run("S-09 a wrong customer is corrected, and the first choice stays in the history", async (d, s) => {
  d.mail(odd, "csm", "We were charged twice for December."); await d.deliver(560); await s.review("charged"); await s.match("quillon"); await s.match("harlow"); await s.verify(); assert.equal((await d.drafts("quillon")).length, 0); assert.equal((await d.drafts("harlow")).length, 1);
  const [e] = await s.trail("corrected"); assert.equal(e.c, "harlow"); assert.match(e.was, /Quillon Retail/); assert.match(JSON.stringify((await d.reviews())[0].log), /quillon/);
});
run("S-10 the next email of the same unknown person needs its own check", async (d, s) => {
  d.mail(odd, "csm", "We were charged twice for December."); await d.deliver(560); await s.all("charged", "harlow"); d.mail(odd, "csm", "One more thing about the invoice.", { th: "t1" }); await d.deliver(600);
  const v = await d.reviews(); assert.equal(v.length, 2); assert.equal(v[1].idn, undefined); assert.equal((await d.drafts()).length, 1); assert.doesNotMatch((await d.drafts())[0].text, /One more thing/); assert.deepEqual(await d.sentOut(), []);
});
run("S-11 a possible emergency from an unknown person is shown at once and first, and sends nothing", async (d, s) => {
  d.mail("events@ads.example", "csm", "See our new pens."); d.mail(odd, "csm", urgentText, { name: "Dana Reed" }); await d.deliver(1080); // 6 PM, outside working hours
  const v = (await d.reviews())[1]; assert.equal(v.risk.level, "Critical"); assert.equal(v.idn, undefined); assert.ok((await d.json("S.notes")).some(n => n.id === v.id && /^Potentially Critical, the identity is not verified/.test(n.text)), "the CSM is told, also in the evening");
  assert.match(await d.f().locator("#pop").innerText(), /Potentially Critical/); await d.open("home"); assert.match(await d.f().locator(".urg").innerText(), /Potentially Critical, from Dana Reed[\s\S]*not verified\. No ticket was sent/); await d.open("agent"); assert.match(await d.f().locator("#needs-review .ml").first().innerText(), /Dana Reed[\s\S]*Potentially Critical[\s\S]*Unverified contact/);
  assert.deepEqual(await d.sentOut(), []); assert.equal((await d.drafts()).length, 0); await d.f().locator("#needs-review .ml").first().click(); await d.f().click("#sheet [data-rvlater]"); assert.equal((await d.reviews())[1].later != null, true); await d.open("agent"); assert.equal(await d.f().locator("#needs-review .ml").count(), 2, "it isn't hidden");
});
run("S-04b no verification method makes a wrong decision silently: unable to verify ends without a ticket", async (d, s) => {
  d.mail(odd, "csm", "Nobody can sign in."); await d.deliver(560); await s.review("Nobody"); await s.match("harlow"); await d.f().fill("#rv-w", "Nobody knows this person"); await d.f().click("#sheet [data-rvbad]"); const [v] = await d.reviews(); assert.equal(v.done.how, "unable"); assert.equal(v.idn.state, "failed"); assert.equal((await d.drafts()).length, 0); assert.deepEqual(await d.sentOut(), []);
  await d.open("agent"); await d.f().locator("#rv-old > summary").click(); assert.match(await d.f().locator("#rv-old").innerText(), /couldn't verify the identity/); await d.f().locator("#rv-old [data-rev]").click(); await d.f().click("#sheet [data-rvback]"); assert.ok(!(await d.reviews())[0].done); assert.equal((await d.reviews())[0].idn.state, "matched");
});
run("S-04c the CSM returns a draft from a known address for an identity check", async (d, s) => {
  d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); await s.draft("Charged"); await d.f().click("#sheet [data-idback]"); await d.p.waitForTimeout(150); const [v] = await d.reviews(); assert.equal(v.idn.state, "matched"); assert.equal(await d.json("draftRows().length"), 0); assert.match(await s.sheet(), /Is this really/); await s.verify("channel"); assert.equal(await d.json("draftRows().length"), 1); assert.deepEqual(await d.sentOut(), []); await s.approve("Charged"); assert.equal((await s.tickets()).length, 1);
});
