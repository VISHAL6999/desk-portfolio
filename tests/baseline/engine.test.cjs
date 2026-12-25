// The virtual company alone: no browser, no Desk, prepared texts only.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), vm = require("vm"), path = require("path"), env = require("../support/env.cjs"), { spawnSync } = require("child_process");
const load = () => { const c = vm.createContext({ console, Math, Date, JSON }); for (const f of ["people", "problems", "exam", "engine", "check"]) vm.runInContext(fs.readFileSync(path.join(env.app, f + ".js"), "utf8"), c); return c; };
const week = (seed, days = 5, busy) => {
  const E = load().Engine, w = E.fresh(seed);
  for (let d = 0; d < days; d++) { if (w.on) w.t = (E.dayNo(w.t) + 1) * 1440 + 480; w.rush = busy ? 25 : 0; let hr = -1, jobs = []; while (w.t % 1440 < 1080) { if (hr !== Math.floor(w.t / 60)) { hr = Math.floor(w.t / 60); jobs = [...E.plan(w, 59)]; } while (jobs[0]?.at <= w.t) { const j = jobs.shift(); if (E.still(w, j)) E.release(w, j, ""); } w.t++; } }
  return w;
};
test("B-02 the company has 50 customers, 9 colleagues and one CSM", () => { const { People: P } = load(); assert.equal(P.customers.length, 50); assert.equal(P.staff.length, 9); assert.equal(new Set(P.customers.map(c => c.email)).size, 50); for (const c of P.customers) assert.ok(c.name && c.company && c.role && c.character && c.renew, c.id); });
test("B-02 every problem type has an answer key", () => { const L = Object.values(load().Problems.list); assert.equal(L.length, 18); for (const p of L) assert.ok(p.team && ["Critical", "High", "Normal", "Low"].includes(p.level) && p.open && p.secret); });
test("B-21 the same start gives the same week, another start gives another week", () => { const x = s => JSON.stringify((w => [w.mails, w.cases, w.probs])(week(s))); const a = x(4242); assert.equal(a, x(4242)); assert.notEqual(a, x(4243)); });
test("B-21 twenty weeks without broken records", () => {
  const P = load().People; let n = 0;
  for (let s = 1; s <= 20; s++) { const w = week(s * 31 + 5, 5, s % 2); n += w.mails.length; assert.equal(new Set(w.mails.map(m => m.id)).size, w.mails.length, "double email id"); assert.equal(new Set(w.cases.map(k => k.no)).size, w.cases.length, "double ticket number"); for (const m of w.mails) { assert.ok(P.all[m.from] && P.all[m.to], "unknown person"); assert.ok(m.t % 1440 >= 480 && m.t % 1440 <= 1080, "email outside 8 to 6"); } }
  assert.ok(n > 1000, `only ${n} emails`);
});
test("B-22 Desk can be rebuilt from its source, byte for byte", t => {
  const py = ["python3", "python"].find(p => spawnSync(p, ["--version"]).status === 0); if (!py) return t.skip("Python 3 is not installed");
  const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "desk-build-")); try {
    for (const x of ["virtual-company", "csm-request-desk"]) fs.cpSync(path.join(env.root, x), path.join(d, x), { recursive: true }); const h = path.join(d, "virtual-company/desk-src");
    for (const s of ["build.py", "look.py"]) { const r = spawnSync(py, [s], { cwd: h, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); } for (const f of fs.readdirSync(path.join(d, "virtual-company/desk"))) assert.ok(fs.readFileSync(path.join(d, "virtual-company/desk", f)).equals(fs.readFileSync(path.join(env.root, "virtual-company/desk", f))), f + " differs");
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
