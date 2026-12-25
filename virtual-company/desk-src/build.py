#!/usr/bin/env python3
# Builds the live copy of the CSM request desk in ../desk from ../../csm-request-desk (never changed) and the files in this folder.
import os, re, shutil
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(H, "../../csm-request-desk"); OUT = os.path.join(H, "../desk"); os.makedirs(OUT, exist_ok=True)
for f in "data sorter day flow rules report lines shared agent".split(): shutil.copyfile(f"{SRC}/{f}.js", f"{OUT}/{f}.js")
shutil.copyfile(f"{H}/live-data.js", f"{OUT}/live-data.js"); shutil.copyfile(f"{H}/../people.js", f"{OUT}/people.js")
def patch(name, reps, src=None):
    s = open(src or f"{OUT}/{name}").read()
    for r in reps:
        a, b, n = (*r, 1)[:3]; assert s.count(a) == n, (name, s.count(a), a[:90]); s = s.replace(a, b)
    open(f"{OUT}/{name}", "w").write(s)
patch("rules.js", [("function notice(L, list = watched)", "function notice(L, list = [])")])
patch("report.js", [(".length : nov[k] || 0;", ".length : 0;"), ("word: Array.isArray(b) ? b[2] : b.word", "word: b ? b[2] : \"\"")])
live = "".join(open(f"{H}/{f}.js").read() for f in ["gate", "reply", "live", "review", "trace"])
# The old button that put a ticket on the board without a form. It opens the draft in Approvals instead
dead = next(l for l in open(f"{SRC}/index.html") if l.startswith("    else if (d.put && !S.reqs.some("))
T = '"2027-01-13"'
patch("index.html", [
  ("<title>CSM request desk</title>", "<title>CSM request desk, live copy</title>"),
  ('<script src="agent.js"></script>', '<script src="agent.js"></script><script src="people.js"></script><script src="live-data.js"></script>'),
  ("</style></head>", ".demo{display:none!important}#story.on{font-weight:700}.tiles .fc{flex-wrap:wrap;align-items:center}.rch{border-left:5px solid var(--blue)}" + open(f"{H}/trace.css").read() + "</style></head>"),
  ("Example story: Monday, January 11", "Live from the virtual company"),
  ("The morning is a script, and no message is sent. A real version would read from the email, call, support and project tools a team already uses.", "This is a copy of the desk, connected to the virtual company. It gets only the emails and Salesforce tickets, and no real message is sent."),
  # Only one story: the world's clock, saved by the page around this one
  ("const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };", "let saveT = 0; const save = () => { saveT ||= setTimeout(() => { saveT = 0; if (linkUp) Live.post({ save: JSON.stringify(S), run: S.run, t: S.upto }); }, 500); };"),
  ("h = new Date().getHours(), g = h >= 4", "h = Math.floor(now() / 60), g = h >= 4"),
  ('const d = new Date(), day = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }), t = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });', 'const day = new Date(ms(D.today)).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }), t = S.feed.t;'),
  ("nextTick(); addEventListener", "addEventListener"),
  ("const draw = () => { notify();", "const draw = () => { tick(); notify();"),
  ('per: "month", by4', 'per: "now", by4'),
  ('text: "Press Play to see your day change as news comes in."', 'text: ""'),
  ("const tmw = D.week[0].day, wday", "const wday"),
  ("const stamp = (via, who, text) => ({ at: D.today, t: new Date().toLocaleTimeString(\"en-US\", { hour: \"numeric\", minute: \"2-digit\" }),", "const stamp = (via, who, text) => ({ at: D.today, t: S.feed.t,"),
  ('var clock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })', "var clock = () => S.feed.t"),
  ("Demo day: ${esc(S.feed.t)}, January 11", "${esc(S.feed.t)}"),
  (f"upd: {T}", "upd: Live.plus(2)", 2), (f"S.prep[r.id]?.upd || {T}", "S.prep[r.id]?.upd || Live.plus(2)", 2),
  ("closed = `January 11, ${S.feed.t}`", "closed = `${nice(D.today)}, ${S.feed.t}`"),
  ('due: a.size === "Big" ? "2027-01-12" : "2027-01-14"', 'due: Live.plus(a.size === "Big" ? 1 : 3)'),
  # A chief outside the virtual company can't answer, so the department's boss is asked
  ('{ to: chief, role: "runs Customer Success" }, same', "{ to: boss[r.team], role: `runs ${r.team}` }, same"),
  ("n = mine.length + un.length, m = un.length", "n = r.chN || mine.length + un.length, m = un.length"),
  # Customers who wait for the CSM's own answer are alerts too, and look the same on every page
  ("text: m ? m.text : mine.at(-1).text,", "text: m ? m.text : r.chTx || mine.at(-1).text,"), (": `today at ${r.chase}` };", ": r.chAt ? whenT(r.chAt) : `today at ${r.chase}` };"),
  ("const n = alerts().filter(x => !x.quiet).length; $(", "const n = Live.hot().length; $("),
  ("  const al = alerts().filter(x => !x.quiet), cr", "  const al = Live.hot(), cr"),
  ("const a = alerts(), on = a.filter(x => !x.quiet), off", "const a = alerts(), on = Live.hot(), off"), ("${on.map(alertCard).join(\"\")}${off", "${on.map(x => x.w ? Live.waitCard(x) : alertCard(x)).join(\"\")}${off"),
  ('[["Look at these first", alerts().filter(x => !x.quiet).map(', '[["Look at these first", Live.hot().map('), ("${said(x).head}`)], [\"Clients", "${x.w ? x.head : said(x).head}`)], [\"Clients"),
  ("  for (const r of S.reqs) { const a = Rules.clock(r).answer; if (a &&", "  for (const x of Live.waits().filter(w => w.more || w.late)) out.push({ k: `wait${x.no.n}|${x.x.id}`, id: x.x.id, lv: x.j.level, text: `${x.more ? `${x.f} wrote again, ${nth(x.no.n)} time, and has no answer from you` : `${x.f} is waiting for your answer`}: \"${x.x.title}\", ${C[x.m.c].name}.` });\n  for (const x of Live.waits().filter(w => w.crit)) out.push({ k: `crit|${x.x.id}`, id: x.x.id, lv: \"Critical\", text: `Critical, and it needs your approval: \"${x.x.title}\", ${C[x.m.c].name}.` });\n  for (const p of S.pend) if (p.out?.state === \"failed\" && !p.st) out.push({ k: `failed|${p.x.id}.${p.out.n}`, id: p.x.id, lv: \"Critical\", text: `Not sent: \"${p.x.title}\". It is back in Approvals.` });\n  for (const r of S.reqs) if (Gate.draftOfTicket(r)?.out?.state === \"unsure\") out.push({ k: `unsure|${r.id}`, id: r.id, lv: \"Critical\", text: `Salesforce hasn't confirmed \"${r.title}\".` });\n  for (const v of Live.openReview()) if (Review.urgent(v)) out.push({ k: `urgent|${v.id}`, id: v.id, lv: \"Critical\", text: `Potentially Critical, the identity is not verified: a message from ${v.who}. No ticket was sent.` });\n  for (const v of Live.openReview()) if (!Review.urgent(v)) out.push({ k: `review|${v.id}`, id: v.id, lv: \"\", text: `Needs Review: ${v.kind === \"person\" ? `${v.who} on \"${v.subject || \"a ticket\"}\"` : `a message from ${v.who}`}.` });\n  for (const r of S.reqs) { const a = Rules.clock(r).answer; if (a &&"),
  ('!start && Rules.level(r) !== "Critical") continue;', '!start && (r ? Rules.level(r) : e.lv) !== "Critical") continue;'),
  ("${unsure(x) ? NS : pill(levelOf(x))}${on ? ", "${unsure(x) ? NS : pill(levelOf(x))}${Live.waitFlags(Live.waitFor(x.id))}${on ? "),
  ('${r ? flagsFor(r) : ""}${open', '${r ? flagsFor(r) : Live.waitFlags(Live.waitFor(x.id))}${open'),
  ("const card = c => { const o = openFor(c),", "const card = c => { const w = Live.waits().filter(x => x.m.c === c), o = openFor(c),"), ("miss.length * 80 + t * 60", "miss.length * 80 + (w.length ? 90 : 0) + t * 60"),
  ('"No progress" : t ? "Due today"', '"No progress" : w.length ? w.some(x => x.more) ? "Wrote again" : "Waiting for you" : t ? "Due today"'),
  # The heading names the person who gets the message. A call is always with the main contact
  ("const f = first(r.c), j = judge(r), g = dues(r), call", "const f = Reply.first(r.id), j = judge(r), g = dues(r), call"),
  ("out.push({ k: \"cust\", to: C[r.c].contact,", "out.push({ k: \"cust\", to: Reply.name(r.id),"),
  ('return [{ k: "close", to: C[r.c].contact,', 'return [{ k: "close", to: Reply.name(r.id),'),
  ("`You speak with ${f} today at ${time(call.start)}.`", "`You speak with ${first(r.c)} today at ${time(call.start)}.`"),
  ('"Finished, needs your review" : stages[n - 1]', '"Finished, needs your review" : Live.unsent(r) ? "Waiting for Salesforce to confirm" : stages[n - 1]'),
  ("hasn't heard from us yet.` : g < 0", "hasn't heard from you yet.` : g < 0"),
  ("  if (!c.took) return { head: \"Critical, and nobody", "  if (!j.by) return { head: j.kind === \"waiting\" ? `Critical, and waiting for ${first(r.c)}.` : \"Critical, and it is with you.\", text: r.hold || r.next || \"\" };\n  if (!c.took) return { head: \"Critical, and nobody"),
  # What the CSM does goes back to the virtual company
  ('r.items.push(stamp("Message you approved", "You", t)); if (Rules.level(r) === "Critical") setClk(r, { ack: clockNow() });', 'r.items.push(stamp("Message you approved", "You", t)); r.wrote = false; Live.sent(r, t); if (Rules.level(r) === "Critical") setClk(r, { ack: clockNow() });'),
  ('r.items.push(stamp("Message you approved", "You", text)); r.state = "done";', 'r.items.push(stamp("Message you approved", "You", text)); Live.closed(r, text); r.state = "done";'),
  ('r.items.push(stamp("Sent back", "You", w)); r.state = "live";', 'r.items.push(stamp("Sent back", "You", w)); Live.reopened(r, w); r.state = "live";'),
  ('const r = get(d.reopen); r.state = "live";', 'const r = get(d.reopen); Live.reopened(r, "Reopened by the customer success manager."); r.state = "live";'),
  ('agreed: undefined, asked: undefined }); r.hold = ""; r.next = `${t === "You"', 'agreed: undefined, asked: undefined }); Live.moved(r, n || "Moved by the customer success manager."); r.hold = r.hint = ""; r.next = `${t === "You"'),
  ('if (n) r.items.push(stamp("Your note", "You", n));', 'if (n) { r.items.push(stamp("Your note", "You", n)); Live.noted(r, n); }'),
  ("r.items.push(stamp(`Message to ${t.to}`, \"You\", m)); setClk", "r.items.push(stamp(`Message to ${t.to}`, \"You\", m)); Live.asked(r, t.to, m); setClk"),
  ("S.asked[d.unask] = { sent: t, at: clock() };", "S.asked[d.unask] = { sent: t, at: clock() }; Live.question(d.unask, t); delete S.edits[d.unask];"),
  ('else if (d.ok) { S.ag.done', 'else if (d.wsend) { Live.waitSend(d.wsend); return true; }\n  else if (d.noreach) { get(d.noreach).noReach = true; draw(); $("view").focus({ preventScroll: true }); return true; }\n  else if (d.ok) { Live.doneMail(d.ok); delete S.edits[d.ok]; S.ag.done'),
  ("draft: f.reply }; delete S.edits[r.id];\n}", "draft: f.reply }; delete S.edits[r.id]; Live.routed(r, f);\n}"),
  # Needs Review: messages and people that Desk can't place
  ("  if (view.a) d.innerHTML = `<div>${close}${gotCard(", "  if (view.v) d.innerHTML = Review.panel(view.v);\n  else if (view.a) d.innerHTML = `<div>${close}${gotCard("),
  ("  <div class=\"em\"><div>", "  ${Review.list()}<div class=\"em\"><div>"),
  ("  if (j.kind === \"stuck\") return {", "  if (j.kind === \"stuck\" && r.odd) return { head: \"No progress.\", text: `${who} reported it ${whenT(c.got)}. The ticket belongs to ${r.person}, who is not in your list of colleagues. A written update was due ${whenT(j.by)}.`, to: boss[r.team], role: `runs ${r.team}`, draft: `Hi ${boss[r.team].split(\" \")[0]}, who is working on \"${r.title}\"? ${who} at ${C[r.c].name} is still waiting, and the ticket belongs to somebody I can't find in our list. Can you help me get an update today?` };\n  if (j.kind === \"stuck\") return {"),
  # Meetings: the virtual calendar decides what is asked, offered and confirmed
  ('const s = S.mt[a.id], x = found().find(y => y.id === a.item && y.type === "meeting"), old = a.moves && D.week.find(w => w.id === a.moves); return { ...(old || {}), ...a, old, x, state: s ? s.k : x && !S.ag.done[a.item] ? "you" : "",', 'const s = Live.stateOf(a), x = found().find(y => y.id === a.item && y.type === "meeting"); return { ...a, x, state: s.k,'),
  ('...[D.today, ...D.week.map(w => w.day)].filter', '...[D.today, ...[1, 2, 3, 4].map(n => Live.plus(n))].filter'),
  ('const askList = k => askAll().filter(a => a.state === k), askOf = item => D.asks.find(a => a.item === item);', 'const askList = k => askAll().filter(a => a.state === k), askOf = item => askAll().find(a => a.item === item && a.state === "you");'),
  ('a = askAll().find(y => y.item === x.id);', 'a = askOf(x.id);'),
  ('S.mt[a.id] = { k: ans.k === "other" ? "cust" : ans.k, text: t, at: clock(), ...(ans.k === "yes" ? { day: a.day, start: a.start } : ans.k === "other" ? { day: ans.slot[0], start: ans.slot[1] } : {}) };', 'if (Live.answer(a, ans.k === "other" ? "cust" : ans.k, ...(ans.k === "other" ? ans.slot : [a.day, a.start]), t) === false) return draw(), true;'),
  ('<button class="link" data-said="${a.id}">Demo: ${esc(first(a.c))} says yes</button>', ""),
  (' <button class="link" data-said="${wa.id}">Demo: ${esc(f)} says yes</button>', ""),
  ('email (${esc(l.when)})', 'invitation'), ('link from ${esc(l.who === "You" ? "your" : `${first(c.c)}\'s`)} email`', 'link from ${esc(l.who === "You" ? "your" : `${first(c.c)}\'s`)} invitation`'),
  ('In this demo the link is invented', 'The link is invented'),
  ('"None planned this week"', '"None planned"'),
  ('.map(c => ({ ...c, note: c.item && n(c.item) }))', '.filter(c => c.day >= D.today).map(c => ({ ...c, note: c.item && n(c.item) }))'),
  ('<br>${esc(c.title)}<small>${esc(c.about)}</small></span></button>', '<br>${esc(c.title)}<small>${c.day === D.today && c.start + c.min <= now() ? "Took place" : c.day === D.today && c.start <= now() ? "Now" : ""}</small></span></button>'),
  # Many clients in one department still fit
  ('<span class="fc" aria-hidden="true">${[...new Set(a.map(r => r.c))].map(av).join("")}</span>', '<span class="fc" aria-hidden="true">${(u => u.slice(0, 8).map(av).join("") + (u.length > 8 ? `<b>+${u.length - 8}</b>` : ""))([...new Set(a.map(r => r.c))])}</span>'),
  # ---- Who gets an answer (reply.js). Every message to a customer names its recipient, and none leaves without one
  ("const d = b.dataset;\n  if (noteClick(b, d)", "const d = b.dataset; if (Reply.stopped(d)) return;\n  if (noteClick(b, d)"),
  ('const draftOf = r => S.edits[r.id] ?? (paused(r.c) ? "" : r.state === "review" ? r.review.draft : S.prep[r.id]?.draft || "");', 'const draftOf = r => S.edits[r.id] ?? (paused(r.c) ? "" : Reply.greet(r.id, r.state === "review" ? r.review.draft : S.prep[r.id]?.draft || ""));'),
  ("r.edited = text.trim() !== r.review.draft.trim();", "r.edited = text.trim() !== Reply.greet(r.id, r.review.draft).trim();"),
  ('<label for="do-${r.id}">Message to ${esc(a.to)}, the customer<', '${Reply.box(r.id)}${Reply.state(r.id)}<label for="do-${r.id}">Message to ${esc(Reply.name(r.id))}, the customer<'),
  ('<button class="main" data-done="${r.id}">Send and mark done</button>` : `<button class="main" data-send="${r.id}">Send to ${esc(f)}</button>`', '<button class="main" data-done="${r.id}" ${Reply.off(r.id)}>Send and mark done</button>${Reply.quiet(r.id)}` : `<button class="main" data-send="${r.id}" ${Reply.off(r.id)}>Send to ${esc(Reply.first(r.id))}</button>`'),
  ('<label for="do-${r.id}">Message to ${esc(t.to)}, the customer,', '${Reply.box(r.id)}${Reply.state(r.id)}<label for="do-${r.id}">Message to ${esc(Reply.name(r.id))}, the customer,'),
  ('`data-done="${r.id}">Send and mark done` : `data-send="${r.id}">Send to ${esc(first(r.c))}`', '`data-done="${r.id}" ${Reply.off(r.id)}>Send and mark done` : `data-send="${r.id}" ${Reply.off(r.id)}>Send to ${esc(Reply.first(r.id))}`'),
  ('<label for="d-${r.id}">Message to ${esc(C[r.c].contact)}<', '${Reply.box(r.id)}${Reply.state(r.id)}<label for="d-${r.id}">Message to ${esc(Reply.name(r.id))}<'),
  ('data-done="${r.id}">Tell the customer and mark done</button>', 'data-done="${r.id}" ${Reply.off(r.id)}>Tell the customer and mark done</button>${Reply.quiet(r.id)}'),
  ('<label for="tk-${x.id}">Message to ${esc(C[m.c].contact)}, the customer<textarea class="msg" id="tk-${x.id}">${esc(x.draft)}<', '${Reply.box(x.id)}<label for="tk-${x.id}">Message to ${esc(Reply.name(x.id))}, the customer<textarea class="msg" id="tk-${x.id}">${esc(Live.textOf(x))}<'),
  ('<button class="main" data-ok="${x.id}">Send and mark done</button>', '<button class="main" data-ok="${x.id}" ${Reply.off(x.id)}>Send and mark done</button>'),
  ('<label for="un-t">Message to ${esc(C[m.c].contact)}, the customer<textarea class="msg" id="un-t">${esc(x.draft)}<', '${Reply.box(x.id)}<label for="un-t">Message to ${esc(Reply.name(x.id))}, the customer<textarea class="msg" id="un-t">${esc(Live.textOf(x))}<'),
  ('data-unask="${x.id}">Send to ${esc(f)}<', 'data-unask="${x.id}" ${Reply.off(x.id)}>Send to ${esc(Reply.first(x.id))}<'),
  ('<label for="sd">Message to ${esc(c.contact)}<', '${Reply.box(r.id)}${Reply.state(r.id)}<label for="sd">Message to ${esc(Reply.name(r.id))}<'),
  ('${r.state === "review" ? `data-done="${r.id}"` : `data-send="${r.id}"`}>', '${r.state === "review" ? `data-done="${r.id}"` : `data-send="${r.id}"`} ${Reply.off(r.id)}>'),
  ("  const f = first(a.c), link = linkOf(a)", "  const f = Reply.first(a.item), link = linkOf(a)"),
  ('<label for="ans-t">Message to ${esc(C[a.c].contact)}, the customer<', '${Reply.box(a.item)}${Live.meetStop(a) ? `<p class="fail" role="status">${esc(Live.meetStop(a))}</p>` : ""}<label for="ans-t">Message to ${esc(Reply.name(a.item))}, the customer<'),
  ('data-anssend="${a.id}">Send to ${esc(f)}<', 'data-anssend="${a.id}" ${Live.meetStop(a) ? "disabled" : ""}>Send to ${esc(Reply.first(a.item))}<'),
  ("const c = j.c, who = C[r.c].contact, note = lastNote(r)", "const c = j.c, who = Reply.wrote(r), note = lastNote(r)"),
  ("r.hold = `Waiting for ${first(r.c)} to reply.`; r.next = \"Read the reply.\"; } delete S.edits[r.id];", "r.hold = `Waiting for ${Reply.first(r.id)} to reply.`; r.next = \"Read the reply.\"; } delete S.edits[r.id];"),
  ("S.feed.text = `You approved a message to ${C[r.c].contact}.`", "S.feed.text = `Sending your message to ${Reply.name(r.id)}. Waiting for delivery confirmation.`"),
  # What a colleague wrote is for the CSM. It never lands in a message to the customer by itself
  ('I have an update about "${r.title}". ${a.who.split(" ")[0]} in ${r.team === "You" ? "our team" : r.team} wrote: "${a.text}"\\n\\nI\'m following it until it is solved.', 'I asked our ${r.team === "You" ? "" : `${r.team} `}team about "${r.title}", and they answered me today.\\n\\nI\'m following it until it is solved.'),
  # A department has a ticket only when Salesforce said so
  ('  if (j.kind === "nobody") return { head: "Nobody has taken this yet."', '  if (Live.unsent(r) && boss[r.team]) return { head: "This ticket is not confirmed yet.", text: `${who} reported it ${whenT(c.got)}. ${Live.told(r)}`, to: boss[r.team], role: `runs ${r.team}`, draft: `Hi ${boss[r.team].split(" ")[0]}, did a ticket about "${r.title}" for ${C[r.c].name} reach your team? I sent it, but Salesforce hasn\'t confirmed it to me yet.` };\n  if (j.kind === "nobody") return { head: "Nobody has taken this yet."'),
  ("if (j.missed && !c.asked) put(", "if (j.missed && !c.asked && !Live.unsent(r)) put("),
  ("${Rules.working(c.got) ? `${r.team} was told right away` : `${onCall} is on call and was told right away`}. Someone must", "${Live.told(r)} Someone must"),
  ('<strong>Submitted${r.team === "You" ? ". It is on your list" : ` to ${esc(r.team)}`}.</strong>', '<strong>${esc(Live.told(r))}</strong>'),
  ("`You approved it, and it went to ${esc(r.team)}`", "`You approved it for ${esc(r.team)}`"),
  # ---- Identity, approval and history (gate.js, trace.js)
  ("&& !paused(item(x.id).c)).sort(", ").sort("),
  ('a.sure && (a.match || a.level === "Critical" || S.auto.submit)', "a.sure && a.match"),
  ("Only three things go on without the CSM: news about a request that is already open, a critical problem, and what the CSM allowed", "Only news about a request that is already open goes on without the CSM"),
  ('<label class="chk"><input type="checkbox" data-auto="submit" ${S.auto.submit ? "checked" : ""}> Submit new requests without asking me</label>', ""),
  ("Critical problems always go to the department right away, and you are told. Replies always wait for you, except the fixed night message.", "New requests and critical problems always wait for your approval."),
  (dead, "    else if (d.put) { handle(d.put); return true; }\n"),
  (">Add to ${esc(t)}</button>", ">Check the request</button>"),
  ("S.ag.done[x.id] = \"joined\"; S.fresh = r.id; }", "S.ag.done[x.id] = \"joined\"; Gate.joined(x.id, r); S.fresh = r.id; }"),
  ('v = rq.key === key ? rq : { key, t: a.title, lv: a.level, to: a.team, h: a.handoff || a.next, why: "" }', 'now = Live.latest(key, a), v = rq.key === key ? rq : { key, v: Live.version(key), n: "", t: now.title, lv: now.level, to: now.team, h: now.handoff || now.next, why: "" }'),
  ("{ if (from !== to) S.learn.fixes.push(", "{ if (from !== to && !S.learn.fixes.some(x => x.field === field && x.from === from && x.to === to && x.text === String(text).slice(0, 400))) S.learn.fixes.push("),
  ('<div class="btns wide"><button class="main" id="rq-ok">Approve and submit</button><button id="rq-no">Don\'t create it</button></div></div>`;', '<label class="wide" for="rq-n">Your note for the history. You can leave it empty.<input id="rq-n" maxlength="300" value="${esc(v.n)}"></label><p class="wide" id="rq-msg" role="status">${esc(Trace.note(key))}</p><div class="btns wide"><button class="main" id="rq-ok">${Live.failed(key) ? "Approve and send again" : "Approve and send"}</button><button id="rq-save">Save changes</button><button id="rq-no">Reject</button></div></div>`;'),
  ('"rq-why": "why" }[e.target.id]', '"rq-why": "why", "rq-n": "n" }[e.target.id]'),
  ('else if (b.id === "rq-ok") { const key = rq.key;', 'else if (b.id === "rq-save") { const key = rq.key; if (!key || !rq.t.trim()) return $("rq-t")?.focus(), true; const a = fromInbox(key), f = rq, no = Gate.save(key, f);\n    if (!no) { teach("team", a.team, f.to, item(key).text, f.why.trim()); teach("level", a.level, f.lv, item(key).text, f.why.trim()); rq = {}; } else if (f.v !== Live.version(key)) f.v = Live.version(key);\n    Trace.note(key, no || `Saved as version ${Live.version(key)}. It still needs your approval.`); Trace.again(); Trace.note(key, ""); }\n  else if (b.id === "rq-ok") { const key = rq.key; if (!key) return true;'),
  ("    const m = item(key), keep = S.fl; S.fl = { c: m.c, text: m.text, src: key, at: [], a: fromInbox(key),", "    if (!rq.t.trim()) return $(\"rq-t\").focus(), true; const was = fromInbox(key), no = Gate.approve(key, rq); if (no) { rq.v = Live.version(key); Trace.note(key, no); Trace.again(); Trace.note(key, \"\"); return true; } Trace.hush();\n    const m = item(key), keep = S.fl; S.fl = { c: m.c, text: m.text, src: key, at: [], a: { ...was, match: null },"),
  ("if (!ok) return true; okMsg = { id, c: m.c };", "if (!ok) return true; if (!get(id)) { okMsg = null; if (view) shut(); draw(); return true; } okMsg = { id, c: m.c };"),
  ('else if (b.id === "rq-no") { const key = rq.key; rq = {};', 'else if (b.id === "rq-no") { const key = rq.key; if (!key) return true; if (key !== "flow") Gate.reject(key, rq.n || rq.why); rq = {}; Trace.hush();'),
  ('else if (d.unno) { S.ag.done', 'else if (d.unno) { Gate.reject(d.unno, "Nothing to do"); S.ag.done'),
  ('t = $("mv").value, n = $("nt").value.trim();\n', 't = $("mv").value, n = $("nt").value.trim(), no = Live.stuck(r, t !== r.team); if (no) return void ($("nt-n").textContent = no);\n'),
  ("  if (view.v) d.innerHTML = Review.panel(view.v);\n", "  if (view.v) d.innerHTML = Review.panel(view.v);\n  else if (view.d) d.innerHTML = Trace.panel(view.d);\n"),
  ("<h3>What happened so far</h3>${path(r)}", "${Trace.sendBox(r)}<h3>What happened so far</h3>${path(r)}${Trace.ofTicket(r)}"),
  ('The agent learns from it.</p><div class="btns"><button class="main" data-save', 'The agent learns from it.</p>${Trace.moveNote(r)}<p id="nt-n" role="status"></p><div class="btns"><button class="main" data-save'),
  ('paused(m.c) ? `<b>Read it and decide</b><p class="small">The agent is paused for this client.</p><button class="main" data-item="${x.id}">Open it</button>` : `<b>Approve the request</b>', '`<b>Approve the request</b>'),
  ('</div>${paused(m.c) ? "" : `<div class="msg4">${reqForm(x.id, fromInbox(x.id), m.c)}</div>`}</article>`;', '</div>${(p => p ? `<div class="msg4 stack2">${Trace.failBox(p)}${Trace.above(p)}</div>` : "")(pendOf(x.id))}<div class="msg4">${reqForm(x.id, fromInbox(x.id), m.c)}</div>${(p => p ? `<div class="msg4">${Trace.histBox(Gate.history(p))}</div>` : "")(pendOf(x.id))}</article>`;'),
  ("<dd>The department and you, right away. After 30 minutes of silence, the department's manager.", "<dd>You, right away. The department, when you approve the ticket. If the customer wrote to the department directly, it already knows. After 30 minutes of silence, the department's manager."),
  ('  return `<button class="now1 ${cr ? "crit" :', '  return `${Review.alarm()}<button class="now1 ${cr ? "crit" :'),
  # Screens
  ('<div class="dm"><span class="small soft">Demo: what happens next?</span><button class="link" data-dm="answer|${r.id}">${p1(r.person !== "Nobody yet" ? r.person : lead[r.team])} answers</button><button class="link" data-dm="auto|${r.id}">Only an automatic reply comes</button><button class="link" data-dm="hush|${r.id}">Nobody answers</button></div>', ""),
  ("  ${rv ? `<p style=\"margin:18px 0\">", "  ${Live.reachView()}\n  ${rv ? `<p style=\"margin:18px 0\">"),
  ('</span></button><div class="three">', '</span></button>${(n => n ? `<button class="now1 calm" data-tablink="alerts" style="margin-top:10px"><b>${plural(n, "customer")} ${n === 1 ? "hasn\'t" : "haven\'t"} heard from you yet</b><span>The messages are ready</span></button>` : "")(Live.reach().length)}<div class="three">'),
  ("${cs.map(x => av(x.c)).join(\"\")}</span></button>\n  <button class=\"c2\"", "${cs.slice(0, 11).map(x => av(x.c)).join(\"\")}</span></button>\n  <button class=\"c2\""),
  ('<p class="small soft" style="text-align:center;margin-top:10px">The example requests and meetings take place on Monday, January 11.</p>', '${S.liveNote ? `<p class="small soft" style="text-align:center;margin-top:10px">${esc(S.liveNote)} Simple word rules read the messages for now.</p>` : ""}'),
  ('"An example check, prepared for the demo."', '"Every new email arrives here by itself."'),
  ("${sample ? `<button class=\"main\" id=\"check\" ${checking", "${false ? `<button class=\"main\" id=\"check\" ${checking"),
  ("<p class=\"small soft\" style=\"margin-top:10px\">These are the demo's own dates, not your real calendar.</p>", ""),
  ("  const m = item(id); if (view) shut(); run++; running = \"\";\n  S.fl = { pick: \"\", c: m.c, text: m.text, src: id }; go(\"flow\"); startFlow();", "  if (view) shut(); go(\"flow\"); doing = id; draw();"),
  ("  return `<div class=\"ttl\"><div><h2>AI workflow</h2>", "  if (1) return `<div class=\"ttl\"><div><h2>AI workflow</h2><p>The agent reads every email and ticket. New requests to you wait here for your approval.</p></div></div>${approvalList()}${Trace.decided()}<section style=\"margin-top:30px\"><h3>What the agent does, and what you decide</h3>${Trace.policy}</section>`;\n  return `<div class=\"ttl\"><div><h2>AI workflow</h2>"),
  ("<button class=\"link small\" data-run=\"${x.id}\">Watch the agent do it step by step</button>", ""),
  ("avg = Math.round(every.reduce((s, r) => s + r.days, 0) / every.length * 10) / 10", "avg = Math.round(every.reduce((s, r) => s + r.days, 0) / (every.length || 1) * 10) / 10"),
  ("closed since December 1", "closed so far"), ('${histAll ? "" : `<button id="histall"', '${histAll || old.length < 9 ? "" : `<button id="histall"'),
  ('chg = y => { const d = y.n - y.was; return', 'chg = y => { const d = y.n - y.was; return !g.word ? "" :'),
  ("${plural(x.n, \"request\")}${d ? `, ${Math.abs(d)}", "${plural(x.n, \"request\")}${!g.word ? \"\" : d ? `, ${Math.abs(d)}"),
  ("${plural(y.n, \"request\")}. ${g.word[0].toUpperCase() + g.word.slice(1)}: ${y.was}. Click", "${plural(y.n, \"request\")}. Click"),
  ("In a real setup, the agent prepares the weekly report every Friday and the monthly report on the last working day. It comes to you first, and you decide who gets it. All of these numbers come from invented requests.", "These numbers are counted from the virtual company's emails and tickets since the first morning."),
  ("const [t, on] = link[Shared.status];", "const [t, on] = linkUp ? [\"Live, connected to the virtual company\", 1] : [\"Connecting\", 0];"),
  ("// ---- The morning check of CRM, email and calendar\n", live + "// ---- The morning check of CRM, email and calendar\n"),
], f"{SRC}/index.html")
s = open(f"{OUT}/index.html").read(); i = s.index("const boot = d =>"); j = s.index("\n}\n</script></body></html>", i)
s = s[:i] + 'document.documentElement.classList.remove("wait"); role = ""; draw(); Live.start();' + s[j:]; i = s.index("const whoami ="); j = s.index("\ndocument.documentElement.classList.remove", i); s = s[:i] + s[j+1:]
open(f"{OUT}/index.html", "w").write(s); print("desk built", len(s))
