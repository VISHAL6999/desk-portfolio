// Shared live record. Each issue that anyone changes is saved as one document at issues/<id>; the page lays these over the sample data.
// Without a shared store (signed out, or not available) everything still works, but only in this window.
globalThis.Shared = (() => {
  const canon = x => Array.isArray(x) ? `[${x.map(canon)}]` : x && typeof x === "object" ? `{${Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canon(x[k]))}}` : JSON.stringify(x);
  const plain = x => JSON.parse(JSON.stringify(x));
  let db = null, known = null, status = "off", tell = () => {};
  const queue = {}, set = s => { if (s !== status) { status = s; tell(); } };
  // One write at a time for each document, always with its newest content, and one retry
  function put(path, data) {
    const q = queue[path] ||= { next: null, busy: false }; q.next = { data: data && plain(data) };
    if (q.busy) return; q.busy = true;
    (async () => {
      while (q.next) {
        const { data } = q.cur = q.next; q.next = null; const go = () => data ? db.doc(path).set(data) : db.doc(path).delete();
        try { try { await go(); } catch (e) { if (e?.code === "invalid_argument") throw e; await new Promise(r => setTimeout(r, 800 + Math.random() * 600)); await go(); } if (status === "failed") set("live"); }
        catch (e) { set(e?.code === "invalid_argument" ? "readonly" : "failed"); }
      }
      q.busy = false; q.cur = null;
    })();
  }
  return {
    canon, get status() { return status; }, get ready() { return !!known; },
    // onIssues(map of id to issue, first), onDay(day or null, first)
    async start(onIssues, onDay, onStatus) {
      tell = onStatus; db = await globalThis.claude?.use?.("db").catch(() => null); if (!db) return;
      set("connecting"); const slow = setTimeout(() => { if (!known) set("late"); }, 10000), dead = () => { clearTimeout(slow); set("lost"); };
      let first = true, dayFirst = true;
      db.collection("issues").onSnapshot(s => {
        if (s.metadata.fromCache) return; clearTimeout(slow); known = {};
        const m = {}; for (const d of s.docs) { const r = d.data(); if (r && typeof r.title === "string" && Array.isArray(r.items) && r.items.length) m[d.id] = plain(r); }
        // Our own changes that are still on their way win over what the store says
        for (const path in queue) { const w = queue[path].next || queue[path].cur, id = path.slice(7); if (w && path.startsWith("issues/")) { if (w.data) m[id] = plain(w.data); else delete m[id]; } }
        for (const id in m) known[id] = canon(m[id]); if (["connecting", "late"].includes(status)) set("live");
        onIssues(m, first); first = false;
      }, dead);
      db.collection("desk").onSnapshot(s => { if (s.metadata.fromCache) return; onDay(s.docs.find(d => d.id === "morning")?.data() || null, dayFirst); dayFirst = false; }, () => {});
    },
    // Saves every issue that differs from what the store, or the sample data, already says
    sync(list, base) { if (!db || !known) return; for (const r of list) { const c = canon(r); if (c !== (known[r.id] ?? base[r.id])) { known[r.id] = c; put("issues/" + r.id, r); } } },
    day(x) { if (db && known) put("desk/morning", x); },
    async clear(ids) { if (!db || !known) return; for (const id of ids) if (known[id]) { delete known[id]; put("issues/" + id, null); } put("desk/morning", null); }
  };
})();
