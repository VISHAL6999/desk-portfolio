// ---- The promise. Every open ticket has one clock: when it started, when the answer is due, and how much of the time is used.
// The times come from the service rules (rules.js). Nothing here changes a rule or a clock
const SOON = .75; // "Due soon" starts when three quarters of the promised time are used
const dueAt = q => { if (q.r) return q.r.state === "live" && q.j.kind !== "waiting" ? q.j.by : 0; const no = (S.pend || []).find(p => p.x.id === q.id)?.m.no; return no && q.lv ? Rules.add(no.since, lims()[q.lv].take, q.lv === "Critical") : 0; };
const startAt = q => { if (!q.r) return (S.pend || []).find(p => p.x.id === q.id)?.m.no?.since; const c = q.j.c, from = c.start || c.got; return !c.took ? from : c.agreed && c.agreed > (c.moved || 0) ? c.took : c.moved || from; };
function promiseOf(q) {
  if (q.pm) return q.pm; const set = (k, say, used = 0, by = 0) => q.pm = { k, say, used, by }, all = q.lv === "Critical", t = clockNow();
  if (q.r?.state === "done") return set("done", q.r.closed.split(", ")[0], 1);
  if (q.r?.state === "review") return late(q.r) ? set("late", "Your answer is late", 1) : set("todo", "Tell the customer", 1);
  if (q.r && q.j.kind === "waiting" && !mineLate(q.r, q.j)) return set("stop", "Clock stopped");
  const by = dueAt(q), from = startAt(q), used = by ? Math.max(0, spanOf(from, Math.min(t, by), all) / Math.max(1, spanOf(from, by, all))) : 0;
  if (q.x && q.at && by && t > by) return set("late", `No answer for ${long(spanOf(from, t, all), all)}`, 1, by);
  if (by && t > by) return set("late", `${long(spanOf(by, t, all), all)} overdue`, 1, by);
  if (q.r && mineLate(q.r, q.j)) return set("late", "Your answer is late", 1, by);
  if (!by) return set("none", q.r ? "No time limit" : "Waiting for you");
  return set(used >= SOON ? "soon" : "ok", `${long(spanOf(t, by, all), all)} left`, used, by);
}
const lateRow = q => promiseOf(q).k === "late", soonRow = q => promiseOf(q).k === "soon", promiseW = { late: "Overdue", soon: "Due soon", ok: "On time", stop: "Clock stopped", none: "No time limit", todo: "Tell the customer", done: "Solved" };
const meter = p => ["late", "soon", "ok"].includes(p.k) ? `<i class="pm" aria-hidden="true"><u style="width:${Math.round(Math.max(.04, p.used) * 100)}%"></u></i>` : "";
const timeOf = (q, bar) => { const p = promiseOf(q); return `<span class="pr1 p-${p.k}"><span>${p.k === "soon" ? '<b class="sr">Due soon: </b>' : ""}${esc(p.say)}</span>${bar ? meter(p) : ""}</span>`; };
