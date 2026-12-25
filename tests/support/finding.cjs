// A known defect: the test says what SHOULD happen, so it fails until the defect is repaired.
// check() collects every result. setup() proves that the test itself works: if it fails, the result is BLOCKED, not "reproduced".
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), env = require("./env.cjs"), { desk, close } = require("./desk.cjs");
module.exports = function finding(info, run) {
  test(`${info.id} ${info.name}`, async () => {
    const checks = [], open = [], r = { ...info, status: "PASS", checks, ran: new Date().toISOString() };
    const check = (what, expected, actual, ok) => checks.push({ what, expected, actual: typeof actual === "string" ? actual : JSON.stringify(actual), ok: !!ok });
    const setup = (what, ok) => { if (!ok) throw Object.assign(new Error("Test setup failed: " + what), { setup: 1 }); };
    try { await run({ check, setup, desk: async o => { const d = await desk(o); open.push(d); return d; } }); if (checks.some(c => !c.ok)) r.status = "FAIL"; }
    catch (e) { r.status = "BLOCKED"; r.error = String(e.stack || e).slice(0, 600); }
    r.pageErrors = [...new Set(open.flatMap(d => d.errs))].slice(0, 4); for (const d of open) await d.close(); fs.writeFileSync(env.out("known-defects", `${info.id}.json`), JSON.stringify(r, null, 2));
    if (r.error) throw new Error(r.error); const bad = checks.filter(c => !c.ok);
    assert.equal(bad.length, 0, `\n${bad.map(c => `  ${c.what}\n    expected: ${c.expected}\n    actual:   ${c.actual}`).join("\n")}\n`);
  });
  test.after(close);
};
