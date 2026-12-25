// Step 03A: messages from people Desk doesn't know, and messages it can't read. Every message is invented, every AI answer is scripted
const test = require("node:test"), assert = require("node:assert"), { desk, close } = require("../support/desk.cjs"); test.after(close);
const say = [["charged", { team: "Billing", level: "High" }], ["nobody can sign in", { team: "Support", level: "Critical" }]], odd = "stranger@new.example", odd1 = "We cannot open any document since this morning.";
const run = (name, f, o = {}) => test(name, async () => { const d = await desk({ say, ...o }); try { await f(d); assert.deepEqual(d.errs, [], "no errors on the page"); } finally { await d.close(); } });
const finished = async d => assert.equal(await d.caught(), d.sent(), "every delivery is finished"), count = async (d, c) => (await d.drafts(c)).length + (await d.reqs(c)).length;
// Opens a review the way a person does
const openRow = async (d, words) => { await d.open("agent"); await d.f().locator("#needs-review [data-rev]", { hasText: words }).first().click(); await d.f().locator("#sheet[open]").waitFor(); };

// Since Step 03B a match is two decisions: the customer, and then the person. Only after both is there a draft
const matchTo = async (d, c) => { const f = d.f(); await f.selectOption("#rv-c", c); await f.click("#sheet [data-rvmatch]"); await f.locator("#rv-m").waitFor(); assert.equal((await d.sentOut()).length, 0, "the customer alone sends nothing"); await f.selectOption("#rv-m", "contact"); await f.click("#sheet [data-rvok]"); await f.waitForFunction(() => !document.querySelector("#sheet").open); };

