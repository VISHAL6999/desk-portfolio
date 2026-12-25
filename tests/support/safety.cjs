// Shared steps for the tests of recipients, ticket numbers and delivery. The mailbox and Salesforce answer only when a test says so
const { run: base, odd, say, assert, test } = require("./approval.cjs");
const words = [...say, ["export", { team: "Support", level: "Normal", title: "The export stops" }], ["fee twice", { team: "Billing", level: "High", title: "Fee taken twice" }], ["double fee", { team: "Billing", level: "Normal", title: "Double fee on the statement" }], ["not sure", { sure: false, title: "Something unclear" }], ["meet for", { kind: "Meeting", team: "You", level: "Low", title: "A meeting next week" }]];
test.after(require("./desk.cjs").close);
// People of one customer who have a mailbox. Only these tests know them, the virtual company has one person for each customer
const people = [{ id: "harlow.james", of: "harlow", name: "James Wilson", role: "Finance director", email: "james.wilson@harlow.example" }, { id: "quillon.eve", of: "quillon", name: "Eve Moreau", role: "Counsel", email: "eve.moreau@quillon.example" }];
const more = (d, s) => {
  const f = () => d.f(), id = async words => (await d.json("S.pend")).concat(await d.json("S.reqs")).find(x => JSON.stringify(x).includes(words)), x = {
    contacts: (l = people) => d.ev(`People.contacts=${JSON.stringify(l)}`), mails: async () => (await d.sentOut("mail")).filter(m => m.rid), who: k => d.json(`(w=>({to:w.to,orig:w.orig,main:w.main,others:w.others,pick:w.pick}))(Reply.who(${JSON.stringify(k)}))`),
    async mailed(o, i = -1) { const m = (await x.mails()).at(i); await d.p.evaluate(m => send({ world: "mailed", ...m }), { rid: m.rid, ...o }); await d.sync("the answer of the mailbox"); }, outs: () => d.json("(S.outs||[])"),
    async ticketOf(words) { const r = (await d.json("S.reqs")).filter(r => JSON.stringify(r.items).includes(words)); return r.length === 1 ? r[0] : r; },
    async show(r) { await d.open("all"); await d.ev(`openAt({req:${JSON.stringify(r)}})`); await f().locator("#sheet[open]").waitFor(); }, box: () => f().locator("#sheet .rcp").first().innerText(), msg: () => f().locator("#sheet textarea.msg").first(),
    send: () => f().locator("#sheet [data-send]").first(), async change(to, sure = true, why = "") { await f().locator("#sheet [data-rcopen]").first().click(); if (await f().locator("#rc-to").count()) await f().selectOption("#rc-to", to); if (why) await f().fill("#rc-why", why); if (sure) await f().check("#rc-ok"); await f().click("#sheet [data-rcyes]"); await d.p.waitForTimeout(60); },
    // Dana Reed is in no list. After the two checks and the approval, there is a ticket with a number
    async dana(text = "We were charged twice for December.", c = "harlow", k = "k1", no = "00001001") { d.mail(odd, "csm", text, { name: "Dana Reed", subject: "Question about a bill" }); await d.deliver(560); await s.all(text.slice(0, 20), c); await s.draft(/./); await f().click("#rq-ok"); await d.sync("the approved ticket"); await s.answer({ k, no }); return (await d.json("S.reqs")).at(-1).id; }
  }; return x;
};
const run = (name, f, o = {}) => base(name, (d, s) => f(d, s, more(d, s)), { say: words, ...o });
module.exports = { run, odd, assert, test, people };
