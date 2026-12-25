// Turns the 100 messages into the questions that Desk would ask, and later turns the raw answers into Desk's view of them.
// Both steps run in the isolated test browser, which can't reach the internet. The sending happens elsewhere, without a browser.
const P = require("../predict.cjs"), { desk } = require("../../support/desk.cjs"), { sha } = require("./source.cjs");
// A new Desk already has 4 approved rules and 3 corrections, and they are part of every question, like Desk's clock. All of it is frozen
const setting = { day: "2027-01-11", time: "9:00 AM", learnedRules: 4, corrections: 3 };
const key = (seed, id) => `q-${sha(`${seed}|${id}`).slice(0, 10)}`;
// The set is stored by category, so the original order would tell something. The order here depends only on the seed
const order = (cases, seed) => cases.map(x => ({ x, key: key(seed, x.id) })).sort((a, b) => a.key < b.key ? -1 : 1);
// An open request is called EV-015-O1 in the files. The AI sees request-1 instead
const neutral = x => { const q = P.asked(x); return { ...q, open: q.open.map((o, i) => ({ ...o, id: `request-${i + 1}` })) }; };
const args = q => [q.c, q.via, q.text, q.open].map(v => JSON.stringify(v)).join(",");
async function build(cases, seed) {
  const d = await desk({ say: null }); try {
    const at = await d.json("({day:D.today,time:S.feed.t,learnedRules:S.learn.rules.length,corrections:S.learn.fixes.length})"); if (JSON.stringify(at) !== JSON.stringify(setting)) throw new Error(`Desk's setting is ${JSON.stringify(at)}, the benchmark needs ${JSON.stringify(setting)}.`);
    const items = []; for (const { x, key } of order(cases, seed)) items.push({ key, id: x.id, prompt: await d.ev(`Live.prompt(${args(neutral(x))})`) }); return items;
  } finally { await d.close(); }
}
const promptsSha = items => sha([...items].sort((a, b) => a.id < b.id ? -1 : 1).map(i => sha(i.prompt)).join("\n"));
// Desk's own check on every parsed answer. A null means that Desk would not use it
async function judge(cases, parsed) {
  const d = await desk({ say: null }), out = {}; try {
    for (const x of cases) { if (!(x.id in parsed)) continue; const q = neutral(x), a = await d.json(`Live.check(${JSON.stringify(parsed[x.id])},${JSON.stringify(q.text)},${JSON.stringify(q.open)})||null`); out[x.id] = a && { ...a, match: a.match ? x.open[q.open.findIndex(o => o.id === a.match)].id : null }; } return out;
  } finally { await d.close(); }
}
module.exports = { build, judge, promptsSha, order, neutral, setting };