run("R-01 an unknown email first, a known complaint after it", async d => {
  d.mail(odd, "csm", odd1, { subject: "Documents" }); d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); await finished(d);
  assert.equal(await count(d, "harlow"), 1); const [v, ...rest] = await d.reviews(); assert.equal(rest.length, 0); assert.equal(v.text, odd1); assert.equal(v.from, odd); assert.equal(v.subject, "Documents");
  assert.deepEqual(v.raw, d.world.mails[0], "the original is complete: id, thread, sender, recipient, subject, text and time");
});
run("R-02 an unknown email in the middle of known ones", async d => {
  d.mail("harlow", "csm", "We were charged twice for December."); d.mail(odd, "csm", odd1); d.mail("quillon", "mina", "Our search is broken."); d.mail("marrick", "csm", "The report shows a wrong total."); await d.deliver(560); await finished(d);
  for (const c of ["harlow", "quillon", "marrick"]) assert.equal(await count(d, c), 1, c); assert.equal((await d.reviews()).length, 1);
});
run("R-03 several unknown senders in one delivery", async d => {
  d.mail(odd, "csm", odd1); d.mail("second@other.example", "mina", "Is this the right address?"); d.mail("constructor", "csm", "A name that also means something in JavaScript."); d.mail("", "csm", "No sender at all."); d.mail("harlow", "csm", "We were charged twice for December."); await d.deliver(560); await finished(d);
  const v = await d.reviews(); assert.deepEqual(v.map(x => x.from), [odd, "second@other.example", "constructor", ""]); assert.equal(v[3].who, "Unknown sender"); assert.equal(await count(d, "harlow"), 1);
  await d.open("agent"); assert.equal(await d.f().locator("#needs-review .ml").count(), 4); assert.match(await d.f().locator("#nrv").innerText(), /4/); assert.equal(await d.f().locator("#tab-agent i").innerText(), "4");
});
run("R-04 a critical customer after an unknown sender is shown at once and waits for approval", async d => {
  d.mail(odd, "csm", odd1); d.mail("harlow", "csm", "Nobody can sign in."); await d.deliver(560); await finished(d);
  const [p] = await d.drafts("harlow"); assert.equal(p.level, "Critical"); assert.equal(p.team, "Support"); assert.equal(p.done, ""); assert.deepEqual(await d.sentOut(), [], "nothing goes out without the CSM"); await d.open("home"); assert.match(await d.text(), /Do these first[\s\S]*Nobody can sign in/);
  assert.ok((await d.json("S.notes")).some(n => n.id === p.id && /^Critical, and it needs your approval/.test(n.text)), "the CSM is told at once"); await d.ev(`openAt({ask1:${JSON.stringify(p.id)}})`); await d.f().click("#rq-ok"); const out = await d.sentOut(); assert.equal(out.length, 1); assert.equal(out[0].x.c, "harlow");
});
run("R-09 the same unknown message again and again is one review", async d => {
  d.mail(odd, "csm", odd1); d.world.mails.push({ ...d.world.mails[0] }); for (const t of [560, 580, 600]) await d.deliver(t); await finished(d); assert.equal((await d.reviews()).length, 1);
  const noId = { from: odd, to: "csm", body: "A message without a number." }; d.world.mails.push(noId, { ...noId }); await d.deliver(620); await d.deliver(640); assert.equal((await d.reviews()).length, 2, "also when the source gives no number");
});
run("R-10 a review is still there after a refresh, open and decided ones", async d => {
  d.mail(odd, "csm", odd1); d.mail("spam@ads.example", "csm", "Buy our pens."); await d.deliver(560); const before = await d.reviews(); await openRow(d, "Buy our pens"); await d.f().click("#sheet [data-rvno]");
  await d.reload(); await d.deliver(600); const after = await d.reviews(); assert.equal(after.length, 2); assert.deepEqual(after[0], before[0], "nothing is changed"); assert.equal(after[1].done.how, "handled"); assert.deepEqual(after[1].raw, before[1].raw);
  await d.open("home"); assert.match(await d.text(), /No ticket needs you right now[\s\S]*1 item in Needs Review/); await d.open("agent"); const t = await d.text(); assert.match(t, /We cannot open any document/); assert.match(t, /Already reviewed, 1/);
});
run("R-11 tickets and drafts from before stay as they were, also with a save of the version before", async d => {
  d.mail("harlow", "csm", "We were charged twice for December."); d.mail("quillon", "mina", "Our search is broken."); await d.deliver(560); const drafts = await d.drafts(), reqs = await d.reqs();
  const old = JSON.parse(await d.save()); delete old.review; await d.reload(JSON.stringify(old)); // an old save knows no reviews
  d.mail(odd, "csm", odd1); d.mail("newguy", "csm", "Hello."); await d.deliver(600); await finished(d); assert.deepEqual(await d.drafts(), drafts); assert.deepEqual(await d.reqs(), reqs); assert.equal((await d.reviews()).length, 2);
});
run("R-12 R-13 a match keeps the original, prepares a draft and sends nothing", async d => {
  d.mail(odd, "csm", "Nobody can sign in.", { subject: "Help", name: "Sam Field" }); await d.deliver(560); const before = (await d.reviews())[0]; assert.equal(before.who, "Sam Field (not verified)");
  await openRow(d, "Nobody can sign in"); const f = d.f(); await f.click("#sheet [data-rvmatch]"); assert.match(await f.locator("#rv-n").innerText(), /Choose a customer first/); assert.equal((await d.drafts()).length, 0, "without a choice nothing happens");
  await matchTo(d, "harlow");
  const [p] = await d.drafts("harlow"); assert.equal(p.level, "Critical"); assert.equal(p.done, "", "it waits for approval, although it is critical"); assert.equal((await d.reqs()).length, 0); assert.deepEqual(await d.sentOut(), [], "no ticket, no email");
  const after = (await d.reviews())[0]; assert.equal(after.done.how, "verified"); assert.equal(after.done.c, "harlow"); for (const k of ["raw", "from", "who", "text", "subject", "th", "got"]) assert.deepEqual(after[k], before[k], k);
  await d.open("flow"); await f.locator(`[data-ask1="${p.id}"]`).click(); const panel = await f.locator("#sheet").innerText(); assert.match(panel, /Reported by\s+Sam Field\s+Verified by CSM/); assert.match(panel, /Confirmed through an established customer contact/);
  await d.deliver(600); assert.deepEqual(await d.sentOut(), [], "still nothing after the next delivery"); await f.click("#rq-ok"); assert.equal((await d.sentOut("ticket")).length, 1, "the ticket goes out when the CSM approves it"); assert.equal((await d.reqs("harlow"))[0].items[0].who, "Sam Field");
});
run("R-13b also with the old option \"Send new tickets without asking me\" switched on, a match waits", async d => {
  await d.ev("S.auto.submit=true"); d.mail(odd, "csm", "We were charged twice for December."); await d.deliver(560); await openRow(d, "charged twice"); await matchTo(d, "harlow");
  assert.equal((await d.drafts("harlow")).length, 1); assert.deepEqual(await d.sentOut(), []);
});
run("R-14 an open review stays while other messages come and go, also when it is kept for later", async d => {
  d.mail(odd, "csm", odd1); await d.deliver(560); await openRow(d, "any document"); await d.f().click("#sheet [data-rvlater]"); for (let i = 0; i < 5; i++) { d.mail("quillon", "mina", `Our search is broken, case ${i}.`); await d.deliver(580 + i * 20); }
  const [v] = await d.reviews(); assert.ok(!v.done); assert.ok(v.later); await d.open("agent"); assert.match(await d.f().locator("#needs-review").innerText(), /kept for later[\s\S]*We cannot open any document/);
});
run("R-15 unreadable records are kept, and everything after them is read", async d => {
  d.world.mails.push(null, "just a text", { id: "e1", from: "harlow", to: "csm", th: "x" }, { id: "e2", from: "harlow", to: "csm", th: "y", body: { a: 1 }, t: "soon" }, { id: 7, from: "marrick", to: "csm", body: "The report shows a wrong total." }); d.mail("quillon", "nowhere", "Our search is broken."); d.mail("harlow", "csm", "We were charged twice for December.");
  await d.deliver(560); await d.deliver(580); await finished(d); assert.equal((await d.reviews()).length, 4); for (const c of ["harlow", "quillon", "marrick"]) assert.equal(await count(d, c), 1, c);
  await d.open("agent"); const t = await d.text(); assert.doesNotMatch(t, /undefined|null|NaN|\[object/); await openRow(d, "Unknown sender"); assert.doesNotMatch(await d.f().locator("#sheet > div > :not(details)").allInnerTexts().then(a => a.join(" ")), /undefined|NaN|\[object/);
});
run("R-15b an unexpected error in one message is shown with its reason, and the others are read", async d => {
  const keep = await d.ev("const x=C.harlow.contact;C.harlow.contact=undefined;x"); d.mail("harlow", "csm", "We were charged twice for December."); d.mail("quillon", "mina", "Our search is broken."); await d.deliver(560); await d.ev(`C.harlow.contact=${JSON.stringify(keep)}`); await d.deliver(580); await finished(d);
  assert.equal(await count(d, "quillon"), 1); const [v] = await d.reviews(); assert.equal(v.kind, "record"); assert.equal(v.text, "We were charged twice for December."); assert.ok(v.err); d.errs.splice(0); // the reason is also in the browser's console, on purpose
});
run("R-16 when a review can't be kept, the message is tried again and nothing is lost or doubled", async d => {
  await d.ev("S.review=new Proxy([],{get:(t,k)=>k==='push'?()=>{throw new Error('no space')}:t[k]})"); d.mail(odd, "csm", odd1); d.mail("quillon", "mina", "Our search is broken."); await d.deliver(560);
  assert.equal(await count(d, "quillon"), 1, "the known customer is read"); assert.equal(await d.caught(), 0, "the delivery isn't reported as finished"); assert.match(await d.f().locator("#net").innerText(), /1 message couldn't be kept yet/); assert.equal(await d.ev("Object.hasOwn(S.got,'m00001')"), false);
  await d.ev("S.review=[]"); await d.deliver(580); await finished(d); assert.equal((await d.reviews()).length, 1); assert.equal(await count(d, "quillon"), 1); assert.ok(await d.f().locator("#net").isHidden()); d.errs.splice(0);
});
run("R-16b when the save is lost, the message comes back after a refresh", async d => {
  const old = await d.save(); d.mail(odd, "csm", odd1); await d.deliver(560); assert.equal((await d.reviews()).length, 1); await d.reload(old); await d.deliver(580); assert.equal((await d.reviews()).length, 1); assert.equal((await d.reviews())[0].text, odd1);
});
run("R-18 repeated deliveries don't repeat what was already done", async d => {
  d.mail("harlow", "csm", "Nobody can sign in."); d.mail(odd, "csm", odd1); d.mail("quillon", "mina", "Our search is broken."); await d.deliver(560); const reqs = await d.reqs(), asked = await d.prompts(), out = (await d.sentOut()).length;
  for (const t of [580, 600, 620]) await d.deliver(t); assert.deepEqual(await d.reqs(), reqs); assert.equal(await d.prompts(), asked, "no message is read twice"); assert.equal((await d.sentOut()).length, out); assert.equal((await d.reviews()).length, 1);
});
run("R-19 a stranger in the conversation of a ticket changes nothing on the ticket", async d => {
  d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(560); const [before] = await d.reqs("harlow"); d.mail(odd, "mina", "I can confirm this.", { th: "A" }); await d.deliver(600); await finished(d);
  const [after] = await d.reqs("harlow"); assert.deepEqual(after, before); const [v] = await d.reviews(); assert.equal(v.about, before.id); assert.equal(v.c, "", "the sender itself stays unknown");
  await d.open("all"); await d.f().locator(`[data-req="${before.id}"]`).first().click(); await d.f().locator("#sheet [data-rev]").click(); assert.match(await d.f().locator("#sheet").innerText(), /I can confirm this[\s\S]*known from the same conversation/);
});
run("R-20 code in an unknown message is only shown as text", async d => {
  const bad = `<img src=x onerror="window.hit=1"><b id="evil">Hi</b>`; d.mail(`"><script>window.hit=1</script>`, "csm", bad, { subject: bad, name: bad }); await d.deliver(560); await openRow(d, "onerror"); await d.f().locator("#sheet summary").click(); await d.p.waitForTimeout(100);
  assert.equal(await d.f().evaluate(() => window.hit), undefined); assert.equal(await d.f().locator("#evil").count(), 0); assert.ok((await d.f().locator("#sheet").innerText()).includes(bad));
});
run("R-21 unknown messages are in no customer's numbers", async d => {
  d.mail("harlow", "mina", "Our upload fails."); await d.deliver(560); const n = () => d.json("[S.reqs.length,S.pend.length,everyRow().length,cards().filter(x=>x.n).length]"), before = await n(); d.mail(odd, "csm", odd1); await d.deliver(580); assert.deepEqual(await n(), before);
});
run("R-27 every decision keeps its time and outcome, also after a refresh", async d => {
  d.mail(odd, "csm", odd1); await d.deliver(560); const f = d.f(), before = (await d.reviews())[0]; const press = async (b, t) => { await openRow(d, odd); await f.click(`#sheet [data-${b}]`); await d.deliver(t); };
  await press("rvlater", 580); await press("rvno", 600);
  await d.open("agent"); assert.equal(await f.locator("#tab-agent i:visible").count(), 0, "nothing is counted as open"); await f.locator("#needs-review summary").click(); assert.match(await f.locator("#needs-review").innerText(), /Already reviewed, 1[\s\S]*No Action Required/); await d.deliver(610); assert.ok(await f.locator("#rv-old").evaluate(x => x.open), "the history stays open when mail arrives");
  await press("rvback", 620); await openRow(d, odd); await matchTo(d, "harlow");
  const log = (await d.reviews())[0].log; assert.deepEqual(log.map(x => x.how), ["later", "handled", "back", "matched", "verified"]); assert.deepEqual(log.map(x => x.at.match(/\d+:\d+ [AP]M/)?.[0]), ["9:20 AM", "9:40 AM", "10:10 AM", "10:20 AM", "10:20 AM"]); assert.equal(log[3].c, "harlow"); assert.equal(log[3].out, "pending"); assert.equal(log[4].out, "draft");
  await d.reload(); await d.deliver(640); const after = (await d.reviews())[0]; assert.deepEqual(after.log, log); assert.deepEqual(after.raw, before.raw);
  await d.open("agent"); await d.f().locator("#needs-review summary").click(); await openRow(d, odd); const t = await d.f().locator("#rv-log").innerText(); assert.match(t, /9:20 AM[\s\S]*kept it for later[\s\S]*9:40 AM[\s\S]*No Action Required[\s\S]*put it back[\s\S]*10:20 AM[\s\S]*matched it to Harlow[\s\S]*confirmed the identity/);
});
run("R-28 a match pressed twice, or delivered again, makes one draft", async d => {
  d.mail(odd, "csm", odd1); await d.deliver(560); const id = (await d.reviews())[0].id; const go = `Live.match(${JSON.stringify(id)},"harlow"),Live.verify(${JSON.stringify(id)},"crm")`; await d.ev(`Promise.all([${go},${go}])`); await d.ev(`Live.match(${JSON.stringify(id)},"quillon")`); await d.deliver(580); await d.reload(); await d.deliver(600);
  assert.equal((await d.drafts()).length, 1); assert.equal((await d.reviews()).length, 1); assert.deepEqual(await d.sentOut(), []);
});
run("R-29 a match is not remembered for the next message of the same sender", async d => {
  d.mail(odd, "csm", odd1); await d.deliver(560); await openRow(d, "any document"); await matchTo(d, "harlow"); d.mail(odd, "csm", "A second question."); await d.deliver(600);
  const v = await d.reviews(); assert.equal(v.length, 2); assert.ok(!v[1].done); assert.equal((await d.drafts()).length, 1);
});
run("R-31 a matched sender who wants to meet, or needs nothing, also sends nothing", async d => {
  d.mail(odd, "csm", "Can we meet on Thursday?"); d.mail("other@new.example", "csm", "Thanks, all good."); await d.deliver(560); for (const w of ["Can we meet", "all good"]) { await openRow(d, w); await matchTo(d, "harlow"); }
  const v = await d.reviews(); assert.ok(v.every(x => x.done?.how === "verified")); assert.deepEqual(v.map(x => x.done.out), ["message", "nothing"]); await d.deliver(600); assert.deepEqual(await d.sentOut(), []); assert.equal((await d.reqs()).length, 0); for (const t of ["home", "flow", "agent", "live"]) { await d.open(t); assert.doesNotMatch(await d.text(), /undefined|This page didn't open/, t); }
}, { say: [["Can we meet", { kind: "Meeting", team: "You" }], ["all good", { kind: "Nothing", team: "You" }]] });
let axe = ""; try { axe = require("node:fs").readFileSync(require("../support/env.cjs").axe, "utf8"); } catch { }
// Only the page and the side panel. The button with the initials at the top right has an older finding of its own, see docs/KNOWN_ISSUES.md
test("R-30 Needs Review follows the accessibility rules, light and dark, computer and phone", { skip: axe ? false : "axe-core is not installed, see docs/TESTING.md" }, async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const d = await desk({ say, width, height }); try {
      d.mail(odd, "csm", odd1, { subject: "Documents" }); d.mail("spam@ads.example", "csm", "Buy our pens."); d.mail("harlow", "mina", "Our upload fails.", { th: "A" }); await d.deliver(560); d.ticket({ status: "In progress", owner: "newguy", log: [{ t: 590, who: "newguy", text: "I am on it." }] }); await d.deliver(600); await openRow(d, "pens"); await d.f().click("#sheet [data-rvno]"); await d.f().evaluate(axe);
      const check = async where => { const v = await d.f().evaluate(async () => (await axe.run({ include: [["#view"], ["#sheet"]] }, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target).join(" ")}`)); assert.deepEqual(v, [], where); assert.ok(await d.f().evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where}: nothing is wider than the screen`); };
      for (const mode of ["light", "dark"]) { await d.f().evaluate(m => { document.documentElement.dataset.theme = m; }, mode); await d.open("agent"); if (!await d.f().locator("#rv-old").evaluate(x => x.open)) await d.f().locator("#rv-old summary").click(); await d.p.waitForTimeout(300); await check(`list ${mode} ${width}`); for (const t of ["any document", "I am on it", "spam@ads"]) { await openRow(d, t); await d.p.waitForTimeout(400); await check(`${t} ${mode} ${width}`); } }
    } finally { await d.close(); }
  }
});
