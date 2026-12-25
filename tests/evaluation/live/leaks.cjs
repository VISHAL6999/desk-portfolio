// Looks for expected answers in what would be sent. Only this check and the scorer open the expected answers. The sender never does.
const allowed = { model: "string", max_tokens: "number", messages: "object", output_config: "object" };
const words = ["labelNeedsReview", "identityReview", "rationale", "expected answer", "test set", "benchmark", "evaluation", "EV-"];
// fixed: the text of Desk's own question. A short reason such as "A small wish." can stand there by chance
function leaks(bodies, labels, items, fixed = "") {
  const bad = [], L = new Map(labels.map(l => [l.id, l]));
  bodies.forEach((b, i) => {
    const it = items[i], l = L.get(it.id), say = t => bad.push(`${it.id}: ${t}`), text = JSON.stringify(b), extra = Object.keys(b).filter(k => typeof b[k] !== allowed[k]);
    if (extra.length) say(`the request has the field ${extra.join(", ")}`); if (Object.keys(b.output_config || {}).some(k => k !== "effort")) say("the request has an unknown setting");
    if (b.messages?.length !== 1 || b.messages[0].role !== "user" || Object.keys(b.messages[0]).sort().join() !== "content,role") say("the request is not one single message"); else if (b.messages[0].content !== it.prompt) say("the text is not Desk's question");
    if (!l) return say("no expected answer to compare with"); for (const w of [...words, l.id, it.key]) if (text.includes(w)) say(`the request contains "${w}"`);
    for (const k of ["category", "rationale", "exceptions"]) if (l[k] && !fixed.toLowerCase().includes(l[k].toLowerCase()) && text.toLowerCase().includes(JSON.stringify(l[k]).slice(1, -1).toLowerCase())) say(`the request contains the ${k}`);
    for (const o of labels) if (o.id !== l.id && o.rationale.length > 20 && text.includes(JSON.stringify(o.rationale).slice(1, -1))) say(`the request contains the reason of ${o.id}`);
  }); return bad;
}
// Does the place in the queue tell the category? Counts neighbours of the same category, compared with a random order
function orderTells(items, labels) { const c = new Map(labels.map(l => [l.id, l.category])), n = {}; for (const i of items) n[c.get(i.id)] = (n[c.get(i.id)] || 0) + 1; const same = items.slice(1).filter((x, i) => c.get(x.id) === c.get(items[i].id)).length, chance = Object.values(n).reduce((s, k) => s + k * (k - 1), 0) / (items.length || 1); return { same, chance: Math.round(chance * 10) / 10, tells: same > chance * 2 + 3 }; }
module.exports = { leaks, orderTells };
