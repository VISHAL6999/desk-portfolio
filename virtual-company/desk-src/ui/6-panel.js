// ---- The side panel: a ticket, or a draft that waits for approval
// Where you came from: the rows of the table that opened the panel, so the next ticket is one click away
let trail = []; const keyOf = v => v?.q || v?.r;
const stepper = () => { const i = trail.findIndex(x => x.id === keyOf(view)); return i < 0 || trail.length < 2 ? "" : `<span class="stp"><button class="ico" data-goto="${i - 1}" aria-label="Previous ticket" ${i ? "" : "disabled"}>${ic("up")}</button><span aria-label="Ticket ${i + 1} of ${trail.length}">${i + 1}/${trail.length}</span><button class="ico" data-goto="${i + 1}" aria-label="Next ticket" ${i < trail.length - 1 ? "" : "disabled"}>${ic("down")}</button></span>`; };
document.addEventListener("click", e => { if (e.target.closest("#sheet,#cmd")) return; const row = e.target.closest("[data-row]"), t = row?.closest(".tbl"); trail = t && !e.target.closest("[data-sel]") ? [...t.querySelectorAll(".ti")].map(b => ({ id: b.dataset.req || b.dataset.ask1 || b.dataset.item, d: { ...b.dataset } })).filter(x => x.id) : []; }, true);
function openAt(d) { if (d.req) { if (!get(d.req)) return shut(); if (unseen(get(d.req))) S.seen.push(d.req); delete S.news[d.req]; opened = d.req; view = { r: d.req }; } else if (d.ask1) { rq = {}; view = { q: d.ask1 }; } else view = { a: d.item }; sheet(); $("sheet").scrollTop = 0; }
// The promise of one ticket, step by step: taken, answered, and what happens when nobody reacts
function slaBox(r, j) {
  const c = j.c, L = lims()[j.level], all = j.level === "Critical", q = ticketRow(r), p = promiseOf(q), out = [], add = (k, t, s) => out.push(`<li class="e-${k}"><b>${t}</b><span>${s}</span></li>`), from = c.start || c.got;
  if (r.team !== "You") { const m = c.took ? spanOf(from, c.took, all) : 0; c.took ? add(m > L.take ? "bad" : "ok", `${esc(r.person === "Nobody yet" ? r.team : r.person)} took it`, `${m < 1 ? "At once" : `After ${long(m, all)}`}. The limit is ${Rules.dur(L.take)}.`) : add(j.missed ? "bad" : "now", "Nobody has taken it", `Someone in ${esc(r.team)} ${j.missed ? "should have taken" : "must take"} it by ${byT(j.by)}.`); }
  if (r.state === "review") add("ok", "The work is finished", `${esc(first(r.c))} doesn't know yet.`);
  else if (j.kind === "waiting") add("stop", "The clock is stopped", `You are waiting for ${esc(first(r.c))} since ${sinceT(c.waits)}.`);
  else if (r.team === "You") add(p.k === "late" ? "bad" : "now", "It is with you", j.by ? `You promised an answer by ${byT(j.by)}.` : "No time limit is running.");
  else if (c.took) add(j.missed ? "bad" : "now", c.moved ? "Next written update" : "First written update", `${j.missed ? "Was due" : "Due"} ${whenT(j.by)}.`);
  if (r.state === "live" && r.team !== "You") c.answer ? add("ok", `${esc(c.answer.who)} answered you`, `${cap1(whenT(c.answer.t))}.`) : c.asked ? add(silent(j) ? "bad" : "now", `You asked ${esc(c.askTo || said({ r, j }).to)}`, `${cap1(whenT(c.asked))}. ${silent(j) ? `No answer yet. Next, ask ${esc(askTo({ r, j }).to)}.` : `An answer is due by ${byT(askBy({ r, j }))}.`}`) : j.missed ? add("next", `Ask ${esc(askTo({ r, j }).to)}`, "The message is ready above.") : j.kind !== "waiting" && add("next", "If the time runs out", `You are told, with a message to ${esc(c.took ? r.person : boss[r.team])} ready to send.`);
  return `<section class="sla p-${p.k}" aria-label="Promised answer"><div class="sl1"><h3>Promised answer</h3><strong>${timeOf(q)}</strong></div>${meter(p)}<ol>${out.join("")}</ol></section>`;
}
const grid2 = a => `<dl class="dg">${a.filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`, aiBox = t => `<div class="ab1"><h3>What the agent thinks</h3>${t}</div>`;
const panelTop = (c, right) => `<div class="pt"><span class="nm">${av(c)}<span><b>${esc(C[c].contact)}</b><button class="link" data-cust="${c}">${esc(C[c].name)}</button></span></span>${right}${stepper()}<button class="ico" data-close="1" aria-label="Close" data-tip="Close (Esc)">${ic("x")}</button></div>`;
// What the CSM can do for this ticket now. The words, the order and the buttons follow the same rules as the alerts always did
function nextBox(r, j) {
  const f = esc(Reply.first(r.id)), who = esc(Reply.name(r.id)), last = r.items.findLast(i => i.who === C[r.c].contact || i.orig), g = esc(last ? last.who.split(/[ @]/)[0] : first(r.c)), x = alerts().find(y => y.r === r) || { r, j }, c = j.c, t = said(x), to = c.askTo || t.to, late1 = x.late, all = roleOf(r), quiet = x.quiet, reach = Live.reach().includes(r);
  const acts = quiet ? [] : all, a = acts[0], b = acts[1], up = r.worse && Rules.levels.indexOf(r.worse.level) < Rules.levels.indexOf(j.level) ? r.worse : null, p = (h, s = "") => `<p><b>${h}</b>${s ? ` ${s}` : ""}</p>`;
  const facts = [
    x.ans ? p(`${esc(x.ans.who)} answered you ${whenT(x.ans.t)}:`) + `<blockquote>${esc(x.ans.text)}</blockquote>` : "",
    x.hush ? p(`You wrote to ${esc(to)} and got no answer for ${waitW(c.wait || waitDef[j.level])}.`) : "",
    x.more ? p(`${g} wrote again ${esc(x.more.when)}:`) + `<blockquote>${esc(x.more.text)}</blockquote>` : "",
    up ? `<div class="wrs"><p><b>This may have got worse.</b> ${esc(up.why)} Raise it from ${j.level} to ${up.level}?</p><div class="btns"><button data-up="${r.id}">Yes, raise it</button><button data-keep="${r.id}">Keep it ${j.level}</button></div></div>` : "",
    late1 ? p(late(r) ? `You promised ${f} an answer by ${nice(r.due)}. It is ${plural(gap(r.due, D.today), "day")} late.` : `You promised ${f} an answer by ${byT(j.by)}.`) : "",
    r.state === "review" ? p("The work is finished.", `${esc(r.review.summary)} ${f} doesn't know yet. The words of the department are internal and are not in your message.`) : "",
    r.state === "live" && !x.hush && !x.ans && r.team !== "You" && (j.missed || j.level === "Critical") ? p(esc(t.head), esc(t.text.replace(/^.*? reported it .*?[AP]M\. /, ""))) : "",
    quiet ? c.asked ? p(`You wrote to ${esc(to)} ${whenT(c.asked)}.`, `If there is no answer by ${byT(askBy(x))}, this ticket comes back to the top.`) + (lastAuto(r) ? `<p role="status">"${esc(r.items.at(-1).text)}" is an automatic reply. It doesn't count as an answer, so the clock is still running.</p>` : "") : p("You are following this.", "You get every new update.") : ""].join("");
  const cust = main => `${Reply.box(r.id)}<label for="sd">Message to ${who}, the customer<textarea id="sd" class="msg" data-draft="${r.id}">${esc(draftOf(r))}</textarea></label>${paused(r.c) ? '<p class="soft">The assistant is paused for this customer, so you write this one.</p>' : ""}`;
  const send = main => `<button class="${main ? "main" : ""}" data-send="${r.id}" ${Reply.off(r.id)}>Send to ${f}</button>`, follow = !quiet && r.state === "live" && j.level === "Critical" && !c.ack && !late1 && !x.more ? `<button data-ack="${r.id}">I'm following it</button>` : "";
  const dept = y => `<label for="ask-${r.id}">Message to ${esc(y.to)}, ${esc(y.role)}<textarea class="msg" id="ask-${r.id}" data-ask="${r.id}">${esc(S.asks[r.id] ?? y.draft)}</textarea></label>${waitSel(r, j)}<div class="btns"><button class="main" data-asksend="${r.id}">Send to ${esc(y.to.split(" ")[0])}</button></div>`;
  const own = `${cust()}<div class="btns">${send(1)}${x.ans ? `<button data-gotit="${r.id}">No message needed</button>` : reach ? `<button data-noreach="${r.id}">Not needed</button>` : follow}</div>`, extra = (h, html) => `<details class="up1"><summary>${h}</summary><div class="stack2">${html}</div></details>`;
  const main = r.state === "review" ? `${cust()}<label for="pv-${r.id}">What will stop this from happening again? You can leave it empty.<input id="pv-${r.id}" class="pv" maxlength="200"></label><div class="btns"><button class="main" data-done="${r.id}" ${Reply.off(r.id)}>Send and mark done</button>${Reply.quiet(r.id)}<button data-back="${r.id}">Send back</button></div>
    <div id="b-${r.id}" class="stack2" hidden><label for="w-${r.id}">What still needs work?<textarea id="w-${r.id}" maxlength="400"></textarea></label><div class="btns"><button data-backok="${r.id}">${r.team === "You" ? "Send back to your work" : `Send back to ${esc(r.team)}`}</button></div></div>`
    : a?.k === "dept" ? dept(a) + (follow ? `<div class="btns">${follow}</div>` : "") : a ? own : "";
  const second = r.state !== "live" ? "" : a?.k === "dept" ? extra(b ? `After that: ${esc(b.label)}` : `Write to ${f} too`, own.replace(follow, "")) : a && b ? extra(`After that: ${esc(b.label)}`, dept(b).replace('class="main"', "")) : a ? "" : extra(`Write to ${f}`, `${cust()}<div class="btns">${send(1)}${reach ? `<button data-noreach="${r.id}">Not needed</button>` : ""}</div>`);
  const head = r.state === "review" ? `Check the work, then tell ${f}` : a ? esc(a.label) : "Nothing to do right now";
  return `<section class="do1 ${a || r.state === "review" ? "" : "ok"}" aria-label="What to do now"><h3>${head}</h3>${facts || `<p>${esc(a ? a.why : calmOf(r))}</p>`}${main}</section>${second}`;
}
// The CSM matched the sender to a customer. Who really wrote stays visible
const matchedBy = (o, c) => o ? `<p class="soft">You matched this sender to ${esc(C[c].name)}. <button class="link" data-rev="${esc(o.rev)}">See the original</button></p>` : "";
function ticketPanel(r) {
  const c = C[r.c], f = first(r.c), q = ticketRow(r), j = q.j, dead = r.state === "done", own = r.items.find(i => i.who === c.contact || i.orig), wrote1 = own?.orig ? `What ${esc(own.orig.who)} wrote` : `${esc(f)}'s own words`;
  return `<div>${panelTop(r.c, stateOf2(q))}<div><h2>${esc(r.title)}</h2><p class="lbs">${lvl(r)}${dead ? "" : flagsFor(r)}</p></div>
  ${own ? `<div class="stack2"><h3>${wrote1}</h3><blockquote>${esc(own.text)}</blockquote>${matchedBy(own.orig, r.c)}${door(r) ? `<p class="soft">${esc(f)} wrote straight to ${door(r)}${r.team !== door(r) && r.team !== "You" ? `. It is now with ${esc(r.team)}` : ""}.${nightOf(r) ? ` ${esc(nightOf(r))}` : ""}</p>` : nightOf(r) ? `<p class="soft">${esc(nightOf(r))}</p>` : ""}</div>` : ""}
  ${Trace.sendBox(r)}${Reply.state(r.id)}${Review.onTicket(r)}
  ${dead ? `<section class="do1 ok"><h3>Solved</h3><p>Closed ${esc(r.closed)}${r.days ? `, after ${plural(r.days, "day")}` : ", the same day"}.</p><div class="btns"><button data-reopen="${r.id}">Reopen this ticket</button></div></section>` : nextBox(r, j)}
  ${dead ? "" : `<div class="stg">${bar(r)}</div>${slaBox(r, j)}`}
  ${grid2([["Department", esc(deptOf(r.team))], ["Who has it", dead ? esc(r.person) : r.team === "You" ? "You" : `<span class="${r.person === "Nobody yet" && j.missed ? "late" : ""}">${esc(r.person)}</span>`], ["Came in", `${nice(r.opened)}, ${esc(r.via)}`], !dead && ["Your answer", due(r).replace(/^Answer due/, "Due").replace(/^No answer date set/, "No date set")], r.why && ["Why this level", esc(r.why)], r.state === "live" && r.hold && ["Holding it up", esc(r.hold)], r.state === "live" && r.next && ["Next step", esc(r.next)]])}
  <details class="up1" id="hap"><summary>What happened so far, ${plural(r.items.length, "entry").replace(/ys$/, "ies")}</summary>${path(r)}</details>
  ${Trace.ofTicket(r)}
  ${r.state === "live" ? `<details class="up1"><summary>Change this ticket</summary><div class="stack2"><div class="two"><label for="mv">Who should have it?<select id="mv">${D.teams.map(t => `<option value="${t}" ${t === r.team ? "selected" : ""}>${deptOf(t)}</option>`).join("")}</select></label><label for="lv">How serious is it?<select id="lv">${Rules.levels.map(l => `<option ${l === Rules.level(r) ? "selected" : ""}>${l}</option>`).join("")}</select></label></div><label for="nt">Add a note<textarea id="nt" maxlength="600" style="min-height:84px"></textarea></label><p class="soft">If you change the level, write why. The agent learns from it.</p>${Trace.moveNote(r)}<p id="nt-n" role="status"></p><div class="btns"><button class="main" data-save="${r.id}">Save</button><button data-ready="${r.id}">Work is finished</button></div></div></details>` : ""}</div>`;
}
function draftPanel(x) {
  const m = item(x.id), f = esc(Reply.first(x.id)), un = unsure(x), w = S.asked[x.id], q = draftRow(x), wt = asking(x) ? null : Live.waitFor(x.id), msg = wt && `${Reply.box(x.id)}<label for="do-${x.id}">Message to ${esc(Reply.name(x.id))}, the customer<textarea class="msg" id="do-${x.id}" data-draft="${x.id}">${esc(Live.waitText(wt))}</textarea></label>`, form = un ? "" : reqForm(x.id, fromInbox(x.id), m.c), again1 = wt?.more && !m.text.includes(wt.no.text);
  const p = pendOf(x.id), bare = form.replace(/<div class="btns wide">.*$/, "</div>"), box = (h, html) => `<section class="do1"><h3>${h}</h3>${html}</section>`;
  return `<div>${panelTop(m.c, "")}<div><h2>${esc(x.title)}</h2><p class="lbs">${un ? NS : pill(levelOf(x))}${Live.waitFlags(q.at)}</p></div>
  ${Trace.failBox(p)}${Reply.state(x.id)}${Trace.above(p)}${again1 ? `<div class="stack2"><p><b>${esc(wt.f)} wrote again ${whenT(wt.no.last)}:</b></p><blockquote>${esc(wt.no.text)}</blockquote></div>` : ""}
  ${asking(x) ? `<section class="do1 ok"><h3>Waiting for ${f}</h3><p>You asked at ${w.at}: "${esc(w.sent.replace(/\s+/g, " "))}"</p><p>When ${f} answers, the agent prepares the ticket.</p></section>`
    : un ? box(`Ask ${f} what is wrong`, `<p>The agent isn't sure about this one. ${esc(x.why)}${wt ? ` <b>No answer from you since ${whenT(wt.no.since)}.</b>` : ""}</p>${msg || `${Reply.box(x.id)}<label for="un-t">Message to ${esc(Reply.name(x.id))}, the customer<textarea class="msg" id="un-t">${esc(Live.textOf(x))}</textarea></label>`}<div class="btns"><button class="main" ${wt ? "data-wsend" : "data-unask"}="${x.id}" ${Reply.off(x.id)}>Send to ${f}</button><button data-unmk="${x.id}">I know what it is, create a ticket</button><button data-unno="${x.id}">Nothing to do</button></div>`)
    : box("Proposed ticket", `<p>${wt ? `<b>No answer from you since ${whenT(wt.no.since)}.</b> ` : ""}Change anything that isn't right. The department gets it only after you approve it.</p>${wt ? bare + msg + `<div class="btns"><button class="main" data-wsend="${x.id}" ${Reply.off(x.id)}>Send and approve the ticket</button><button id="rq-ok">Approve without a message</button><button id="rq-save">Save changes</button><button id="rq-no">Reject</button></div>` : form}`)}
  ${Trace.histBox(Gate.history(p))}</div>`;
}
// Send the answer and approve the ticket in one step
function sendWait(id) { const b = $("do-" + id); if (!b?.value.trim()) return b?.focus(); if (Reply.blocks(id).length) return; if (rq.key === id && !rq.t.trim()) return $("rq-t")?.focus(); if (view) shut(); view = null; Live.waitSend(id); }
// A step that leaves the ticket where it is shows its result in the same panel
const stay = ["asksend", "ack", "up", "keep", "gotit", "noreach", "backok"];
document.addEventListener("click", e => { const d = e.target.closest?.("#sheet button")?.dataset, k = d && stay.find(n => d[n]); if (!k || !view?.r || !$("sheet").open) return; const box = { asksend: "ask-", backok: "w-" }[k]; if (box && !$(box + d[k])?.value.trim()) return; const t = $("sheet").scrollTop; sheet(); $("sheet").scrollTop = t; $("sheet").focus(); });
// Opens one thing by its id, wherever it lives now: the ticket, the draft, or the meeting request
function popTo(id) {
  if (get(id)) return openAt({ req: id }); const x = found().find(y => y.id === id); if (!x) return; if (isDone(x)) return toast("This is already done.");
  if (isMeet(x)) { if (view) shut(); go("agent"); doing = askOf(id)?.id || ""; draw(); return document.querySelector(`[data-do="${CSS.escape(doing)}"]`)?.focus(); }
  openAt({ ask1: id });
}
