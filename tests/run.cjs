#!/usr/bin/env node
// node tests/run.cjs baseline | browser | known-defects | review | approval | safety | evaluation | sync | original | screens | all
const { spawnSync, spawn } = require("child_process"), fs = require("fs"), path = require("path"), crypto = require("crypto"), env = require("./support/env.cjs");
const mode = process.argv[2] || "", list = (d, re = /\.test\.cjs$/) => fs.readdirSync(path.join(__dirname, d)).filter(f => re.test(f)).map(f => path.join("tests", d, f));
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]).sort();
const print = () => { const h = crypto.createHash("sha256"); for (const d of ["virtual-company", "csm-request-desk"]) for (const f of files(path.join(env.root, d))) h.update(f).update(fs.readFileSync(f)); return h.digest("hex"); };
const jobs = process.env.DESK_TEST_PORT ? 1 : +(process.env.DESK_TEST_JOBS || 3); // one fixed port means one file at a time
const nodeTests = f => spawnSync(process.execPath, ["--test", "--test-reporter=spec", `--test-concurrency=${jobs}`, "--test-timeout=120000", ...f], { cwd: env.root, stdio: "inherit" }).status ?? 1; // no status means it was killed
function known() {
  fs.rmSync(path.join(env.results, "known-defects"), { recursive: true, force: true }); fs.mkdirSync(path.join(env.results, "known-defects"), { recursive: true }); nodeTests(list("known-defects"));
  const all = list("known-defects").length, r = fs.readdirSync(path.join(env.results, "known-defects")).map(f => JSON.parse(fs.readFileSync(path.join(env.results, "known-defects", f)))), n = s => r.filter(x => x.status === s).length;
  console.log("\nKnown defects. FAIL means: the defect is still there.\n"); for (const x of r) console.log(`${x.id}  ${x.status.padEnd(7)}  ${x.checks.filter(c => c.ok).length} of ${x.checks.length} checks right  ${x.name}`);
  console.log(`\n${n("FAIL")} reproduced, ${n("PASS")} no longer there, ${all - n("FAIL") - n("PASS")} blocked, of ${all}. Details: tests/results/known-defects/`); return { blocked: all - n("FAIL") - n("PASS"), open: n("FAIL") };
}
// The older scripts from virtual-company/desk-src/tests. nt and ax were written for the previous look and can't pass on this one
async function original() {
  const T = [["nt4", [], o => [/failures 0\b/.test(o), `${(o.match(/^  ok/gm) || []).length} checks right, ${(o.match(/^FAIL/gm) || []).length} wrong`]], ["ax4", ["76"], o => [/no violations/.test(o) && !/ERR/.test(o), "accessibility rules"]], ["shift", ["901", "0", "0"], o => [shiftOk(o), "one shift, old check"]], ["shift4", ["902", "1", "1"], o => [shiftOk(o), "one busy shift"]], ["nl", ["76", "1440", "light", path.join(env.results, "original/nl"), "home,all,dept,report"], o => [(o.match(/over 0 /g) || []).length === 4 && !/ERR|CON/.test(o), "four screenshots"]], ["par", ["76"], o => [/errors \[\] \[\]/.test(o), "old and new look opened, no error"]], ["nt", [], () => [null, "written for the previous look"]], ["ax", ["76"], () => [null, "written for the previous look"]]];
  const shiftOk = o => { const m = o.match(/SHIFT (\{.*\})/); if (!m) return false; const x = JSON.parse(m[1]); return !!x.ready && x.on === x.all && x.tkOk === x.tk && !x.twice && x.wtOk === x.wt && x.meetsOn === x.meets; };
  env.out("original", "x"); const dir = path.join(env.root, "virtual-company/desk-src/tests"), res = [], work = [...T];
  const one = async () => { for (let t; t = work.shift();) { const t0 = Date.now(), c = spawn(process.execPath, [path.join(dir, t[0] + ".cjs"), ...t[1]], { cwd: path.join(env.results, "original") }); let o = ""; for (const s of [c.stdout, c.stderr]) s.on("data", x => o += x); const k = setTimeout(() => c.kill(), 120000), code = await new Promise(r => c.on("close", r)); clearTimeout(k); fs.writeFileSync(env.out("original", t[0] + ".log"), o); const [ok, say] = t[2](o); res.push([t[0], ok === null ? "OBSOLETE" : ok && code === 0 ? "PASS" : "FAIL", `${Math.round((Date.now() - t0) / 1000)} s`, say]); } };
  await Promise.all([one(), one()]); console.log("\nOriginal test scripts\n"); for (const r of res) console.log(r[0].padEnd(8), r[1].padEnd(9), r[2].padEnd(6), r[3]); console.log("h.cjs is their shared helper, not a test."); return res.some(r => r[1] === "FAIL") ? 1 : 0;
}
(async () => {
  if (!["baseline", "browser", "known-defects", "review", "approval", "safety", "evaluation", "sync", "original", "screens", "all"].includes(mode)) { console.log("node tests/run.cjs baseline | browser | known-defects | review | approval | safety | evaluation | sync | original | screens | all"); process.exit(2); }
  fs.mkdirSync(env.results, { recursive: true }); fs.rmSync(path.join(env.results, "network"), { recursive: true, force: true }); const before = print(); let code = 0;
  if (["baseline", "all"].includes(mode)) code |= nodeTests(list("baseline")); if (mode === "browser") code |= nodeTests(list("baseline", /^browser-.*\.test\.cjs$/));
  if (["review", "all"].includes(mode)) code |= nodeTests(list("review")); if (["approval", "all"].includes(mode)) code |= nodeTests(list("approval"));
  if (["safety", "all"].includes(mode)) code |= nodeTests(list("safety")); if (["evaluation", "all"].includes(mode)) code |= nodeTests(list("evaluation")); if (["sync", "all"].includes(mode)) code |= nodeTests(list("synchronization"));
  // In "all", open defects are expected. A test that did not work never is
  if (["original", "all"].includes(mode)) code |= await original(); if (["screens", "all"].includes(mode)) code |= spawnSync(process.execPath, [path.join(__dirname, "screens.cjs")], { stdio: "inherit" }).status ?? 1; if (["known-defects", "all"].includes(mode)) { const k = known(); if (k.blocked || mode !== "all" && k.open) code = 1; }
  const net = path.join(env.results, "network"), n = { blocked: {}, reached: [] }; if (fs.existsSync(net)) for (const f of fs.readdirSync(net)) { const x = JSON.parse(fs.readFileSync(path.join(net, f))); for (const k in x.blocked) n.blocked[k] = (n.blocked[k] || 0) + x.blocked[k]; n.reached.push(...x.reached); }
  if (fs.existsSync(net)) console.log("\nOutside requests stopped:", Object.entries(n.blocked).map(([k, v]) => `${k} ${v}`).join(", ") || "none", "| outside places reached:", n.reached.join() || "none"); if (n.reached.length) code = 1;
  const same = print() === before; console.log("Original app files:", same ? "unchanged" : "CHANGED"); process.exit(same ? code : 1);
})();
