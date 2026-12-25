// The check at the end of a shift. It compares the virtual company with what the desk has saved: is every problem there, is its progress the same, and did the AI read it right?
globalThis.Check = (() => {
  const P = People, L = Problems.list, state = { New: "live", "In progress": "live", "Waiting for customer": "live", Solved: "review", Closed: "done" }, team = t => t === "You" ? "Customer Success" : t;
  const at = (W, p) => p.ch === "tel" ? "phone" : p.ch === "sf" ? "ticket" : "email";
  // Some problems can fairly go to a second department, and one step more or less serious is a matter of opinion
  const also = { slow: ["Support"], cleanup: ["Support"], report: ["Support"], accrual: ["Support"], allowlist: ["Support"], budget: ["Support"], form: ["Support"], vendor: ["Professional Services"], rule: ["Professional Services"], price: ["Customer Success"], movedate: ["Professional Services"] };
  // "clear": a department that can't help, anything around Critical, or a problem seen as far too harmless. "close": two people could disagree
  function kind(b, type) {
    if (!b.on || b.live === 0 || b.twice || b.again && !b.said) return "clear"; const lv = order.indexOf(b.level) - order.indexOf(b.key), t = b.team && b.team !== b.right, l = b.level && b.level !== b.key;
    return !t && !l ? "" : t && !also[type]?.includes(b.team) || l && (b.level === "Critical" || b.key === "Critical" || lv > 1) ? "clear" : "close";
  }
  const order = ["Critical", "High", "Normal", "Low"];
  // The customer wrote, nobody answered, and they wrote again. A second message within half an hour is the same story
  function wroteAgain(W, c, mine, from, phone) { let prev = phone ?? null, n = 0; for (const m of mine) { if (m.to === c) prev = null; else if (m.from === c) { if (prev != null && m.t - prev > 30 && m.t >= from) n++; prev = m.t; } } return n; }
  function shift(W, S, caughtUp) {
    const s = W.shift, reqs = S?.run === W.run ? S.reqs : [], pend = S?.run === W.run ? S.pend : [], done = S?.ag?.done || {}, warned = S?.warned || {}, rows = [];
    // Everything that arrived in this shift, and what was still open from before
    const all = W.probs.filter((p, i) => p.mode !== "open" && (i >= s.n || p.t0 >= s.from || p.ball !== "done" || p.end >= s.from));
    for (const p of all) {
      const k = W.cases.find(x => x.id === p.k), ths = new Set([p.th, ...W.mails.filter(m => m.p === p.id).map(m => m.th)]), key = L[p.type];
      const q = pend.find(x => x.x.type !== "meeting" && x.m.ths?.some(t => ths.has(t))), rs = reqs.filter(r => (k && r.k === k.id) || r.ths?.some(t => ths.has(t))), r = rs[0], ai = q?.a?.level ? q.a : r?.ai, wait = !r && q && q.x.type === "request" && !done[q.x.id];
      const row = { p: p.id, c: p.c, what: key.subject, via: at(W, p), fresh: p.t0 >= s.from ? 1 : 0, req: r?.id || "", on: r || q ? 1 : 0, where: r ? { live: "being worked on", review: "waiting for your check", done: "done" }[r.state] : wait ? "waiting for your approval" : q ? "in your messages" : "", twice: rs.length > 1 ? 1 : 0, open: p.ball === "done" ? 0 : 1, no: k?.no || "", k: k?.id || "", rules: ai?.by === "rules" ? 1 : 0 };
      // A new ticket that the CSM has just approved has no progress yet, so only real tickets are compared
      if (k && r) { const want = state[k.status], same = r.state === want || (k.status === "Solved" && r.state === "done"); row.live = same && team(r.team) === k.team ? 1 : 0; if (!row.live) row.diff = same ? `Salesforce says ${k.team}, your desk says ${team(r.team)}` : `Salesforce says ${k.status}, your desk says ${row.where}`; }
      else if (k) { row.live = 0; row.diff = `Ticket ${k.no} is ${k.status} in Salesforce, but ${row.on ? row.where : "not on your desk"}`; }
      if (ai?.level) { row.level = ai.level; row.key = key.level; if (p.first === "csm") { row.team = team(ai.team); row.right = key.team; } }
      row.again = wroteAgain(W, p.c, W.mails.filter(m => m.p === p.id), s.from, p.ch === "tel" ? p.t0 : null); if (row.again) row.said = pend.some(x => x.m.ths?.some(t => ths.has(t)) && warned[x.x.id]) || rs.some(x => warned[x.id]) ? 1 : 0;
      rows.push(row);
    }
    const n = f => rows.filter(f).length, fresh = rows.filter(r => r.fresh), meets = W.meets.filter(v => v.since >= s.from), asked = W.meets.filter(v => wroteAgain(W, v.c, W.mails.filter(m => m.th === v.th), s.from)), again = W.again.filter(a => a.p && !a.shown && rows.some(r => r.p === a.p)).map(a => { const r = rows.find(x => x.p === a.p), old = W.probs.find(p => p.id === a.of); a.shown = 1; return { first: old.c, then: r.c, what: r.what, team: a.team ? team(a.team) : "", level: a.level || "", aiTeam: r.team || "", aiLevel: r.level || "", ok: r.level && (!a.team || r.team === team(a.team)) && (!a.level || r.level === a.level) ? 1 : 0 }; });
    return {
      from: s.from, to: W.t, ready: !!S && S.run === W.run && caughtUp ? 1 : 0, all: rows.length, on: n(r => r.on), came: fresh.length, email: fresh.filter(r => r.via === "email").length, ticket: fresh.filter(r => r.via === "ticket").length, phone: fresh.filter(r => r.via === "phone").length,
      solved: n(r => !r.open), open: n(r => r.open), approve: n(r => r.where === "waiting for your approval"), tk: n(r => r.live != null), tkOk: n(r => r.live === 1), lv: n(r => r.level), lvOk: n(r => r.level && r.level === r.key), tm: n(r => r.team), tmOk: n(r => r.team && r.team === r.right), twice: n(r => r.twice), rules: n(r => r.rules), wt: n(r => r.again) + asked.length, wtOk: n(r => r.again && r.said) + asked.filter(v => pend.some(q => q.m.ths.includes(v.th) && warned[q.x.id])).length,
      helped: W.mails.filter(m => m.auto && m.t >= s.from).length, meets: meets.length, meetsOn: meets.filter(v => pend.some(q => q.x.type === "meeting" && q.m.ths.includes(v.th))).length, mails: W.mails.length - s.m, waitingFix: W.again.filter(a => !a.p).length, again,
      bad: rows.filter(r => !r.on || r.live === 0 || r.twice || (r.again && !r.said) || (r.level && r.level !== r.key) || (r.team && r.team !== r.right))
    };
  }
  return { shift, kind };
})();
