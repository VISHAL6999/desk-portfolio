// Gives every input to Desk and collects what Desk makes of it. This file never opens labels.json: the expected answers can't reach the reader.
const fs = require("fs"), path = require("path"), { desk, close } = require("../support/desk.cjs"), dir = path.join(__dirname, "dataset");
const inputs = () => JSON.parse(fs.readFileSync(path.join(dir, "inputs.json"), "utf8")).cases, via = { email: "Email", ticket: "Salesforce ticket", phone: "Phone call" };
// Desk reads the message without the quoted older mail below it. Older messages reach the AI only as part of an open request, as in the app
const asked = x => ({ id: x.id, c: x.customer, via: via[x.channel], text: x.body.split(/\n\n> /)[0].trim(), open: x.open });
// ---- The readers. Each one gets the inputs and returns { id: answer or null }
const readers = {
  // Scripted answers go through Desk's own question and Desk's own check, in a local page without any AI
  fixture: async (cases, d, log) => {
    const all = JSON.parse(fs.readFileSync(path.join(__dirname, "fixture-answers.json"), "utf8")).answers, out = {}; await d.p.evaluate(all => { window.tried = {}; window.now1 = ""; window.ai = () => all[now1] ?? null; addEventListener("message", e => { if (e.data?.tried) tried[e.data.tried] = { a: e.data.a, error: e.data.error }; }); }, all);
    for (const x of cases) { await d.p.evaluate(x => { now1 = x.id; send({ world: "exam", x }); }, asked(x)); await d.p.waitForFunction(id => tried[id], x.id); const r = await d.p.evaluate(id => tried[id], x.id); out[x.id] = r.a ? { ...r.a } : null; if (!r.a) log.push(`${x.id}: ${r.error ? "no answer" : "the answer could not be used"}`); }
    log.prompts = await d.p.evaluate(() => prompts); return out;
  },
  // The word rules that Desk uses when the AI isn't available. This is a real measurement of the rules, and it says nothing about the AI
  rules: async (cases, d) => { const out = {}; for (const x of cases) out[x.id] = await d.json(`Live.rules(${JSON.stringify(x.customer)},${JSON.stringify(asked(x).text)},${JSON.stringify(x.open)})`); return out; },
  // A real AI is never asked from here. This file has a browser and no spending limit, so it always refuses. The only way is live/run.cjs
  live: async (cases, d, log, env = process.env) => {
    if (env.DESK_EVAL_LIVE !== "approved") throw new Error("The live reader is off. It needs an approval, because it costs money and sends the test messages to an AI. See docs/AI_COST_CONTROLS.md.");
    throw new Error("There is no connection to an AI here. Use tests/evaluation/live/run.cjs, which has the spending limits.");
  }
};
async function predict(name, cases = inputs()) { if (!Object.hasOwn(readers, name)) throw new Error(`There is no reader "${name}".`); const log = []; if (name === "live") return readers.live(cases, null, log); const d = await desk({ say: name === "rules" ? null : [] }); try { const answers = await readers[name](cases, d, log); return { answers, log: [...log], prompts: log.prompts || [] }; } finally { await d.close(); } }
// ---- All messages go into Desk as real deliveries, and nobody clicks. What leaves, and is every message still there?
async function untouched(cases = inputs(), answers = {}) {
  const d = await desk({ say: null }); try {
    await d.p.evaluate(a => { window.ai = p => { const m = JSON.parse(p.match(/\nMessage: (.*)\nOpen requests/)[1]); return a[m] || null; }; }, Object.fromEntries(cases.filter(x => answers[x.id] && typeof answers[x.id] === "object").map(x => [asked(x).text, { ...answers[x.id], match: null }])));
    // A phone note and a ticket arrive as text here too, because this checks what Desk does with the message, not how it came
    for (const x of cases) d.mail(x.sender.known ? x.customer : x.sender.address, "csm", x.body, { id: x.id, th: `T-${x.id}`, name: x.sender.name, subject: x.subject }); await d.deliver(560); await d.p.waitForFunction(() => window.caught >= 1, null, { timeout: 60000 }); await d.deliver(620);
    const s = await d.json("({pend:S.pend.map(p=>[p.m.text,...(p.m.msgs||[]).map(m=>m.body||m.text)]).flat(),items:S.reqs.map(r=>r.items.map(i=>i.text)).flat(),review:S.review.map(v=>[v.text,v.id])})"), acts = (await d.sentOut()).filter(a => ["mail", "ticket", "meet"].includes(a.act)), have = new Set([...s.pend, ...s.items, ...s.review.map(v => v[0])]);
    return { sent: acts.map(a => a.act), tickets: await d.ev("S.reqs.length"), lost: cases.filter(x => !have.has(x.body)).map(x => x.id), review: s.review.map(v => v[1].replace(/^R-m-/, "")).sort() };
  } finally { await d.close(); }
}
module.exports = { inputs, asked, predict, untouched, readers, close };
