// ---- The gate. One place decides if Desk may open a new ticket, and every way to a new ticket goes through it.
// Reading a message, knowing the customer, knowing the person, preparing a ticket and approving it are separate steps, and each one leaves a line in the history.
// This is a rule inside a simulation, not a login: everybody who can open this page counts as the CSM
const Gate = (() => {
  let fullName = ""; // as the page of the company tells it. The greeting uses only the first name
  const methods = { crm: "Confirmed against an existing trusted CRM record", contact: "Confirmed through an established customer contact", channel: "Confirmed through a previously verified channel", docs: "Confirmed through documented account information" };
  const states = { existing: "Verified existing contact", unverified: "Unverified contact", matched: "Customer matched, identity not verified", verified: "Verified by CSM", failed: "Unable to verify", revoked: "Verification revoked", none: "No verification recorded" };
  const sources = { claude: "Desk AI", rules: "Rule-based fallback", csm: "Manual CSM classification" }, srcName = by => Object.hasOwn(sources, by) ? sources[by] : "Unknown or unavailable";
  const has = c => typeof c === "string" && Object.hasOwn(C, c), at = () => `${nice(D.today)}, ${S.feed.t}`, actor = () => fullName || String(who || "").trim() || "CSM (name not available)";
  // ---- The history. Lines are only added, never changed or removed
  const log = (type, x) => { S.trail ||= []; S.trailN = (S.trailN || S.trail.length) + 1; const e = { id: `E-${S.trailN}`, type, at: at(), t: clockNow(), by: actor(), ...x }; S.trail.push(e); return e; };
  const draft = id => (S.pend || []).find(p => p.m.id === id || p.x.id === id), byOp = op => op ? (S.pend || []).find(p => p.out?.op === op) : null, draftOfTicket = r => r?.dr ? draft(r.dr) : null;
  // One Salesforce ticket can come from several drafts. The first one opened it on the desk, the others are in "also"
  const draftsOf = r => [r?.dr, ...(r?.also || [])].filter(Boolean).map(draft).filter(Boolean), ticketOf = p => S.reqs.find(r => r.dr === p.m.id || r.also?.includes(p.m.id));
  // The messages behind a draft, as they came. The first one is the original complaint, and it stays first. An older save has only the text
  const msgs = p => p.m.msgs || [{ id: String(p.m.id).replace(/^F-/, ""), th: p.m.ths?.[0] || "", from: p.m.orig?.id || p.m.c || "", who: p.m.orig?.who || p.m.who || "", rev: p.m.orig?.rev, text: p.m.text, when: p.m.when, t: p.m.at, old: 1 }];
  // Every original message behind a ticket, each one once
  const ofTicket = r => { const own = r.dr ? [] : r.msgs || [], a = [...draftsOf(r).flatMap(msgs), ...own, ...(r.msgs2 || [])]; if (r.also?.length || r.msgs2?.length) a.sort((x, y) => (x.t ?? 0) - (y.t ?? 0)); return a.length ? [...new Map(a.map(m => [`${m.id}|${m.rev || ""}`, m])).values()] : null; };
  const history = p => { const ms = msgs(p), revs = new Set(ms.map(m => m.rev).filter(Boolean)); return (S.trail || []).filter(e => e.p === p.m.id || e.rev && revs.has(e.rev)); }, ofReview = id => (S.trail || []).filter(e => e.rev === id);
  // ---- Who is the person? A known address in the customer list is enough. Everybody else needs the CSM's own confirmation
  function person(m, c) {
    if (m.rev) { const v = (S.review || []).find(y => y.id === m.rev), i = v?.idn; return !i ? { state: "none" } : i.state === "verified" && i.c !== c ? { ...i, state: "matched" } : i; }
    return has(m.from) && m.from === c ? { state: "existing", c, method: "Known address in the customer directory" } : { state: "unverified" };
  }
  const isKnown = i => i.state === "existing" || i.state === "verified", identity = p => { const a = msgs(p).map(m => person(m, p.m.c)); return a.find(i => !isKnown(i)) || a[0] || { state: "none" }; };
  // ---- The proposed ticket. What was suggested stays in "a", what the CSM changed is in "e"
  const now = p => { const a = { ...p.a, title: p.x.title, team: p.x.team, level: levelOf(p.x), ...p.e }; a.handoff = a.handoff || a.next || p.m.text.slice(0, 400); return a; }, ver = p => p.v || 1, key = p => { const a = now(p); return JSON.stringify([p.m.c, a.title, a.team, a.level, a.handoff, ver(p)]); };
  const srcOfDraft = p => p.e?.by === "csm" ? "csm" : p.a?.by;
  const stateOf = p => p.st === "rejected" ? "Rejected" : p.st === "returned" ? "Verification pending" : p.out?.state === "sending" ? "Sending" : p.out?.state === "unsure" ? "Not confirmed" : p.out?.state === "sent" ? "Sent" : p.st === "joined" ? "Added to an open ticket" : p.st === "followed" ? "Already with a department" : p.out?.state === "failed" ? "Send failed" : valid(p) ? "Approved" : p.e || ver(p) > 1 ? "Edited, waiting for approval" : "Waiting for approval";
  const valid = p => !!p.ap && p.ap.v === ver(p) && p.ap.key === key(p);
  const line = (p, x) => ({ p: p.m.id, m: msgs(p)[0]?.id || "", c: p.m.c, src: srcOfDraft(p), v: ver(p), ...x });
  // A new version. An approval belongs to one version only, so it ends here
  function bump(p, type, x, was = stateOf(p), ended = valid(p)) { p.v = ver(p) + 1; log(type, line(p, { was, now: stateOf(p), ...(ended ? { ended: 1 } : {}), ...x })); }
  function edit(p, f) {
    const o = now(p), n = { title: String(f.t ?? o.title).trim().slice(0, 120), team: f.to ?? o.team, level: f.lv ?? o.level, handoff: String(f.h ?? o.handoff).trim().slice(0, 800) }, fields = Object.keys(n).filter(k => n[k] !== o[k]).map(k => ({ f: k, from: o[k], to: n[k] }));
    if (!fields.length) return false; const was = stateOf(p), ended = valid(p), big = ["Critical", "High"].includes(n.level) ? "Big" : "Small", by = p.e?.by || (fields.some(x => x.f === "team" || x.f === "level") ? "csm" : undefined);
    p.e = { ...n, size: big, ...(by ? { by } : {}) }; Object.assign(p.x, { title: n.title, team: n.team, level: n.level, size: big }); bump(p, "edited", { fields, why: String(f.why || f.n || "").trim().slice(0, 300) }, was, ended); return true;
  }
  // ---- The rule. The list says what is missing, and only an empty list lets a ticket out
  function blocks(p, approved = true) {
    if (!p || !(S.pend || []).includes(p) || p.x.type !== "request") return ["There is no proposed ticket to send."];
    const out = [], a = now(p), d = S.ag.done[p.x.id], open = p.x.match && get(p.x.match);
    if (["sending", "unsure", "sent"].includes(p.out?.state) || ticketOf(p)) return ["This draft already has a ticket."];
    if (p.st || d && d !== "added") return ["This draft is already decided."];
    if (!has(p.m.c)) out.push("The customer is not known.");
    if (!msgs(p).length || msgs(p).some(m => !isKnown(person(m, p.m.c)))) out.push("The identity of the person who wrote is not verified.");
    if (open && open.state !== "done") out.push(`The open ticket "${open.title}" already covers this problem. Add the message there.`);
    if (unsure(p.x)) out.push("Desk isn't sure what this is about. Decide that first.");
    if (!a.title || !D.teams.includes(a.team) || !Rules.levels.includes(a.level) || !a.handoff) out.push("The title, the department, the level or the text for the department is missing.");
    if (approved && !valid(p)) out.push(p.ap ? "The draft changed after your approval. Approve the latest version." : "This ticket needs your approval.");
    return out;
  }
  // The CSM's yes, for exactly what the form shows. Returns the reason if it can't be given
  function approve(id, f = {}) {
    const p = draft(id); if (!p) return "This draft is no longer there.";
    if (f.v != null && f.v !== ver(p)) return "This draft changed while it was open. Read it again, then approve it.";
    if (p.st || !["failed", undefined].includes(p.out?.state)) return blocks(p, false)[0] || "This draft already has a ticket.";
    edit(p, f); const no = blocks(p, false); if (no.length) return no[0];
    if (valid(p)) { log("retried", line(p, { was: stateOf(p), now: "Sending", op: p.out?.op })); return ""; }
    const was = stateOf(p); p.ap = { v: ver(p), key: key(p), by: actor(), at: at() }; log("approved", line(p, { was, now: "Approved", why: String(f.n || "").trim().slice(0, 300) })); return "";
  }
  const save = (id, f) => { const p = draft(id); if (!p || p.st) return "This draft is no longer there."; if (f.v != null && f.v !== ver(p)) return "This draft changed while it was open. Read it again, then save it."; return edit(p, f) ? "" : "Nothing was changed."; };
  function reject(id, why) { const p = draft(id); if (!p || p.st || !["failed", undefined].includes(p.out?.state)) return; const was = stateOf(p); p.st = "rejected"; delete p.ap; S.ag.done[p.x.id] = "handled"; log("rejected", line(p, { was, now: "Rejected", why: String(why || "").trim().slice(0, 300) })); }
  // The message belongs to a ticket that is already open. That ticket goes on, and no new one is made
  function joined(id, r) { const p = draft(id); if (!p || p.st) return; const was = stateOf(p); p.st = "joined"; log("joined", line(p, { was, now: stateOf(p), r: r.id, k: r.k, no: r.no })); }
  // A rejected draft can come back, but only as a new version without an approval
  function restore(id) { const p = draft(id); if (p?.st !== "rejected") return; delete p.st; delete S.ag.done[p.x.id]; delete p.ap; bump(p, "reopened", { was: "Rejected" }); }
  // ---- Sending. One draft has one number for all its attempts, so the other side can recognise a repeated one
  function sending(p, r) { const n = (p.out?.n || 0) + 1; p.out = { op: p.out?.op || `T-${S.run}-${p.m.id}`, state: "sending", n, v: ver(p), at: at(), seen: 0, tries: [...(p.out?.tries || []), { n, at: at() }] }; r.dr = p.m.id; log("sending", line(p, { was: "Approved", now: "Sending", r: r.id, op: p.out.op, n })); }
  // The time of the approval, of each attempt and of the confirmation are three different facts
  const ends = (p, end, err) => { const t = p.out?.tries?.at(-1); if (t) Object.assign(t, { end, endAt: at(), ...(err ? { err } : {}) }); };
  function sent(p, r, k, no) { if (p.out?.state === "sent") return; const was = stateOf(p); p.out = { ...p.out, state: "sent", k, no, err: "", okAt: at() }; ends(p, "sent"); log("sent", line(p, { by: "Salesforce (simulated)", was, now: "Sent", r: r?.id, k, no, op: p.out.op })); }
  function failed(p, err) { const was = stateOf(p); p.out = { ...p.out, state: "failed", err, at: at() }; ends(p, "failed", err); log("failed", line(p, { by: "Salesforce (simulated)", was, now: "Send failed", why: err, op: p.out.op, n: p.out.n })); }
  function unclear(p) { p.out.state = "unsure"; ends(p, "unsure"); log("unsure", line(p, { by: "Desk", was: "Sending", now: "Not confirmed", op: p.out.op })); }
  return { iam: n => { fullName = String(n || "").trim().slice(0, 120); }, methods, states, srcName, actor, at, log, draft, byOp, draftOfTicket, draftsOf, ticketOf, ofTicket, msgs, history, ofReview, person, isKnown, identity, now, ver, valid, srcOfDraft, stateOf, line, bump, blocks, approve, save, reject, joined, restore, sending, sent, failed, unclear };
})();
