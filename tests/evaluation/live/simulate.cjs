// The whole path of a live run with written answers: questions, limits, diary, reading, Desk's check, scoring, report. Nothing leaves this computer.
// Times and tokens are invented. A few failures are planted: two busy answers, one timeout-like break, one refusal, one cut-off answer, one code block.
const fs = require("fs"), path = require("path"), P = require("../predict.cjs"), { mock } = require("./transport.cjs"), { run } = require("./runner.cjs"), R = require("./run.cjs");
const config = { mode: "live", provider: "anthropic", model: "claude-opus-5-6", effort: "medium", maxOutputTokens: 4096, timeoutSeconds: 120, caseLimit: 100, maxRequests: 120, maxAttemptsPerCase: 2, maxBudgetUsd: 20, orderSeed: "desk-benchmark-1", labels: "v1", approval: { by: "nobody, this is a simulation", on: "2026-12-24" } };
const PLANTED = { "EV-020": "busy", "EV-060": "busy", "EV-037": "broken", "EV-082": "refused", "EV-099": "cut", "EV-004": "block" };
const message = (text, x = {}) => ({ status: 200, headers: { "request-id": `req_simulated_${x.n}` }, body: { id: `msg_simulated_${x.n}`, type: "message", role: "assistant", model: config.model, content: text === "" ? [] : [{ type: "text", text }], stop_reason: x.stop || "end_turn", usage: { input_tokens: x.input ?? 1300, output_tokens: x.output ?? 400, output_tokens_details: { thinking_tokens: x.thinking ?? 150 } } } });
const problem = (status, type, x = {}) => ({ status, headers: { "request-id": `req_simulated_${x.n}`, ...x.headers }, body: { type: "error", error: { type, message: "Simulated", ...(x.code ? { details: { error_code: x.code } } : {}) } } });
function script(items, planted = PLANTED) {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, "../fixture-answers.json"), "utf8")).answers, id = new Map(items.map(i => [i.prompt, i.id])), seen = {};
  return (b, n) => { const k = id.get(b.messages[0].content), turn = seen[k] = (seen[k] || 0) + 1, plan = planted[k]; if (plan === "broken") throw new Error("Simulated break"); if (plan === "busy" && turn === 1) return problem(529, "overloaded_error", { n }); if (plan === "refused") return message("", { n, stop: "refusal" });
    const a = all[k], t = a == null ? "" : typeof a === "string" ? a : JSON.stringify({ ...a, match: a.match ? "request-1" : null }), x = { n, input: Math.ceil(b.messages[0].content.length / 3), output: 300 + t.length % 97, thinking: 120 }; return plan === "cut" ? message(t.slice(0, 40), { ...x, stop: "max_tokens", output: b.max_tokens }) : message(plan === "block" ? "```json\n" + t + "\n```" : t, x); };
}
async function simulate({ id = "sample", c = config, planted } = {}) {
  const old = path.join(R.folder(id), "ledger.jsonl"); if (fs.existsSync(old) && JSON.parse(fs.readFileSync(old, "utf8").split("\n")[0]).transport !== "mock") throw new Error("This name belongs to a live run. A simulation never replaces it.");
  fs.rmSync(R.folder(id), { recursive: true, force: true }); const p = await R.prepare(c); if (p.leaks.length || p.drift.length) throw new Error([...p.leaks, ...p.drift].join("\n")); const t = mock(script(p.items, planted)), l = R.begin(id, c, p, t); let now = 0;
  try { await run({ config: c, items: p.items.map(({ key, prompt }) => ({ key, prompt })), ledger: l, transport: t, sleep: async () => { }, clock: () => now += 700 + now % 1300 }); } finally { l.unlock(); } return R.score(id);
}
module.exports = { simulate, script, message, problem, config, PLANTED };
