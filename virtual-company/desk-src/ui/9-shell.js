// ---- The command box: one place to find a ticket, a customer or a page, and to start an action
let cmdA = [], cmdI = 0;
const cmdOpen = () => { if ($("cmd").open) return; menu(false); shutBox(); bellBox(false); $("gs").value = ""; $("cmd").showModal(); cmdDraw(); $("gs").focus(); };
function cmdItems(t) {
  const f = t.trim().toLowerCase(), has = (...a) => a.join(" ").toLowerCase().includes(f), out = [], add = (g, list) => list.forEach(x => out.push({ g, ...x }));
  const tick = q => ({ ic: q.x ? "ai" : "ticket", t: q.title, s: `${C[q.c].name}. ${promiseOf(q).say}`, e: q.lv ? pill(q.lv) : "", run: () => { trail = []; openAt(q.r ? { req: q.id } : paused(q.c) ? { item: q.id } : { ask1: q.id }); } });
  const show = (tab, set) => () => { clearFlt(); tabNow = tab; set?.(); go("all"); };
  const pages = [...document.querySelectorAll("#nav button")].map(b => ({ ic: b.querySelector("[data-ic]").dataset.ic, t: b.querySelector("span:nth-of-type(2)").textContent, s: "Page", run: () => go(b.id.slice(4)) }));
  const top = Live.hot()[0], dr = toApprove().find(q => !paused(q.c)), acts = [
    top && { ic: "alert", t: "Start with the most urgent ticket", k: "alerts", s: top.r.title, run: () => { trail = []; popTo(top.r.id); } }, dr && { ic: "ai", t: "Check the next AI draft", s: dr.title, run: () => openAt({ ask1: dr.id }) },
    { ic: "clock", t: "Show overdue tickets", run: show("late") }, { ic: "clock", t: "Show tickets that are due soon", run: show("open", () => flt.pr.add("Due soon")) }, { ic: "check", t: "Check finished work", k: "needs your review", run: show("review") }, { ic: "past", t: "Show solved tickets", k: "history", run: show("done") }, { ic: "mail", t: "Write to customers who haven't heard from you", run: () => go("agent") }, { ic: "day", t: "See my plan for today", k: "my day", run: () => go("day") }, { ic: "rules", t: "Open the rules and settings", k: "name assistant pause limits", run: () => go("rules") }, { ic: "alert", t: "Show critical tickets", run: show("open", () => flt.lv.add("Critical")) }, { ic: "users", t: "Show tickets nobody has taken", run: show("open", () => flt.who.add("Nobody yet")) },
    sample && { ic: "ai", t: "Write the daily briefing with Claude", run: () => { go("home"); writeBrief(); } }, sample && ranked().length && { ic: "day", t: "Plan my day with Claude", run: () => { go("day"); planDay(); } },
    { ic: "gear", t: "Use the light theme", run: () => setPv({ theme: "light" }) }, { ic: "gear", t: "Use the dark theme", run: () => setPv({ theme: "dark" }) }, { ic: "gear", t: "Use the same theme as my computer", run: () => setPv({ theme: "auto" }) }, { ic: "gear", t: pv.dense ? "Make ticket rows comfortable" : "Make ticket rows compact", run: () => setPv({ dense: !pv.dense }) }, innerWidth > 900 && { ic: "side", t: pv.fold ? "Open the menu wide" : "Fold the menu", run: () => setPv({ fold: !pv.fold }) }].filter(Boolean);
  if (!f) { add("Needs you now", Live.hot().slice(0, 3).map(x => tick(x.w ? draftRow(x.x) : ticketRow(x.r)))); add("Actions", acts.slice(0, 7)); add("Pages", pages); return out; }
  const tk = everyRow().filter(q => hitText(q, f)), cs = cards().filter(x => has(C[x.c].name, C[x.c].contact));
  add("Customers", cs.slice(0, 5).map(x => ({ ic: "users", t: C[x.c].name, s: `${C[x.c].contact}, ${x.n ? plural(x.n, "open ticket") : "nothing open"}`, run: () => { doing = ""; order = {}; go("live", x.c); } }))); add("Tickets", tk.slice(0, 6).map(tick)); add("Actions", acts.filter(x => has(x.t, x.k || ""))); add("Pages", pages.filter(x => has(x.t)));
  if (tk.length || cs.length) add("Everything", [{ ic: "find", t: `See all results for "${t.trim()}"`, s: `${plural(cs.length, "customer")}, ${plural(tk.length, "ticket")}`, run: () => seek(t) }]);
  return out;
}
function cmdDraw() {
  cmdA = cmdItems($("gs").value); cmdI = 0; let g = "", h = "";
  cmdA.forEach((x, i) => { if (x.g !== g) { h += `${g ? "</div>" : ""}<div role="group" aria-labelledby="cg-${i}"><p id="cg-${i}">${x.g}</p>`; g = x.g; } h += `<div role="option" id="co-${i}" data-co="${i}" aria-selected="false">${ic(x.ic)}<span><b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}</span>${x.e || ""}</div>`; });
  $("cml").innerHTML = h ? h + "</div>" : ""; $("cmn").innerHTML = cmdA.length ? "" : "<b>Nothing found.</b> Try a customer, a person, or a word from the message."; cmdMark(0);
}
const cmdMark = i => { if (!cmdA.length) return $("gs").removeAttribute("aria-activedescendant"); $("co-" + cmdI)?.setAttribute("aria-selected", "false"); cmdI = (i + cmdA.length) % cmdA.length; const o = $("co-" + cmdI); o.setAttribute("aria-selected", "true"); o.scrollIntoView({ block: "nearest" }); $("gs").setAttribute("aria-activedescendant", "co-" + cmdI); };
const cmdRun = i => { const x = cmdA[i]; if (!x) return; $("cmd").close(); x.run(); };
$("gs").oninput = cmdDraw; $("gsb").onclick = cmdOpen;
$("cmd").addEventListener("keydown", e => { const n = { ArrowDown: cmdI + 1, ArrowUp: cmdI - 1 }[e.key]; if (n != null) { e.preventDefault(); cmdMark(n); } else if (e.key === "Enter") { e.preventDefault(); cmdRun(cmdI); } });
$("cmd").addEventListener("click", e => { e.stopPropagation(); if (e.target === $("cmd")) return $("cmd").close(); const o = e.target.closest("[data-co]"); if (o) cmdRun(+o.dataset.co); });
$("cml").addEventListener("pointermove", e => { const o = e.target.closest("[data-co]"); if (o && +o.dataset.co !== cmdI) { $("co-" + cmdI)?.setAttribute("aria-selected", "false"); cmdI = +o.dataset.co; o.setAttribute("aria-selected", "true"); $("gs").setAttribute("aria-activedescendant", o.id); } });
// All results on one page
const seek = t => { gq = t; head(); body(); scrollTo(0, 0); if (t) $("view").focus({ preventScroll: true }); };
function searchView() {
  const f = gq.trim().toLowerCase(), a = everyRow().filter(q => hitText(q, f)), cs = cards().filter(x => (C[x.c].name + " " + C[x.c].contact).toLowerCase().includes(f));
  return `<div class="ttl"><div><h2>Results for "${esc(gq.trim())}"</h2><p>${a.length || cs.length ? `${plural(cs.length, "customer")} and ${plural(a.length, "ticket")}` : "Nothing found. Try a customer, a person or a word from the message."}</p></div><div class="btns"><button data-gs="1">Search again</button><button data-gx="1">Clear the search</button></div></div>
  ${cs.length ? `<section class="crd"><div class="ch"><h2>Customers</h2></div>${custTable(cs, "s0")}</section>` : ""}${a.length ? `<section class="crd" aria-label="Tickets">${table("s1", a, K1, "Tickets", "home")}</section>` : ""}`;
}
// ---- The menu, the bell and the short message at the bottom
let clickT = 0, saidT = null, toastT = 0; addEventListener("click", () => { clickT = Date.now(); }, true);
// It stays long enough to be read, and as long as somebody points at it. The close button and Escape end it at once
const toastOff = () => { clearTimeout(toastT); $("toast").hidden = true; }, toastGo = () => { clearTimeout(toastT); toastT = setTimeout(toastOff, Math.min(12000, Math.max(4500, $("toast").textContent.length * 70))); };
const toast = t => { const b = $("toast"); b.innerHTML = `<span>${esc(t)}</span><button type="button" data-toastx="1">Close</button>`; b.hidden = false; toastGo(); };
for (const [k, f] of [["pointerenter", () => clearTimeout(toastT)], ["focusin", () => clearTimeout(toastT)], ["pointerleave", toastGo], ["focusout", toastGo]]) $("toast").addEventListener(k, f);
$("toast").addEventListener("click", e => { if (e.target.closest("[data-toastx]")) { e.stopPropagation(); toastOff(); $("view").focus({ preventScroll: true }); } });
$("ntf").addEventListener("keydown", e => { if (e.key !== "Escape") return; e.stopPropagation(); if ($("toast").contains(e.target)) toastOff(); else { pop = null; showPop(); } $("view").focus({ preventScroll: true }); });
function shell() {
  const ap = toApprove(), hot = Live.hot().length, n = { flow: ap.length, all: openRows().length, agent: mailbox().length + askList("you").length + Live.openReview().length };
  for (const [k, v] of Object.entries(n)) { const i = document.querySelector(`#tab-${k} i`); i.textContent = v || ""; i.hidden = !v || !linkUp; if (k === "flow") i.classList.toggle("hot", ap.some(q => q.at)); }
  for (const b of document.querySelectorAll("#nav button")) { const on = !gq.trim() && b.id === `tab-${S.tab === "day" ? "home" : S.tab}`; on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); }
  const nm = hiName(); $("me1").textContent = nm ? ini2(nm) : "You"; $("dot").hidden = !hot; $("bell").setAttribute("aria-label", hot ? `${hot} need${hot === 1 ? "s" : ""} you, open the notifications` : "Open the notifications");
  $("sync").innerHTML = `${pulse()}<small>Reads your email, the departments' email, Salesforce and your calendar.</small>`;
  document.body.classList.toggle("seek", !!gq.trim());
  if (S.feed.text !== saidT) { if (saidT !== null && S.feed.text && Date.now() - clickT < 2500) toast(S.feed.text); saidT = S.feed.text; }
}
const menu = on => { document.body.classList.toggle("open1", on); $("burger").setAttribute("aria-expanded", on); }, bellBox = on => { $("bells").hidden = !on; $("bell").setAttribute("aria-expanded", on); if (on) $("bells").innerHTML = `<h2>Notifications today</h2>${S.notes.map(n => `<button data-popgo="${esc(n.id)}"><small>${n.t}</small>${esc(n.text)}</button>`).join("") || '<p class="soft">Nothing yet.</p>'}`; };
$("burger").onclick = () => { const on = !document.body.classList.contains("open1"); menu(on); if (on) document.querySelector("#nav [aria-current]")?.focus({ preventScroll: true }); }; $("shade").onclick = () => menu(false); $("fold").onclick = () => setPv({ fold: !pv.fold });
$("bell").onclick = () => { shutBox(); bellBox($("bells").hidden); }; $("me1").onclick = () => { bellBox(false); box1.key === "view" ? shutBox() : openBox("view", "Settings", viewBox); };
document.addEventListener("click", e => { if (!$("bells").hidden && !e.target.closest("#bell") && (!e.target.closest("#bells") || e.target.closest("button"))) bellBox(false); });
addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (view) shut(); cmdOpen(); } else if (e.key === "Escape" && !$("cmd").open) { if (box1.key) shutBox(true); else if (!$("bells").hidden) { bellBox(false); $("bell").focus(); } else if (document.body.classList.contains("open1")) { menu(false); $("burger").focus(); } } });
$("fbox").addEventListener("keydown", e => { if (!["ArrowDown", "ArrowUp"].includes(e.key)) return; const a = [...$("fbox").querySelectorAll("input,button")], n = a[a.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1)]; if (n) { e.preventDefault(); n.focus(); } });
const refocus = s => document.querySelector(s)?.focus({ preventScroll: true });
function lookClick(b, d) {
  if (d.tb) { tabNow = d.tb; delete more1.all; if (d.all) { clearFlt(); go("all"); } else { draw(); refocus(`.tbs [data-tb="${d.tb}"]`); } }
  else if (d.ask1 || d.item) openAt(d); else if (d.goto) { const t = trail[+d.goto]; if (t) { openAt(t.d); (document.querySelector(`#sheet [data-goto="${d.goto > 0 && +d.goto === trail.length - 1 ? d.goto - 1 : +d.goto + 1}"]:not(:disabled)`) || document.querySelector("#sheet [data-close]"))?.focus({ preventScroll: true }); } }
  else if (d.gx) seek(""); else if (d.gs) cmdOpen();
  else if (d.pv) { const [n, k] = d.pv.split("|"); setPv(n === "Theme" ? { theme: k } : { dense: k === "dense" }); freshBox(); }
  else if (d.cby) { custBy = d.cby; $("tiles").innerHTML = tiles(); refocus(`[data-cby="${d.cby}"]`); }
  else if ("talk" in d) { talkBy = d.talk; draw(); refocus(`[data-talk="${d.talk}"]`); } else if (d.talkall) { talkAll = d.talkall; draw(); }
  else if (d.brief) writeBrief(); else if (d.again) location.reload(); else if (d.redo) draw();
  else return tableClick(b, d);
  return true;
}
// After a step in the side panel, the next step of the same ticket opens in the same place
function nextIn(id) { if (get(id)) { view = { r: id }; sheet(); $("sheet").scrollTop = 0; } else if (view) shut(); }
$("cmx").onclick = () => $("cmd").close(); $("skip").onclick = e => { e.preventDefault(); $("view").focus(); };
usePv();
