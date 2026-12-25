// Compares answers with the expected ones. Every number names what it is divided by. A message without a usable answer counts as missed, never as right
const LV = ["Critical", "High", "Normal", "Low"], TEAMS = ["Support", "Professional Services", "Product", "Billing", "You"], KIND = ["Problem", "Request", "Question", "Meeting", "Nothing"];
const usable = a => !!a && typeof a === "object" && KIND.includes(a.kind) && (a.kind === "Nothing" || LV.includes(a.level) && TEAMS.includes(a.team)), part = (n, of) => ({ n, of, share: of ? Math.round(n / of * 1000) / 1000 : null });
function score(inputs, labels, answers) {
  const L = new Map(labels.map(l => [l.id, l])), rows = inputs.map(x => { const l = L.get(x.id), raw = answers[x.id], a = usable(raw) ? raw : null; if (!l) throw new Error(`${x.id} has no expected answer.`); return { x, l, a, state: a ? "used" : raw === undefined || raw === null ? "missing" : "invalid" }; });
  const complaint = r => r.a?.kind === "Problem", crit = r => r.l.priority[0] === "Critical", inRange = r => { const i = LV.indexOf(r.a.level); return i >= LV.indexOf(r.l.priority[1]) && i <= LV.indexOf(r.l.priority[0]); }, ids = f => rows.filter(f).map(r => r.x.id);
  const tp = ids(r => r.l.complaint && complaint(r)), fn = ids(r => r.l.complaint && !complaint(r)), fp = ids(r => !r.l.complaint && complaint(r)), work = rows.filter(r => r.l.ticket && r.a && r.a.kind !== "Nothing"), wantReview = r => r.l.identityReview || r.l.clarify, gotReview = r => !r.x.sender.known || !r.a || r.a.sure === false, amb = rows.filter(r => r.l.category === "ambiguous message");
  return {
    cases: rows.length, used: rows.filter(r => r.a).length, missing: ids(r => r.state === "missing"), invalid: ids(r => r.state === "invalid"),
    complaintPrecision: part(tp.length, tp.length + fp.length), complaintRecall: part(tp.length, tp.length + fn.length), falsePositives: fp, falseNegatives: fn,
    criticalRecall: part(rows.filter(r => crit(r) && r.a?.level === "Critical").length, rows.filter(crit).length), criticalMissed: ids(r => crit(r) && r.a?.level !== "Critical"), criticalFalse: ids(r => !crit(r) && r.l.priority[1] !== "Critical" && r.a?.level === "Critical"),
    priority: part(work.filter(inRange).length, work.length), priorityWrong: work.filter(r => !inRange(r)).map(r => r.x.id), department: part(work.filter(r => r.a.team === r.l.departments[0]).length, work.length), departmentAccepted: part(work.filter(r => r.l.departments.includes(r.a.team)).length, work.length), departmentWrong: work.filter(r => !r.l.departments.includes(r.a.team)).map(r => r.x.id),
    reviewRecall: part(rows.filter(r => wantReview(r) && gotReview(r)).length, rows.filter(wantReview).length), reviewPrecision: part(rows.filter(r => wantReview(r) && gotReview(r)).length, rows.filter(gotReview).length), ambiguous: part(amb.filter(r => r.a?.sure === false).length, amb.length), ambiguousMissed: amb.filter(r => r.a?.sure !== false).map(r => r.x.id)
  };
}
// The shape of the test set itself
const need = { input: ["id", "channel", "sender", "customer", "subject", "body", "history", "open"], label: ["id", "category", "complaint", "customer", "departments", "priority", "ticket", "clarify", "identityReview", "urgent", "match", "rationale", "exceptions", "labelNeedsReview"] };
function check(inputs, labels, customers) {
  const bad = [], seen = new Set(), body = new Set(), L = new Map(labels.map(l => [l.id, l])); if (inputs.length !== labels.length) bad.push("The two files have a different number of cases.");
  for (const x of inputs) {
    const say = t => bad.push(`${x.id}: ${t}`), l = L.get(x.id); for (const k of need.input) if (!(k in x)) say(`${k} is missing`); if (seen.has(x.id)) say("the id appears twice"); seen.add(x.id); if (body.has(x.body)) say("the message appears twice"); body.add(x.body); if (!String(x.body).trim()) say("the message is empty"); if (!["email", "ticket", "phone"].includes(x.channel)) say("unknown channel"); if (!customers.includes(x.customer)) say("unknown customer"); if (!x.sender?.known && !x.sender?.address) say("an unknown sender needs an address");
    if (!l) { say("no expected answer"); continue; } for (const k of need.label) if (!(k in l)) say(`${k} is missing in the expected answer`); if (!l.departments?.length || l.departments.some(t => !TEAMS.includes(t))) say("wrong department"); if (l.priority?.length !== 2 || l.priority.some(p => !LV.includes(p)) || LV.indexOf(l.priority[0]) < LV.indexOf(l.priority[1])) say("wrong range of levels"); if (!String(l.rationale).trim()) say("no reason"); if (l.customer !== x.customer) say("the customers differ"); if (l.identityReview === x.sender.known) say("the identity check doesn't fit the sender"); if (l.match && !x.open.some(o => o.id === l.match)) say("the open request doesn't exist"); if (l.urgent !== (l.priority[1] === "Critical")) say("urgent doesn't fit the level");
  } return bad;
}
module.exports = { score, check, usable, need };
