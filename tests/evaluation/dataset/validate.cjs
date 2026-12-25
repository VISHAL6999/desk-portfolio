#!/usr/bin/env node
// node tests/evaluation/dataset/validate.cjs [--write]     Checks the test set, and with --write makes docs/AI_DATASET_VALIDATION.md. Asks no AI
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), { root } = require("../../support/env.cjs"), { check } = require("../score.cjs"), { labels, changed, manifest, dir } = require("../labels.cjs");
const inputs = () => JSON.parse(fs.readFileSync(path.join(dir, "inputs.json"), "utf8")).cases, review = () => JSON.parse(fs.readFileSync(path.join(dir, "candidate/review.json"), "utf8")).cases, MIX = { "genuine complaint": 20, "positive feedback": 10, "indirect dissatisfaction": 10, "critical technical incident": 10, "billing or payment dispute": 10, "cancellation risk": 10, "ambiguous message": 10, "feature request": 5, "meeting request": 5, "multiple issues": 10 };
const customers = () => JSON.parse(execFileSync(process.execPath, ["-e", `require(${JSON.stringify(path.join(root, "virtual-company/people.js"))});console.log(JSON.stringify(People.customers.map(c=>c.id)))`], { encoding: "utf8" })), LV = ["Critical", "High", "Normal", "Low"];
// Things that must never be in an invented test set. Addresses must end in .example, which nobody can own
const PRIVATE = [["a real mail address", t => (t.match(/[\w.+-]+@[\w.-]+/g) || []).some(a => !/\.example$/i.test(a.replace(/\.$/, "")))], ["a web address", t => /https?:\/\/|www\./i.test(t)], ["a phone number", t => /(\+\d[\d ()-]{7,}|\(\d{3}\)\s*\d{3}|\b\d{3}-\d{3}-\d{4}\b)/.test(t)], ["a card or bank number", t => /\b(?:\d[ -]?){13,19}\b|\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/.test(t)], ["a password or key", t => /(password|passwort|api[ _-]?key|token|secret)\s*(is|:|=)\s*\S*\d\S*|sk-[\w-]{8,}|AKIA[A-Z0-9]{12,}|BEGIN [A-Z ]*KEY/i.test(t)], ["a social security number", t => /\b\d{3}-\d{2}-\d{4}\b/.test(t)]];
const priv = xs => xs.flatMap(x => { const t = JSON.stringify(x); return PRIVATE.filter(([, f]) => f(t)).map(([n]) => `${x.id}: looks like ${n}`); });
// v2 allows "urgent" without Critical. Then the lowest right level must still be High
function checkCandidate(xs, v1, v2, rev) {
  const bad = check(xs, v2.map(l => ({ ...l, urgent: l.priority[1] === "Critical" })), customers()), old = new Map(v1.map(l => [l.id, l])), R = new Map(rev.map(r => [r.id, r])); for (const l of v2) {
    const o = old.get(l.id), diff = Object.keys(l).filter(k => k !== "issues" && JSON.stringify(l[k]) !== JSON.stringify(o?.[k])), told = Object.keys(R.get(l.id)?.changes || {}); if (diff.sort().join() !== told.sort().join()) bad.push(`${l.id}: the change of ${diff.join(", ") || "nothing"} is not what the review says`); for (const k of told) if (JSON.stringify(R.get(l.id).changes[k]) !== JSON.stringify({ from: o[k], to: l[k] })) bad.push(`${l.id}: ${k} is described wrongly`);
    if (l.urgent && LV.indexOf(l.priority[0]) > 1) bad.push(`${l.id}: urgent, but a level below High is allowed`); if (l.priority[1] === "Critical" && !l.urgent) bad.push(`${l.id}: Critical, but not urgent`);
  } return bad;
}
function facts() {
  const xs = inputs(), v1 = labels("v1").cases, v2 = labels("v2-candidate").cases, mix = {}; for (const l of v1) mix[l.category] = (mix[l.category] || 0) + 1; const words = xs.map(x => x.body.split(/\s+/).length).sort((a, b) => a - b), denom = v => ({ complaints: v.filter(l => l.complaint).length, others: v.filter(l => !l.complaint).length, ticket: v.filter(l => l.ticket).length, mustBeCritical: v.filter(l => l.priority[0] === "Critical").map(l => l.id), mayBeCritical: v.filter(l => l.priority[1] === "Critical" && l.priority[0] !== "Critical").map(l => l.id), urgent: v.filter(l => l.urgent).map(l => l.id), unclear: v.filter(l => l.clarify).length });
  return { inputs: xs, v1, v2, mix, mixOk: JSON.stringify(Object.entries(mix).sort()) === JSON.stringify(Object.entries(MIX).sort()), frozen: changed(), structure: check(xs, v1, customers()), candidate: checkCandidate(xs, v1, v2, review()), orphans: v1.filter(l => !xs.some(x => x.id === l.id)).map(l => l.id), missing: xs.filter(x => !v1.some(l => l.id === x.id)).map(x => x.id), private: priv(xs), words: { shortest: words[0], middle: words[50], longest: words.at(-1) }, unknown: xs.filter(x => !x.sender.known).length, channel: Object.fromEntries(["email", "ticket", "phone"].map(c => [c, xs.filter(x => x.channel === c).length])), hiddenHistory: xs.filter(x => x.history.length && !x.open.length).map(x => x.id), attached: xs.filter(x => /attach|see below/i.test(x.body)).map(x => x.id), several: v1.filter(l => l.departments.length > 1).length, both: v1.filter(l => l.ticket && l.clarify).map(l => l.id), v1n: denom(v1), v2n: denom(v2) };
}
const T = (h, r) => `| ${h.join(" | ")} |\n|${h.map(() => "---").join("|")}|\n${r.map(x => `| ${x.map(c => String(c ?? "").replace(/\n+/g, " ").replace(/\|/g, "\\|")).join(" | ")} |`).join("\n")}`, dept = d => d.map(x => x === "You" ? "Customer Success" : x).join(", ");
const outcome = l => `${l.complaint ? "Complaint" : "No complaint"}. ${l.ticket ? "Needs work" : "No ticket"}. ${l.priority[0] === l.priority[1] ? l.priority[0] : l.priority.join(" to ")}. ${dept(l.departments)}.${l.clarify ? " Desk should ask back." : ""}${l.identityReview ? " Unknown sender." : ""}${l.urgent ? " Urgent." : ""}`;
function text(f = facts()) {
  const X = new Map(f.inputs.map(x => [x.id, x])), A = new Map(f.v1.map(l => [l.id, l])), B = new Map(f.v2.map(l => [l.id, l])), rev = review(), yes = (a, t = "none") => a.length ? a.join("; ") : t;
  return `<!-- Made by tests/evaluation/dataset/validate.cjs --write. Don't edit by hand. -->
# Check of the 100 test messages

The original messages and expected answers are frozen as version ${manifest().version}. This check changed neither. All proposed corrections are in a separate file and wait for a decision.

## Structure

${T(["Check", "Result"], [["Messages and expected answers", `${f.inputs.length} and ${f.v1.length}`], ["Different numbers", new Set(f.inputs.map(x => x.id)).size], ["Messages without an expected answer", yes(f.missing)], ["Expected answers without a message", yes(f.orphans)], ["Wrong or missing fields", yes(f.structure)], ["Files that differ from the frozen version", yes(f.frozen)], ["Real addresses, phone numbers, bank numbers, passwords or keys", yes(f.private)], ["The ordered mix of kinds", f.mixOk ? "as ordered" : JSON.stringify(f.mix)], ["Channels", `${f.channel.email} emails, ${f.channel.ticket} tickets, ${f.channel.phone} phone notes`], ["Unknown senders", f.unknown], ["Words in a message", `${f.words.shortest} to ${f.words.longest}, middle ${f.words.middle}`]])}

${T(["Kind", "Messages"], Object.entries(f.mix))}

## What each number is divided by

${T(["Group", "Version 1", "Candidate"], [["Real complaints", f.v1n.complaints, f.v2n.complaints], ["Other messages", f.v1n.others, f.v2n.others], ["Messages that need work (level and department are scored)", f.v1n.ticket, f.v2n.ticket], ["Only Critical is right", f.v1n.mustBeCritical.length, f.v2n.mustBeCritical.length], ["Critical is allowed, not required", `${f.v1n.mayBeCritical.length} (${f.v1n.mayBeCritical.join(", ")})`, `${f.v2n.mayBeCritical.length} (${f.v2n.mayBeCritical.join(", ")})`], ["Needs a person urgently", f.v1n.urgent.length, `${f.v2n.urgent.length} (EV-097 is new)`], ["Desk should ask back", f.v1n.unclear, f.v2n.unclear]])}

**Why 11 urgent and 10 critical?** In version 1, "urgent" is set whenever Critical is an allowed answer. The eleventh message is EV-014, where records seem to be missing. High and Critical are both right there. It must not count in the critical score, because a reader that says High makes no mistake. So the two groups are scored separately.

## Quality: what is good

- No two messages share more than half of their words (test S-36). Styles go from formal to three-word messages.
- Clue words are used against the reader on purpose, such as "critically good", "disaster" in a wish, and "a little problem" for lost court documents. The simple word rules find only 3 of the 10 critical messages, so clue words don't give the answers away.
- The expected answers are in a separate file, and the sender program never opens it.

## Quality: what is weak

1. **Desk has no field "complaint".** The scorer counts the kind "Problem" as a complaint. But one of Desk's approved rules says that an unhappy customer who wants to talk is a *Request*. An AI that follows this rule exactly loses points in EV-015 and similar messages. The strict number stays, and the report now also shows how many complaints at least became a problem, request or question.
2. **Three of the ten critical messages go further than Desk's question.** Desk tells the AI that Critical means that nobody can work or that data is lost. EV-044 (another customer's data is visible), EV-047 (payments went out twice) and EV-050 (a former employee logged in) are neither. The expected answers are right for the business, so they stay. A miss there points to a gap in Desk's question, for Step 03B.3.
3. **Desk doesn't show the AI everything.** The subject line and the earlier emails are not part of the question. Only open requests are. ${f.hiddenHistory.length} messages have earlier emails that the AI will not see: ${f.hiddenHistory.join(", ")}.
4. **Several problems, one answer.** Desk's answer has room for one problem. If the AI noticed the second one can't be measured. The candidate lists the separate needs of the 10 messages for later.
5. **Several right departments.** ${f.several} of 100 messages accept more than one department. The report shows the first choice too, which is stricter.
6. **Work and a question back at the same time:** ${f.both.join(" and ")}. That is on purpose: somebody starts, and Desk asks.
7. **Attachments and quoted mails** are mentioned in ${f.attached.join(", ")}, but there is no file. The AI can't read attachments in Desk either.
8. **One author.** The same author wrote Desk, the messages and the expected answers. All messages are in English, and there are only ${f.channel.phone} phone notes, all of them complaints.
9. **The file is sorted by kind,** and open requests carry the case number. Both would tell something, so the sender mixes the order and uses neutral numbers.

## The 15 doubtful expected answers

${rev.map(r => { const l = A.get(r.id), n = B.get(r.id), c = Object.entries(r.changes); return `### ${r.id}: ${X.get(r.id).subject}\n\n> ${X.get(r.id).body.replace(/\n+/g, " ")}\n\n${T(["Point", ""], [["Expected now", outcome(l)], ["Recommended", r.recommended], ["Also right", r.alternatives.join("; ")], ["Why it is doubtful", r.ambiguity], ["Proposed change", c.length ? `${c.map(([k, v]) => `${k}: ${JSON.stringify(v.from)} becomes ${JSON.stringify(v.to)}`).join("; ")}. Then: ${outcome(n)}` : "None"], ["Effect on the score", r.effect], ["Decision needed", r.decision || "No"]])}`; }).join("\n\n")}

## Summary of the proposed corrections

${T(["Case", "Field", "Now", "Proposed"], rev.flatMap(r => Object.entries(r.changes).map(([k, v]) => [r.id, k, JSON.stringify(v.from), JSON.stringify(v.to)])))}

${rev.filter(r => !Object.keys(r.changes).length).length} of the 15 expected answers already fit the guidance and stay. The changes of EV-034 and EV-061 make the test slightly easier, EV-088 makes it stricter against false alarms, and EV-097 adds one urgent message. The list of needs in the 10 messages with several issues is new and is not scored yet.
`;
}
module.exports = { facts, text, priv, checkCandidate };
if (require.main === module) { const f = facts(), bad = [...f.frozen, ...f.structure, ...f.candidate, ...f.private, ...f.missing, ...f.orphans, ...(f.mixOk ? [] : ["the mix of kinds"])]; if (process.argv.includes("--write")) fs.writeFileSync(path.join(root, "docs/AI_DATASET_VALIDATION.md"), text(f)); console.log(bad.length ? `Problems:\n${bad.join("\n")}` : `The test set is in order: ${f.inputs.length} messages, ${f.v1.length} expected answers.`); process.exitCode = bad.length ? 1 : 0; }
