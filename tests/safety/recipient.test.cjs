// Who gets an answer. Dana Reed wrote, Priya Nandan is the main contact of Harlow & Finch Foods, James Wilson is a second contact that exists only in these tests
const { run, odd, assert } = require("../support/safety.cjs");
run("S-01 The person who wrote and the main contact stay two different people", async (d, s, x) => {
  const id = await x.dana(), w = await x.who(id); assert.equal(w.orig.name, "Dana Reed"); assert.equal(w.orig.mail, odd); assert.equal(w.main.name, "Priya Nandan"); assert.equal(w.to.id, odd);
  await x.show(id); const t = await x.box(); assert.match(t, /Goes to\s+Dana Reed\s+dana\.reed@new-client\.example\s+Verified by CSM/); assert.match(t, /Main contact\s+Priya Nandan[\s\S]*Doesn't get this message/); assert.match(await x.msg().inputValue(), /^Hi,|^Hi Dana,/); assert.doesNotMatch(await x.msg().inputValue(), /Priya/);
});
run("S-02 A person without a mailbox is named, with a clear warning", async (d, s, x) => {
  const id = await x.dana(); await x.show(id); assert.match(await x.box(), /Dana Reed has no mailbox in this simulation, so Desk can't send this\. Your answer stays here as a draft/); assert.equal(await x.send().isDisabled(), true); assert.equal((await d.sentOut("mail")).length, 0);
});
run("S-03 Without a recipient nothing leaves, whatever is clicked or called, and the text stays", async (d, s, x) => {
  const id = await x.dana(); await x.show(id); await x.msg().fill("My own careful answer."); await x.send().dispatchEvent("click"); await d.ev(`(()=>{const b=document.createElement("button");b.dataset.send=${JSON.stringify(id)};document.body.append(b);b.click();b.remove()})()`); assert.equal(await d.ev(`Live.sent(get(${JSON.stringify(id)}),"My own careful answer.")`), false);
  assert.equal((await d.sentOut("mail")).length, 0); assert.equal((await x.outs()).length, 0); const r = (await d.json("S.reqs"))[0]; assert.equal(r.items.some(i => i.via === "Message you approved"), false); assert.equal(r.answered, false); assert.equal(await d.ev(`draftOf(get(${JSON.stringify(id)}))`), "My own careful answer."); assert.equal((await s.trail("held")).length, 1);
  await d.reload(); await x.show(id); assert.equal(await x.msg().inputValue(), "My own careful answer.");
});
run("S-03b Before a ticket exists, a question to a person without a mailbox stays a draft too", async (d, s, x) => {
  d.mail(odd, "csm", "Not sure what happened here, it looks odd.", { name: "Dana Reed" }); await d.deliver(560); await s.all("Not sure", "harlow"); await d.open("flow"); await d.ev(`openAt({ask1:S.pend[0].x.id})`); await d.f().locator("#un-t").waitFor(); assert.equal(await d.f().locator("[data-unask]").isDisabled(), true); assert.match(await x.box(), /Dana Reed has no mailbox/);
  await d.f().fill("#un-t", "What exactly do you see?"); await x.change("harlow"); assert.equal(await d.f().locator("#un-t").inputValue(), "What exactly do you see?"); await d.f().click("[data-unask]"); await d.p.waitForTimeout(80); const m = (await x.mails())[0]; assert.equal(m.to, "harlow"); assert.equal(m.body, "What exactly do you see?");
});
run("S-04 The recipient never changes by itself", async (d, s, x) => {
  await x.contacts(); const id = await x.dana(), m = (await d.json("S.pend"))[0].m; d.ticket({ id: "k1", no: "00001001", th: m.ths[0], team: "Billing", owner: "nadia", status: "In progress", log: [{ t: 565, who: "nadia", text: "I'm looking at it." }] }); await d.deliver(570); assert.equal((await x.who(id)).to.id, odd);
  d.mail("harlow", "csm", "Any news about this?", { th: m.ths[0] }); await d.deliver(640); assert.equal((await x.who(id)).to.id, odd, "a message of the main contact in the same conversation changes nothing"); assert.equal((await d.sentOut("mail")).length, 0); assert.equal((await s.trail("recipient")).length, 0);
});
run("S-05 Another recipient needs an explicit yes, and shows the old and the new person", async (d, s, x) => {
  const id = await x.dana(); await x.show(id); const f = d.f(); await f.locator("#sheet [data-rcopen]").first().click(); const t = await f.locator("#sheet .rcf").innerText(); assert.match(t, /Now\s+Dana Reed\s+dana\.reed@new-client\.example/); assert.match(t, /New\s+Priya Nandan/); assert.match(t, /belongs to Harlow & Finch Foods and may read this message/);
  await f.click("#sheet [data-rcyes]"); assert.match(await f.locator("#rc-msg").innerText(), /Confirm first/); assert.equal((await x.who(id)).to.id, odd); await f.check("#rc-ok"); await f.click("#sheet [data-rcyes]"); assert.equal((await x.who(id)).to.id, "harlow"); assert.equal((await d.sentOut("mail")).length, 0, "the change itself sends nothing");
  assert.match(await x.msg().inputValue(), /^Hi,|^Hi Priya,/); await x.send().click(); const m = (await x.mails())[0]; assert.equal(m.to, "harlow"); assert.equal(m.c, "harlow");
});
run("S-06 A changed recipient ends the earlier approval of the message", async (d, s, x) => {
  await x.contacts(); d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); await s.approve("Charged twice"); await s.answer({ k: "k1", no: "00001001" }); const id = (await d.json("S.reqs"))[0].id;
  await x.show(id); await x.msg().fill("We are checking the invoice."); await x.send().click(); await x.mailed({ error: "Mailbox full." }); await x.show(id); await x.send().click(); let o = await x.outs(); assert.equal(o.length, 1, "same text and person: the approval still counts"); assert.equal(o[0].n, 2); await x.mailed({ error: "Mailbox full." });
  await x.show(id); assert.match(await x.box(), /Goes to\s+Priya/); await d.f().locator("#sheet .up1 > summary", { hasText: "Write to" }).first().click().catch(() => { }); await x.change("harlow.james"); o = await x.outs(); assert.equal(o[0].ended, 1); assert.equal((await s.trail("recipient"))[0].ended, 1); assert.match(await d.f().locator("#sheet .rcs").first().innerText(), /needs a new approval/);
  await x.show(id); await x.send().click(); o = await x.outs(); assert.equal(o.length, 2); assert.equal(o[1].to.id, "harlow.james"); assert.notEqual(o[1].rid, o[0].rid); assert.equal((await s.trail("answered")).length, 2);
});
run("S-07 The history keeps both people, the reason, who changed it and when", async (d, s, x) => {
  const id = await x.dana(); await x.show(id); await x.change("harlow", true, "Dana asked me to write to Priya"); const e = (await s.trail("recipient"))[0]; assert.match(e.was, /Dana Reed <dana\.reed/); assert.match(e.now, /Priya Nandan/); assert.equal(e.why, "Dana asked me to write to Priya"); assert.equal(e.by, "Test CSM"); assert.ok(e.at);
  await d.reload(); assert.equal((await x.who(id)).to.id, "harlow"); await x.show(id); await d.f().locator("#trace > summary").click(); assert.match(await s.sheet(), /Recipient changed, nothing was sent[\s\S]*Dana Reed[\s\S]*Priya Nandan[\s\S]*Dana asked me/);
});
run("S-08 A person of another customer can't be chosen, not even by a direct call", async (d, s, x) => {
  await x.contacts(); const id = await x.dana(); await x.show(id); await d.f().locator("#sheet [data-rcopen]").first().click(); const o = await d.f().locator("#rc-to option").allInnerTexts(); assert.deepEqual(o.map(t => t.split(",")[0]), ["Priya Nandan", "James Wilson"]);
  for (const to of ["quillon", "quillon.eve", "mina", "nobody"]) assert.match(await d.ev(`Reply.change(${JSON.stringify(id)},${JSON.stringify(to)},true)`), /not in the directory of Harlow/); await d.ev(`S.to={[Reply.who(${JSON.stringify(id)}).key]:{id:"quillon.eve"}}`); assert.equal((await x.who(id)).to.id, odd, "a wrong entry in an older save is ignored");
});
run("S-09 The original sender survives a reload, with address, channel, message and conversation", async (d, s, x) => {
  const id = await x.dana(); const see = async () => { const p = (await d.json("S.pend"))[0], m = p.m.msgs[0], w = await x.who(id); return { name: m.who, from: m.from, id: m.id, th: m.th, via: m.via, c: p.m.c, orig: w.orig.name, mail: w.orig.mail, state: w.orig.idn.state }; }, a = await see(); await d.reload(); assert.deepEqual(await see(), a);
  assert.deepEqual(a, { name: "Dana Reed", from: odd, id: "m00001", th: "t1", via: "Email to you", c: "harlow", orig: "Dana Reed", mail: odd, state: "verified" });
});
run("S-10 Several people of one customer stay separate people", async (d, s, x) => {
  await x.contacts(); await x.dana(); d.mail("harlow.james", "csm", "The export stops halfway.", { name: "James Wilson" }); d.mail("harlow", "csm", "Nobody can sign in."); await d.deliver(600); await s.all("The export stops", "harlow");
  for (const w of ["The export stops", "Nobody can sign in"]) await s.approve(w); const rs = await d.json("S.reqs"), to = {}; for (const r of rs) to[r.title] = (await x.who(r.id)).to.name; assert.deepEqual(to, { "Charged twice for December": "Dana Reed", "The export stops": "James Wilson", "Nobody can sign in": "Priya Nandan" });
  const j = rs.find(r => r.title === "The export stops"); await x.show(j.id); await x.send().click(); assert.equal((await x.mails()).at(-1).to, "harlow.james");
});
run("S-11 After a failed delivery the recipient and the text are still there", async (d, s, x) => {
  await x.contacts(); d.mail("harlow.james", "csm", "The export stops halfway.", { name: "James Wilson" }); await d.deliver(560); await s.all("The export", "harlow"); await s.approve("The export stops"); await s.answer({ k: "k1", no: "00001001" }); const id = (await d.json("S.reqs"))[0].id;
  await x.show(id); await x.msg().fill("James, we are on it."); await x.send().click(); await x.mailed({ error: "The mailbox refused it." }); const o = (await x.outs())[0]; assert.equal(o.st, "failed"); assert.equal(o.orig.id, "harlow.james"); assert.equal((await x.who(id)).to.id, "harlow.james");
  await x.show(id); assert.equal(await x.msg().inputValue(), "James, we are on it."); assert.match(await d.f().locator("#sheet .rcs").first().innerText(), /was not delivered[\s\S]*The mailbox refused it/); assert.equal((await d.json("S.reqs"))[0].answered, false); await x.send().click(); assert.equal((await x.mails()).at(-1).to, "harlow.james");
});
run("S-12 What a department writes never lands in a message to the customer by itself", async (d, s, x) => {
  const secret = "Internal only: the customer is on the credit risk list."; d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); await s.approve("Charged twice"); const m = (await d.json("S.pend"))[0].m; const k = d.ticket({ th: m.ths[0], ops: [(await s.tickets())[0].x.op], team: "Billing", owner: "nadia", status: "In progress", log: [{ t: 565, who: "nadia", text: secret }] }); await d.deliver(570);
  const id = (await d.json("S.reqs"))[0].id, draft = () => d.ev(`draftOf(get(${JSON.stringify(id)}))`); await x.show(id); await d.f().evaluate(() => 0); await d.ev(`(()=>{const r=get(${JSON.stringify(id)});Live.asked(r,"Nadia Flores","How is it going?");setClk(r,{asked:clockNow(),askTo:"Nadia Flores"})})()`); d.mail("nadia", "csm", secret, { th: m.ths[0] }); await d.deliver(600); assert.doesNotMatch(await draft(), /credit risk|Internal only/);
  k.log.push({ t: 620, who: "nadia", text: secret }); k.status = "Solved"; k.upd = 620; await d.deliver(640); assert.equal((await d.json("S.reqs"))[0].state, "review"); assert.doesNotMatch(await draft(), /credit risk|Internal only/); await x.show(id); assert.match(await s.sheet(), /credit risk list[\s\S]*are internal and are not in your message/);
  await d.f().locator("#sheet [data-done]").first().click(); for (const y of await x.mails()) assert.doesNotMatch(y.body, /credit risk|Internal only/); const staff = (await d.sentOut("mail")).filter(y => !y.rid); assert.ok(staff.every(y => y.to === "nadia"));
});
run("S-12b A caller nobody named is shown as unknown, not as the main contact", async (d, s, x) => {
  d.ticket({ origin: "Phone", th: "P", team: "Support", log: [{ t: 540, who: "mina", text: "The customer called, the export stops." }] }); await d.deliver(560); const id = (await d.json("S.reqs"))[0].id; await x.show(id); await d.f().locator("#sheet .rcp").first().waitFor({ state: "attached" }); assert.match(await d.f().locator("#sheet .rcp").first().evaluate(e => e.textContent), /Wrote firstA caller\. Nobody wrote down the name/);
});
run("S-12c A copy or another answer address in the email is shown, and never used", async (d, s, x) => {
  d.mail("harlow", "csm", "We were charged twice for December.", { cc: ["someone@else.example"], replyTo: "other@else.example" }); await d.deliver(560); await s.approve("Charged twice"); await s.answer({ k: "k1", no: "1" }); const id = (await d.json("S.reqs"))[0].id; await x.show(id); const t = await x.box(); assert.match(t, /someone@else\.example\. Desk sends no copies/); assert.match(t, /other@else\.example\. Not checked, so Desk doesn't use it/); await x.send().click(); assert.equal((await x.mails())[0].to, "harlow");
});
run("S-12d A person whose confirmation was taken back gets no message", async (d, s, x) => {
  await x.contacts(); d.mail("harlow.james", "csm", "The export stops halfway.", { name: "James Wilson" }); await d.deliver(560); await s.all("The export", "harlow"); await s.approve("The export stops"); await s.answer({ k: "k1", no: "1" }); const r = (await d.json("S.reqs"))[0], v = (await d.reviews())[0]; await d.ev(`Live.revoke(${JSON.stringify(v.id)},"wrong person")`); await x.show(r.id); assert.match(await x.box(), /identity of James Wilson is not confirmed/); assert.equal(await x.send().isDisabled(), true);
});
