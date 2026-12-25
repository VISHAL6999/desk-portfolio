// ---- The ticket table: two short lines for each ticket. Everything else is in the side panel
const isMeet = x => x.type === "meeting";
const draftSt = x => pendOf(x.id) ? Gate.stateOf(pendOf(x.id)) : "Waiting for approval";
const statusOf = q => q.x ? isMeet(q.x) ? ["ai", "Answer the meeting request"] : asking(q.x) ? ["wait", "Waiting for customer"] : unsure(q.x) ? ["ai", "Desk isn't sure"] : ["ai", draftSt(q.x)] : q.r.state === "done" ? ["ok", "Solved"] : q.r.state === "review" ? ["ok", "Check and close"] : Live.inClash(q.r) ? ["bad", "Check the ticket number"] : Live.unsent(q.r) ? ["wait", Gate.stateOf(Gate.draftOfTicket(q.r))] : q.j.kind === "waiting" ? ["wait", "Waiting for customer"] : [stage(q.r) > 1 ? "go" : "new", stages[stage(q.r) - 1]];
const stateOf2 = q => { const [k, t] = statusOf(q); return `<span class="sta s-${k}">${t}</span>`; }, whoOf = q => q.x || q.r.person === "You" ? "You" : q.r.person;
const deptOf = t => t === "You" ? "Customer Success (you)" : t, gotOf = q => q.r ? Rules.clock(q.r).got || Rules.at(q.r.opened, 9) : pendOf(q.id)?.m.got || 0;
const cameIn = q => { const g = gotOf(q); if (!g) return ""; const d = dayOf(g), n = gap(d, D.today); return `${n === 0 ? "today" : n === 1 ? "yesterday" : nice(d)} at ${clockT(g)}`; };
const newsOf = q => q.r && q.r.state !== "done" ? unseen(q.r) ? '<span class="nw">New</span>' : S.news[q.id] ? '<span class="nw">Updated</span>' : "" : "";
const actOf = q => q.r ? `data-req="${q.id}"` : isMeet(q.x) ? `data-popgo="${q.id}"` : `data-ask1="${q.id}"`;
const flow5 = ["Check the ticket number", "Not confirmed", "Sending", "Received", ...stages.slice(1, 4), "Send failed", "Waiting for approval", "Edited, waiting for approval", "Approved", "Desk isn't sure", "Answer the meeting request", "Waiting for customer", "Check and close", "Solved"];
const flagOf = q => (q.r ? q.r.state === "done" ? "" : flagsFor(q.r) : Live.waitFlags(q.at)).replace(/>[^<>]+ wrote again/, ">Wrote again"), lvNote = q => !q.lv ? "Not sure how serious" : ["Critical", "High"].includes(q.lv) ? pill(q.lv) : q.lv;
// Every column knows its name, how to sort and its two lines. A new column is one more entry here
const colsAll = {
  c: { n: "Customer and problem", v: q => C[q.c].name, h: q => `<span class="cn"><b>${esc(C[q.c].name)}</b>${newsOf(q)}</span><button class="ti" ${actOf(q)}>${esc(q.title)}</button>` },
  w: { n: "Department", v: q => `${depts.indexOf(q.team)}${whoOf(q)}`, h: q => q.x && unsure(q.x) ? "You decide<small>The agent isn't sure</small>" : q.team === "You" ? "Customer Success<small>You</small>" : `${esc(q.team)}<small class="${whoOf(q) === "Nobody yet" && q.j?.missed ? "late" : ""}">${q.x ? "Not sent yet" : esc(whoOf(q))}</small>` },
  p: { n: "Who has it", v: q => whoOf(q), h: q => `<span class="${whoOf(q) === "Nobody yet" && q.j?.missed ? "late" : ""}">${esc(whoOf(q))}</span>` },
  s: { n: "Status", v: q => flow5.indexOf(statusOf(q)[1]), h: q => stateOf2(q) + (flagOf(q) || `<small>Came in ${cameIn(q)}</small>`) },
  f: { n: "Came in", v: gotOf, h: q => { const m = q.x && item(q.id); return m ? `${srcOf(q.x)}${flagOf(q) || `<small>${esc(m.when)}</small>`}` : ""; } },
  d: { n: "Time left", v: q => { const p = promiseOf(q); return p.k === "late" ? p.by || 1 : p.by || 9e9; }, h: q => `${timeOf(q)}<small>${lvNote(q)}</small>` },
  e: { n: "Closed", v: q => -(q.r?.doneAt || 0), h: q => `${esc(q.r?.closed || "")}<small>Came in ${cameIn(q)}</small>` },
  t: { n: "Time to solve", v: q => solveT(q.r) ?? 9e9, h: q => `${solveT(q.r) == null ? "Not known" : long(solveT(q.r), allC1(q.r))}<small>${lvNote(q)}</small>` },
  // The drafts in Approvals
  ac: { n: "Customer and contact", v: q => C[q.c].name, h: q => `<span class="cn"><b>${esc(C[q.c].name)}</b></span><small>${esc(Trace.reporter(pendOf(q.id)))}</small>` },
  ap: { n: "Problem", v: q => q.title, h: q => `<button class="ti" ${actOf(q)}>${esc(q.title)}</button><small>${Gate.srcName(Gate.srcOfDraft(pendOf(q.id)))}</small>` },
  aw: { n: "Department and level", v: q => q.lv ? Rules.levels.indexOf(q.lv) : 1.5, h: q => unsure(q.x) ? "You decide<small>Not clear yet</small>" : `${esc(deptOf(q.team))}<small>${lvNote(q)}</small>` },
  as: { n: "Status and identity", v: q => flow5.indexOf(statusOf(q)[1]), h: q => `${stateOf2(q)}<small>${Trace.badge(Gate.identity(pendOf(q.id)))}</small>` },
  // Only for sorting
  lv: { v: q => q.lv ? Rules.levels.indexOf(q.lv) : 1.5 }, new: { v: q => -gotOf(q) }, old: { v: gotOf }
};
const K1 = ["c", "w", "s", "d"], KA = ["ac", "ap", "aw", "f", "as"], K3 = ["c", "w", "e", "t"];
const srt = {}; // how each table is sorted. Without a choice, the most urgent ticket comes first
const sortBy = (a, id, cols) => { const s = srt[id]; if (!s || !cols[s.k]) return a; const v = cols[s.k].v; return a.map((q, i) => [q, v(q), i]).sort((p, q) => (typeof p[1] === "string" ? p[1].localeCompare(q[1]) : p[1] - q[1]) * s.d || p[2] - q[2]).map(x => x[0]); };
const headRow = (id, keys, cols) => `<div class="tr th" role="row">${keys.map(k => { const s = srt[id]?.k === k ? srt[id].d : 0; return `<div role="columnheader" class="c-${k}" aria-sort="${s ? s > 0 ? "ascending" : "descending" : "none"}">${cols[k].v ? `<button data-sort="${id}|${k}">${cols[k].n}${s ? ic(s > 0 ? "up" : "down") : ""}</button>` : cols[k].n}</div>`; }).join("")}</div>`;
const rowOf = (q, keys) => `<div class="tr" role="row" data-row="${esc(q.id)}">${keys.map(k => `<div role="cell" class="c-${k}">${colsAll[k].h(q)}</div>`).join("")}</div>`;
const PAGE = 50, more1 = {}; let groupBy = "";
const homeN = ["Waiting for your approval", "Open", "To check", "Solved"], homeOf = q => q.x ? 0 : q.r.state === "done" ? 3 : q.r.state === "review" ? 2 : 1;
const groups = { lv: ["Level", q => q.lv || "Not sure", q => q.lv ? Rules.levels.indexOf(q.lv) : 1.5], st: ["Status", q => statusOf(q)[1], q => flow5.indexOf(statusOf(q)[1])], team: ["Department", q => deptOf(q.team), q => depts.indexOf(q.team)], who: ["Who has it", whoOf, q => whoOf(q)],
  home: ["", q => homeN[homeOf(q)], homeOf], turn: ["", q => pendOf(q.id)?.out?.state === "failed" ? "Not sent, please look again" : asking(q.x) ? "Waiting for the customer, nothing to do" : q.at ? "Answer these first, the customer is waiting" : "Ready for your approval", q => pendOf(q.id)?.out?.state === "failed" ? -1 : asking(q.x) ? 2 : q.at ? 0 : 1] };
