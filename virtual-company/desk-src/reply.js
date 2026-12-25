// ---- Who gets an answer. One place decides who a message to a customer goes to, and every such message goes through it.
// The person who wrote and the main contact of the customer are two different facts. Desk never swaps one for the other:
// if the person who wrote can't be reached, the message stays here as a draft until the CSM chooses, and confirms, somebody else
const Reply = (() => {
  const bare = t => String(t || "").replace(/ \(not verified\)$/, ""), has = c => typeof c === "string" && Object.hasOwn(C, c), word1 = n => String(n || "").split(/[ @]/)[0];
  // ---- The people a customer has in the directory. Only they have a mailbox in this simulation. The invented company has one person for each customer
  const main = c => ({ id: c, name: C[c].contact, mail: People.all[c]?.email || "", role: People.all[c]?.role || "", main: 1, box: 1 });
  const directory = c => has(c) ? [main(c), ...(People.contacts || []).filter(x => x?.id && x.name && x.of === c).map(x => ({ id: x.id, name: x.name, mail: x.email || "", role: x.role || "", box: 1 }))] : [];
  // What a message is about: a ticket, or a draft that has no ticket yet. Both share one choice of recipient, so approving the ticket changes nothing here
  function topic(id) {
    const r = get(id), p = r ? Gate.draftOfTicket(r) : Gate.draft(id), c = r?.c || p?.m.c; if (!r && !p || !has(c)) return null; const o = r?.items.find(i => i.orig)?.orig, first1 = r?.items[0]?.orig;
    return { id, r, p, c, key: p ? p.m.id : r.id, ms: r ? Gate.ofTicket(r) || (first1 ? [{ from: first1.id, who: first1.who, rev: first1.rev }] : [{ from: c }]) : Gate.msgs(p), o };
  }
  // One writer of a message. A caller whose name nobody wrote down has no address, and Desk says so
  function writer(m, c) {
    if (m.note && !m.from) return { id: "", name: "", mail: "", caller: 1, idn: { state: "none" } }; const idn = Gate.person(m, c), d = directory(c).find(x => x.id === m.from || x.mail && x.mail === m.from);
    return d ? { ...d, idn } : { id: m.from || "", name: bare(m.who) || "Unknown person", mail: m.from || "", role: "", idn };
  }
  // orig: who wrote first. to: who gets the answer. They differ only after the CSM confirmed a change, or when nobody knows who called
  function who(id) {
    const t = topic(id); if (!t) return null; const orig = writer(t.ms[0], t.c), pick = S.to?.[t.key], d = pick && directory(t.c).find(x => x.id === pick.id), to = d ? { ...d, idn: { state: "existing" } } : orig.caller ? { ...main(t.c), idn: { state: "existing" } } : orig;
    const all = [...t.ms.slice(1).map(m => writer(m, t.c)), ...(t.r ? t.r.items.filter(i => i.orig).map(i => writer({ from: i.orig.id, who: i.orig.who, rev: i.orig.rev }, t.c)) : [])].filter(w => w.name && w.id !== orig.id && w.id !== to.id);
    return { ...t, orig, to, main: main(t.c), pick: d ? pick : null, others: [...new Map(all.map(w => [w.id, w])).values()] };
  }
  const name = id => who(id)?.to.name || "the customer", first1 = id => word1(name(id));
  // Who wrote first, for the words on the page and for messages to colleagues
  const wrote = r => { const w = who(r.id); return !w || w.orig.caller ? C[r.c].contact : w.orig.name; };
  // The greeting names the person who gets the message
  function greet(id, text) { const w = who(id); if (!w || !text) return text || ""; const m = String(text).match(/^(Hi|Hello|Dear) ([^,\n]{1,60}),/), known = [w.main, w.orig, ...directory(w.c)].map(x => word1(x.name)); return m && known.includes(m[2]) ? `${m[1]} ${word1(w.to.name)},${text.slice(m[0].length)}` : text; }
  // ---- The rule. Only an empty list lets a message to a customer out
  function blocks(id) {
    const w = who(id); if (!w) return ["Desk doesn't know which customer this is for."]; const n = w.to.name;
    if (!w.to.box) return [`${n} has no mailbox in this simulation, so Desk can't send this.`];
    if (!w.pick && !w.orig.caller && !Gate.isKnown(w.to.idn)) return [`The identity of ${n} is not confirmed, so Desk doesn't send this.`];
    if (w.to.id !== w.c && !directory(w.c).some(x => x.id === w.to.id)) return [`${n} doesn't belong to ${C[w.c].name}.`]; return [];
  }
  const line = (w, x) => ({ ...(w.p ? { p: w.p.m.id } : {}), ...(w.r ? { r: w.r.id } : {}), c: w.c, ...x }), label = x => x.caller ? "Caller, name not recorded" : `${x.name}${x.mail ? ` <${x.mail}>` : ""}`;
  // ---- Sending. Each message keeps its own record: who approved it, when it left, and when the mailbox confirmed it
  const outs = () => S.outs ||= [], rec = rid => outs().find(x => x.rid === rid), lastOf = w => outs().findLast(x => x.key === w.key), open = x => ["sending", "unsure"].includes(x?.st);
  // A click on Send also changes plans, such as "waiting for the customer". These values are kept, so they can come back if nothing was delivered
  const plans = ["hold", "next", "due", "chase", "wrote"], clocks = ["ack", "agreed", "answer"], pick = (o, ks) => Object.fromEntries(ks.map(k => [k, o?.[k] ?? null])), plan = r => ({ r: pick(r, plans), clk: pick(Rules.clock(r), clocks) });
  let pre = null; const note = id => { const w = who(id); pre = w && { key: w.key, ...(w.r ? plan(w.r) : {}), no: w.p?.m.no ?? null }; };
  // An approval counts for one text and one recipient
  const same = (x, w, text) => x.to.id === w.to.id && x.text === text;
  // Returns true if the message left. kind says what has to come back if it can't be delivered
  function send(id, text, kind = "answer") {
    const w = who(id), no = blocks(id), t = String(text || "").trim(); if (no.length || !t) { if (w) Gate.log("held", line(w, { by: "Desk", why: no[0] || "The message is empty.", to: label(w.to) })); S.feed.text = no[0] || "The message is empty."; return false; }
    let x = lastOf(w); if (open(x) && same(x, w, t)) return false; // the same message is on its way, so a second click sends nothing
    if (x?.st === "failed" && !x.ended && same(x, w, t)) Gate.log("resent", line(w, { a: x.rid, to: label(w.to), n: x.n + 1 }));
    else { x = { rid: `A-${S.run}-${S.outN = (S.outN || 0) + 1}`, key: w.key, c: w.c, orig: { id: w.orig.id, name: w.orig.name, mail: w.orig.mail }, to: { id: w.to.id, name: w.to.name, mail: w.to.mail }, text: t, by: Gate.actor(), at: Gate.at(), n: 0, tries: [] }; outs().push(x); Gate.log("answered", line(w, { a: x.rid, to: label(w.to), ...(w.pick ? { orig: label(w.orig) } : {}) })); }
    const was = pre?.key === w.key ? pre : {}; x.before = { ...(w.r ? { ...plan(w.r), ...(was.r ? { r: was.r, clk: was.clk } : {}) } : {}), no: was.no ?? null }; delete x.after; queueMicrotask(() => { const r = who(id)?.r; if (r) x.after = plan(r); });
    Object.assign(x, { st: "sending", kind, id, seen: 0, n: x.n + 1, err: "" }); x.tries.push({ n: x.n, at: Gate.at() }); if (w.r) { const i = w.r.items.findLast(i => i.who === "You" && i.text === t); if (i) { i.rid = x.rid; i.to = x.to.name; } }
    Live.post({ act: "mail", to: x.to.id, body: t, ths: w.r?.ths || w.p.m.ths, title: w.r?.title || w.p.x.title, c: x.c, rid: x.rid }); return true;
  }
  const end = (x, st, more) => { x.st = st; Object.assign(x.tries.at(-1), { end: st, endAt: Gate.at(), ...more }); }, ref = x => { const w = who(x.id) || who(x.key); return w ? line(w, { a: x.rid, to: label(x.to), by: "Mailbox (simulated)" }) : { c: x.c, a: x.rid, to: label(x.to), by: "Mailbox (simulated)" }; };
  // The mailbox answers. Without a yes, the text is a draft again and nobody is told that the customer knows
  function answered({ rid, ok, error, missing }) {
    const x = rec(rid); if (!x || x.st === "sent" || x.st === "failed" && !ok) return; if (ok) { end(x, "sent"); x.okAt = Gate.at(); Gate.log("delivered", ref(x)); if (x.back) again(x); S.feed.text = `Your message to ${x.to.name} was delivered.`; return redraw(); }
    end(x, "failed", { err: x.err = missing ? "The mailbox has no such message." : String(error || "The mailbox refused it.").slice(0, 200) }); Gate.log("undelivered", { ...ref(x), why: x.err }); back(x); S.feed.text = `Your message to ${x.to.name} was not delivered. It is a draft again.`; redraw();
  }
  // Only what still is as the click left it goes back. What happened since then stays
  function undo(x, { r, p }) {
    const b = x.before, a = x.after, was = (o, k, v) => !v || (o?.[k] ?? null) === v[k]; if (!b) return; if (p && !p.m.no && b.no) p.m.no = b.no; if (!r || !b.r) return;
    for (const k of plans) if (was(r, k, a?.r)) { if (b.r[k] === null) delete r[k]; else r[k] = b.r[k]; }
    const c = Rules.clock(r), back = clocks.filter(k => was(c, k, a?.clk) && (c[k] ?? null) !== b.clk[k]); if (back.length) setClk(r, Object.fromEntries(back.map(k => [k, b.clk[k] ?? undefined])));
  }
  function back(x) {
    x.back = 1; const w = who(x.id) || who(x.key); if (!w) return; const { r, p } = w; undo(x, w); if (p?.x.type === "meeting" && S.mt["N-" + p.x.id]?.k === "no") { delete S.mt["N-" + p.x.id]; delete S.ag.done[p.x.id]; }
    if (r) { const i = r.items.findLast(i => i.rid === x.rid); if (i) i.via = "Message not delivered"; r.answered = false; if (!S.edits[r.id]) S.edits[r.id] = x.text; if (x.kind === "close" && r.state === "done") { r.state = "review"; r.review ||= { summary: "The work is finished.", draft: x.text }; delete r.closed; delete r.doneAt; } }
    else { delete S.asked[p.x.id]; if (S.ag.done[p.x.id] === "handled" && p.x.type !== "request") delete S.ag.done[p.x.id]; S.edits[p.x.id] ||= x.text; }
  }
  // A yes that comes after a no: the message did arrive, so the draft goes away
  function again(x) { delete x.back; const w = who(x.id) || who(x.key); if (!w) return; const id = w.r?.id || w.p.x.id; if (S.edits[id] === x.text) delete S.edits[id]; if (w.r) { const i = w.r.items.findLast(i => i.rid === x.rid); if (i) i.via = "Message you approved"; w.r.answered = true; } else if (w.p.x.type === "request") S.asked[id] ||= { sent: x.text, at: S.feed.t }; }
  // The mailbox shows the message, so it arrived, even if its answer got lost
  const seen = (m, text) => { const x = outs().find(x => open(x) && (m.rid ? x.rid === m.rid : x.to.id === m.to && x.text.replace(/\s+/g, " ") === text.replace(/\s+/g, " "))); if (x) answered({ rid: x.rid, ok: 1 }); };
  const ask = x => { x.asked = S.feed.t; Live.post({ act: "mailfind", rid: x.rid }); }, unclear = x => { end(x, "unsure"); Gate.log("mailunsure", { ...ref(x), by: "Desk" }); ask(x); };
  // After two deliveries without an answer, or after a reload, Desk doesn't know. It asks and never sends a second time by itself
  const overdue = () => { for (const x of outs()) if (x.st === "sending" && ++x.seen > 1) unclear(x); }, fit = () => { for (const x of outs()) if (x.st === "sending") unclear(x); };
  // Two entries on the desk became one ticket, so their messages belong to it as well
  const moved = (keys, r) => { const w = who(r.id); if (w) for (const x of outs()) if (keys.includes(x.key)) Object.assign(x, { key: w.key, id: r.id }); };
  // ---- Another recipient. Only somebody from the directory of the same customer, and only after the CSM confirmed it
  function change(id, to, sure, why = "") {
    const w = who(id), d = w && directory(w.c).find(x => x.id === to); if (!w) return "This is no longer there."; if (open(lastOf(w))) return "The last message is still being confirmed. Wait for that first.";
    const home = !d && to === w.orig.id && w.pick; if (!d && !home) return `This person is not in the directory of ${C[w.c].name}.`; if (to === w.to.id) return "This person already gets the message."; if (!sure) return "Confirm first that this person may get the message.";
    const x = lastOf(w), ended = x?.st === "failed" && !x.ended, old = w.to, key = [w.r?.id, w.p?.x.id].filter(Boolean); S.to ||= {}; home || to === w.orig.id ? delete S.to[w.key] : S.to[w.key] = { id: to, by: Gate.actor(), at: Gate.at() }; if (ended) x.ended = 1;
    Gate.log("recipient", line(w, { was: label(old), now: label(d || w.orig), orig: label(w.orig), why: String(why).trim().slice(0, 300), ...(ended ? { ended: 1 } : {}) })); for (const k of key) if (S.edits[k]) S.edits[k] = greet(id, S.edits[k]); return "";
  }
  // ---- What the CSM sees next to each message
  const badge = i => `<span class="idb i-${Gate.isKnown(i) ? "ok" : ["failed", "revoked"].includes(i.state) ? "bad" : "no"}">${Gate.states[i.state] || Gate.states.none}</span>`, addr = x => `<b>${esc(x.name)}</b>${x.mail ? ` <span class="rm">${esc(x.mail)}</span>` : ""}`;
  let form = { id: "", to: "", note: "" };
  function box(id) {
    const w = who(id); if (!w) return ""; const no = blocks(id), odd = w.to.id !== w.main.id || w.orig.id !== w.to.id, list = directory(w.c).filter(x => x.id !== w.to.id), m = w.ms[0], on = form.id === id;
    const rows = [["Goes to", `${addr(w.to)} ${w.pick ? '<span class="idb i-ok">In the customer directory</span>' : badge(w.to.idn)}`], odd && ["Wrote first", w.orig.caller ? "A caller. Nobody wrote down the name" : `${addr(w.orig)}${w.pick ? ` ${badge(w.orig.idn)}` : ""}`], odd && w.to.id !== w.main.id && ["Main contact", `${addr(w.main)}. Doesn't get this message`], w.others.length && ["Reported it too", `${w.others.map(x => esc(x.name)).join(", ")}. ${w.others.length > 1 ? "They don't" : "Doesn't"} get this message`], m.cc && ["Copy asked for", `${esc(m.cc)}. Desk sends no copies`], m.replyTo && m.replyTo !== m.from && ["Asks for answers to", `${esc(m.replyTo)}. Not checked, so Desk doesn't use it`], w.pick && ["Changed by", `${esc(w.pick.by)}, ${esc(w.pick.at)}`]].filter(Boolean);
    return `<div class="rcp" data-rcp="${esc(id)}"><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${no.length ? `<div class="fail" role="status"><b>${esc(no[0])}</b> Your answer stays here as a draft.${list.length ? ` You can choose somebody else from ${esc(C[w.c].name)}, or reach ${esc(word1(w.orig.name))} outside Desk.` : ""}</div>` : ""}${list.length && !on ? `<button class="link" data-rcopen="${esc(id)}">Choose another recipient</button>` : ""}${w.pick && !on ? `<button class="link" data-rcopen="${esc(id)}" data-rcto="${esc(w.orig.id)}">Back to ${esc(w.orig.name || "the caller")}</button>` : ""}${on ? change1(id, w, list) : ""}</div>`;
  }
  function change1(id, w, list) {
    const all = [...list, ...(w.pick && w.orig.id && !list.some(x => x.id === w.orig.id) ? [w.orig] : [])], x = all.find(y => y.id === form.to) || all[0]; if (!x) return ""; form.to = x.id;
    return `<div class="rcf" role="group" aria-label="Choose another recipient">${all.length > 1 ? `<label for="rc-to">Who should get it?<select id="rc-to">${all.map(y => `<option value="${esc(y.id)}" ${y.id === x.id ? "selected" : ""}>${esc(y.name)}${y.role ? `, ${esc(y.role)}` : ""}</option>`).join("")}</select></label>` : ""}<dl><div><dt>Now</dt><dd>${addr(w.to)}</dd></div><div><dt>New</dt><dd>${addr(x)}${x.role ? `, ${esc(x.role)}` : ""}</dd></div></dl><label class="chk" for="rc-ok"><input type="checkbox" id="rc-ok"> ${esc(x.name)} belongs to ${esc(C[w.c].name)} and may read this message</label><label for="rc-why">Why? You can leave it empty.<input id="rc-why" maxlength="300"></label><p class="soft">Nothing is sent now. Read the message again, then send it.</p><p id="rc-msg" role="alert">${esc(form.note)}</p><div class="btns"><button class="main" data-rcyes="${esc(id)}">Change to ${esc(word1(x.name))}</button><button data-rcno="1">Keep ${esc(word1(w.to.name))}</button></div></div>`;
  }
  // What happened to the last message
  function state(id) {
    const w = who(id), x = w && lastOf(w); if (!x) return ""; const n = esc(x.to.name);
    return `<div class="rcs" data-rcs="${x.st}">${x.st === "sending" ? `<p class="fbk" role="status"><b>Sending your message to ${n}.</b> Waiting for delivery confirmation.</p>` : x.st === "unsure" ? `<div class="fail" role="status"><b>Your message to ${n} is not confirmed.</b> It may or may not have arrived, so Desk doesn't send it a second time.${x.asked ? ` Desk asked at ${esc(x.asked)}.` : ""}<div class="btns"><button data-rcask="${esc(x.rid)}">Check again</button></div></div>` : x.st === "failed" ? `<div class="fail" role="alert"><b>Your message to ${n} was not delivered.</b> ${esc(x.err)} Your text is unchanged. ${x.ended ? "The recipient changed, so this needs a new approval." : "Your approval still counts for the same text and the same person, so you can send it again."}</div>` : `<p class="soft">Your message to ${n} was delivered, ${esc(x.okAt)}.</p>`}</div>`;
  }
  const off = id => blocks(id).length ? "disabled" : "", quiet = id => blocks(id).length ? `<button data-done="${esc(id)}" data-quiet="1">Mark done without a message</button>` : "";
  // The text in an open message field survives when the page is drawn again
  const hold = id => { for (const k of ["un-t", `tk-${id}`]) { const e = $(k), p = Gate.draft(id); if (e && p) S.edits[p.x.id] = e.value; } }, show = () => { draw(); const s = $("sheet"); if (s.open) { const y = s.scrollTop; sheet(); s.scrollTop = y; } };
  // Runs before every other click. A message that may not go out stops here, before anything on the page changes
  function stopped(d) {
    pre = null; if (d.quiet) { S.edits[d.done] = ""; return false; } const id = d.send || d.done || d.wsend || d.unask || d.ok; if (!id) return false; note(id);
    if (d.done && !draftOf(get(d.done)).trim() || d.ok && !$("tk-" + id)?.value.trim()) return false; const no = blocks(id), w = who(id), x = w && lastOf(w), t = d.unask ? $("un-t")?.value : d.wsend ? $("do-" + id)?.value : d.ok ? $("tk-" + id)?.value : draftOf(get(id));
    if (!no.length && open(x) && same(x, w, String(t || "").trim())) no.push("This message is already on its way."); if (!no.length) return false; S.feed.text = no[0]; show(); return true;
  }
  document.addEventListener("change", e => { if (e.target.id === "rc-to") { form.to = e.target.value; form.note = ""; hold(form.id); show(); $("rc-to")?.focus(); } });
  document.addEventListener("click", e => {
    const d = e.target.closest?.("button")?.dataset; if (!d) return; const at = id => document.querySelector(`[data-rcp="${CSS.escape(id)}"]`);
    if (d.rcopen) { hold(d.rcopen); form = { id: d.rcopen, to: d.rcto || "", note: "" }; show(); at(d.rcopen)?.querySelector("select,input")?.focus(); }
    else if (d.rcno) { const id = form.id; hold(id); form = { id: "" }; show(); at(id)?.querySelector("button")?.focus(); }
    else if (d.rcyes) { const id = d.rcyes, no = (hold(id), change(id, form.to, $("rc-ok").checked, $("rc-why").value)); if (no) { form.note = no; $("rc-msg").textContent = no; return void $("rc-ok").focus(); } form = { id: "" }; S.feed.text = `The recipient is now ${name(id)}. Nothing was sent.`; show(); at(id)?.querySelector("button")?.focus(); }
    else if (d.rcask) { const x = rec(d.rcask); if (x && x.st === "unsure") { ask(x); show(); } }
  });
  return { who, wrote, name, first: first1, greet, blocks, send, answered, seen, overdue, fit, moved, change, box, state, off, quiet, stopped, directory, outs, lastOf: id => { const w = who(id); return w && lastOf(w); } };
})();