function table(id, a, keys, label, group, lim) {
  const s = sortBy(a, id, colsAll), max = more1[id] || lim || PAGE, cut = s.slice(0, max), g = group && groups[group]; let body;
  if (g) { const m = new Map(); for (const q of s) (m.get(g[1](q)) || m.set(g[1](q), []).get(g[1](q))).push(q); let left = max; body = [...m].sort((x, y) => { const p = g[2](x[1][0]), q = g[2](y[1][0]); return p < q ? -1 : p > q ? 1 : 0; }).map(([n, r]) => { if (left <= 0) return ""; const h = r.slice(0, left); left -= h.length; return `<div role="rowgroup"><div role="row" class="tr gr1"><div role="rowheader"><b>${esc(n)}</b> <span class="soft">${r.length}</span></div></div>${h.map(q => rowOf(q, keys)).join("")}</div>`; }).join(""); }
  else body = `<div role="rowgroup">${cut.map(q => rowOf(q, keys)).join("")}</div>`;
  return `<div class="tbl g-tk${id === "ap" ? " g-ap" : ""}" role="table" aria-label="${esc(label)}" aria-rowcount="${a.length + 1}" data-tbl="${id}"><div role="rowgroup">${headRow(id, keys, colsAll)}</div>${body}</div>${a.length > max ? `<p class="cf">${max} of ${a.length}. <button class="link" data-more="${id}">Show ${Math.min(PAGE, a.length - max)} more</button></p>` : ""}`;
}
const empty = (icon, h, t, act = "") => `<div class="emp">${ic(icon)}<h3>${h}</h3><p>${t}</p>${act}</div>`;
// ---- Tickets: everything the CSM approved, and everything customers sent to a department
const tabs = { open: ["All open", openRows], late: ["Overdue", () => openRows().filter(lateRow)], review: ["To check", reviewRows], done: ["Solved", doneRows] };
const none2 = { open: ["check", "No open tickets", "New ones appear here by themselves."], late: ["check", "Nothing is overdue", "Every ticket is on time."], review: ["check", "Nothing to check", "When a department finishes the work, the ticket comes here. You check it and tell the customer."], done: ["past", "Nothing is solved yet", "A ticket moves here when you tell the customer that it is done."] };
// Each filter lists only what is in the table now, with the number of tickets behind it
const flt = { txt: "", lv: new Set(), st: new Set(), team: new Set(), who: new Set(), pr: new Set() };
const facets = { lv: ["Level", q => q.lv || "Not sure", [...Rules.levels, "Not sure"]], team: ["Department", q => deptOf(q.team), depts.map(deptOf)], st: ["Status", q => statusOf(q)[1], flow5], who: ["Who has it", whoOf], pr: ["Time", q => promiseW[promiseOf(q).k], Object.values(promiseW)] };
const hitText = (q, f) => [C[q.c].name, C[q.c].contact, q.title, deptOf(q.team), q.r?.person, q.r?.no, q.text].join(" ").toLowerCase().includes(f);
const fits = (q, but) => (!flt.txt.trim() || hitText(q, flt.txt.trim().toLowerCase())) && Object.entries(facets).every(([k, [, v]]) => k === but || !flt[k].size || flt[k].has(v(q)));
const nFlt = () => Object.keys(facets).reduce((n, k) => n + flt[k].size, 0), clearFlt = () => { flt.txt = ""; for (const k in facets) flt[k].clear(); };
const facetSet = k => { const [n, v, order] = facets[k], m = {}; for (const q of tabs[tabNow][1]().filter(q => fits(q, k))) m[v(q)] = (m[v(q)] || 0) + 1; for (const x of flt[k]) m[x] ??= 0; const a = Object.keys(m).sort((p, q) => order ? order.indexOf(p) - order.indexOf(q) : p.localeCompare(q)); return `<fieldset class="bx1"><legend>${n}</legend>${a.map((x, i) => `<label class="ck1" for="fx-${k}${i}"><input type="checkbox" id="fx-${k}${i}" data-fx="${k}|${esc(x)}" ${flt[k].has(x) ? "checked" : ""}><span>${esc(x)}</span><i>${m[x]}</i></label>`).join("") || '<p class="soft">Nothing to choose from.</p>'}</fieldset>${flt[k].size ? `<button class="link" data-fxno="${k}">Clear</button>` : ""}`; };
const facetBox = k => k === "more" ? `${facetSet("pr")}${facetSet("who")}<label class="gb1" for="grp">Group by<select id="grp"><option value="">Nothing</option>${["lv", "st", "team", "who"].map(g => `<option value="${g}" ${groupBy === g ? "selected" : ""}>${groups[g][0]}</option>`).join("")}</select></label>` : facetSet(k);
let tabNow = "open", gq = "";
const listNow = () => tabs[tabNow][1]().filter(q => fits(q));
function rowsHtml() {
  const all = tabs[tabNow][1](), a = listNow(), on = nFlt() || flt.txt.trim();
  const chips = Object.keys(facets).flatMap(k => [...flt[k]].map(x => `<button class="chip" data-fxoff="${k}|${esc(x)}" aria-label="Remove the filter ${esc(x)}">${esc(x)}${ic("x")}</button>`)).join("");
  return `${chips ? `<div class="chips"><span class="soft" role="status">${a.length} of ${plural(all.length, "ticket")}</span>${chips}<button class="link" data-fxall="1">Clear all</button></div>` : ""}${a.length ? table("all", a, tabNow === "done" ? K3 : K1, tabs[tabNow][0], groupBy) : on && all.length ? empty("find", "No ticket fits these filters", `${plural(all.length, "ticket")} ${all.length === 1 ? "is" : "are"} hidden.`, '<button data-fxall="1">Clear all filters</button>') : empty(...none2[tabNow])}`;
}
const tabBar = () => `<div class="tbs" role="group" aria-label="Which tickets">${Object.entries(tabs).map(([k, [n, f]]) => { const a = f(); return `<button data-tb="${k}" aria-pressed="${tabNow === k}">${n}<i class="${a.length && (k === "late" || k === "review" && a.some(lateRow)) ? "hot" : ""}">${a.length}</i></button>`; }).join("")}</div>`;
const sorts = { "": "Most urgent", "d|1": "Least time left", "lv|1": "Level", "c|1": "Customer", "w|1": "Department", "new|1": "Newest", "old|1": "Oldest" }, sortNow = () => srt.all ? `${srt.all.k}|${srt.all.d}` : "";
// What the solved tickets add up to
const pastLine = () => { const h = inState("done"); return h.length ? `<p class="cf top">${plural(h.length, "ticket")} solved so far, open for ${plural(Math.round(h.reduce((s, r) => s + (r.days || 0), 0) / h.length * 10) / 10, "day")} on average. You changed ${plural(h.filter(r => r.edited).length, "message")} before sending. You can reopen a ticket in its panel.</p>` : ""; };
const allView = () => { const m = ["pr", "who"].reduce((n, k) => n + flt[k].size, groupBy ? 1 : 0), fb = (k, n, c) => `<button class="fb ${c ? "on" : ""}" data-box="${k}" data-fb="${k}" aria-expanded="${box1.key === k}" aria-controls="fbox">${n}${c ? `<i>${c}</i>` : ""}${ic("down")}</button>`;
  return `<div class="ttl"><div><h2>Tickets</h2><p>What you approved, and what customers sent straight to a department.</p></div></div><section class="crd" aria-label="Tickets">${tabBar()}
  <div class="flt"><label class="srch s2" for="tf">${ic("find")}<input id="tf" type="search" autocomplete="off" aria-label="Filter these tickets by a word" placeholder="Filter by a word" value="${esc(flt.txt)}"></label>${(["open", "late"].includes(tabNow) ? ["lv", "team", "st"] : ["lv", "team"]).map(k => fb(k, facets[k][0], flt[k].size)).join("")}${fb("more", "More", m)}<label class="gb1 so" for="srt">Sort by<select id="srt">${Object.entries({ ...sorts, ...(tabNow === "done" ? { "": "Last closed" } : {}), ...(sortNow() in sorts ? {} : { [sortNow()]: "Your order" }) }).map(([k, n]) => `<option value="${k}" ${sortNow() === k ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>${tabNow === "done" ? pastLine() : ""}<div id="tkl">${rowsHtml()}</div></section>`; };
// ---- Approvals: the only place for drafts. After a yes the ticket is in All open, after a no there is no ticket
function approveView() {
  const a = draftRows(), n = Rules.notice(S.learn), w = a.filter(q => q.at && !asking(q.x)).length;
  return `<div class="ttl"><div><h2>Approvals</h2><p>Nothing goes to a department until you approve it.</p></div></div>
  <section class="crd" aria-label="Drafts">${a.length ? table("ap", a, KA, "Drafts that wait for you", w || a.some(q => asking(q.x) || pendOf(q.id)?.out?.state === "failed") ? "turn" : "") : empty("ai", "Nothing waits for your approval", "When a customer writes to you, the agent prepares the ticket here.")}</section>
  ${n.length ? `<button class="now1 calm" data-tablink="rules"><b>The agent noticed ${n.length === 1 ? "something" : `${n.length} things`} while watching</b><span>Decide if it becomes a rule</span></button>` : ""}
${Trace.decided()}
  <section class="alone"><h3>What the agent does, and what you decide</h3>${Trace.policy}</section>`;
}
function tableClick(b, d) {
  if (d.sort) { const [id, k] = d.sort.split("|"), s = srt[id]; s?.k !== k ? srt[id] = { k, d: 1 } : s.d > 0 ? s.d = -1 : delete srt[id]; draw(); document.querySelector(`[data-sort="${d.sort}"]`)?.focus({ preventScroll: true }); }
  else if (d.more) { more1[d.more] = (more1[d.more] || b.closest("section").querySelectorAll("[data-row]").length) + PAGE; draw(); }
  else if (d.fb) box1.key === d.fb ? shutBox() : openBox(d.fb, d.fb === "more" ? "More filters" : `Filter by ${facets[d.fb][0].toLowerCase()}`, () => facetBox(d.fb));
  else if (d.fxno) { flt[d.fxno].clear(); draw(); freshBox(); $("fbox").querySelector("input")?.focus(); }
  else if (d.fxoff) { const i = d.fxoff.indexOf("|"); flt[d.fxoff.slice(0, i)].delete(d.fxoff.slice(i + 1)); draw(); (document.querySelector(".chip") || $("tf")).focus({ preventScroll: true }); }
  else if (d.fxall) { clearFlt(); draw(); $("tf")?.focus({ preventScroll: true }); }
  else return false;
  return true;
}
document.addEventListener("input", e => { if (e.target.id === "tf") { flt.txt = e.target.value; $("tkl").innerHTML = rowsHtml(); } });
document.addEventListener("change", e => { const x = e.target.dataset?.fx; if (x) { const i = x.indexOf("|"), k = x.slice(0, i), v = x.slice(i + 1); e.target.checked ? flt[k].add(v) : flt[k].delete(v); draw(); freshBox(); } else if (e.target.id === "grp") { groupBy = e.target.value; draw(); freshBox(); $("grp")?.focus({ preventScroll: true }); } else if (e.target.id === "srt") { const [k, n] = e.target.value.split("|"); k ? srt.all = { k, d: +n } : delete srt.all; draw(); $("srt").focus({ preventScroll: true }); } });
// The arrow keys walk through the rows
document.addEventListener("keydown", e => { if (!["ArrowDown", "ArrowUp"].includes(e.key) || !e.target.matches?.(".tbl .ti")) return; const a = [...e.target.closest(".tbl").querySelectorAll(".ti")], n = a[a.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1)]; if (n) { e.preventDefault(); n.focus(); } });
