// Decides if a live run may start, and what it can cost at most. Anything missing or unclear means no.
const fs = require("fs"), path = require("path"), { sha } = require("./source.cjs");
const facts = JSON.parse(fs.readFileSync(path.join(__dirname, "provider.json"), "utf8")), example = JSON.parse(fs.readFileSync(path.join(__dirname, "config.example.json"), "utf8"));
const KEY = "DESK_EVAL_API_KEY", SWITCH = "DESK_EVAL_LIVE", whole = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
// Money is counted in whole millionths of a dollar, always rounded up. A price of 4 dollars for a million tokens is 4 of them for one token
const micro = usd => Math.floor(usd * 1e6 + 1e-6), usd = m => m / 1e6, cost = (price, input, output) => Math.ceil(input * price.input + output * price.output - 1e-9);
// ---- The configuration. No address and no key belong in it, and an unknown field is an error, so a typing mistake can't switch off a limit
function problems(c, today = new Date().toISOString().slice(0, 10)) {
  const bad = [], need = (ok, t) => { if (!ok) bad.push(t); }; if (!c || typeof c !== "object" || Array.isArray(c)) return ["There is no configuration."];
  for (const k of Object.keys(c)) need(Object.hasOwn(example, k), `"${k}" is not a known setting. Addresses and keys never belong in this file.`);
  need(c.mode === "live", `mode must be "live". It is "${c.mode ?? "missing"}".`); need(c.provider === facts.provider, `provider must be "${facts.provider}".`);
  need(typeof c.model === "string" && Object.hasOwn(facts.models, c.model), `model must be one with a checked price: ${Object.keys(facts.models).join(", ")}.`); need(facts.efforts.includes(c.effort), `effort must be one of ${facts.efforts.join(", ")}.`);
  need(whole(c.maxOutputTokens, 256, 32000), "maxOutputTokens must be a whole number from 256 to 32000."); need(whole(c.timeoutSeconds, 5, 600), "timeoutSeconds must be a whole number from 5 to 600."); need(whole(c.caseLimit, 1, 100), "caseLimit must be a whole number from 1 to 100.");
  need(whole(c.maxRequests, 1, 1000), "maxRequests must be a whole number from 1 to 1000."); need(whole(c.maxAttemptsPerCase, 1, 3), "maxAttemptsPerCase must be 1, 2 or 3."); need(typeof c.maxBudgetUsd === "number" && Number.isFinite(c.maxBudgetUsd) && c.maxBudgetUsd > 0, "maxBudgetUsd must be a number above 0. Nobody chooses it for you.");
  need(typeof c.orderSeed === "string" && c.orderSeed, "orderSeed is missing."); need(["v1", "v2-candidate"].includes(c.labels), 'labels must be "v1" or "v2-candidate".');
  need(typeof c.approval?.by === "string" && c.approval.by.trim() && !/^SET_/.test(c.approval.by), "approval.by must name the person who approves the cost."); need(/^\d{4}-\d{2}-\d{2}$/.test(c.approval?.on || "") && c.approval.on <= today, "approval.on must be the date of the approval.");
  const age = (Date.parse(today) - Date.parse(facts.pricing.checkedOn)) / 864e5; need(age >= 0 && age <= facts.pricing.maxAgeDays, `The prices were checked on ${facts.pricing.checkedOn}. That is too long ago, so no honest limit is possible. Check ${facts.pricing.source} again.`);
  return bad;
}
// ---- What a run would be. The highest possible input is one token for each byte, plus room for the frame of the message. The estimate is about 3 characters for one token
const FRAME = 200, body = (c, prompt) => ({ model: c.model, max_tokens: c.maxOutputTokens, messages: [{ role: "user", content: prompt }], output_config: { effort: c.effort } });
const most = (c, prompt) => cost(facts.models[c.model], Buffer.byteLength(prompt) + FRAME, c.maxOutputTokens), GUESS_OUT = 1000;
function plan(c, items, version) {
  const sel = items.slice(0, c.caseLimit), price = facts.models[c.model], inTok = sel.map(i => Math.ceil(i.prompt.length / 3)), outTok = Math.min(GUESS_OUT, c.maxOutputTokens), worst = sel.map(i => most(c, i.prompt)), sum = a => a.reduce((x, y) => x + y, 0), attempts = Math.min(sel.length * c.maxAttemptsPerCase, c.maxRequests);
  const dear = [...worst].sort((a, b) => b - a), full = sum(Array.from({ length: attempts }, (_, i) => dear[Math.floor(i / c.maxAttemptsPerCase)])), limit = micro(c.maxBudgetUsd);
  const p = { cases: sel.length, provider: c.provider, model: c.model, effort: c.effort, promptVersion: version, estimatedInputTokens: sum(inTok), maxOutputTokensPerRequest: c.maxOutputTokens, assumedOutputTokensPerRequest: outTok, maxRequests: c.maxRequests, maxAttemptsPerCase: c.maxAttemptsPerCase, possibleRetries: Math.max(0, attempts - sel.length), mostRequestsPossible: attempts, pricePerMillion: price, pricing: facts.pricing, estimatedUsd: usd(sum(inTok.map(t => cost(price, t, outTok)))), oneRequestAtMostUsd: usd(dear[0]), highestPossibleUsd: usd(full), limitUsd: c.maxBudgetUsd, mayStopEarly: full > limit || attempts < sel.length, tooSmall: dear[0] > limit };
  return { ...p, code: code(c, p, sel) };
}
// The code stands for exactly this plan. Another model, price, limit, question or number of messages gives another code
const code = (c, p, sel, more = "") => sha(JSON.stringify([c, p.promptVersion, facts.endpoint, facts.apiVersion, p.pricePerMillion, sel.map(i => [i.key, sha(i.prompt)]), more])).slice(0, 12);
// ---- The door. It gives out a permit, and the connection to the provider accepts nothing else
const permits = new WeakMap();
function open({ config, plan, confirm, drift = [], leaks = ["The check for leaked answers was not done."], env = process.env, today }) {
  const no = problems(config, today); if (env[SWITCH] !== "approved") no.push(`${SWITCH} must be "approved".`); if (!plan || !confirm || confirm !== plan.code) no.push("The confirmation code doesn't belong to this plan. Run the plan again, read it, and give its code.");
  if (plan?.tooSmall) no.push("The spending limit is smaller than one request can cost at most."); no.push(...drift, ...leaks); const k = env[KEY]; if (typeof k !== "string" || k.length < 20 || /\s/.test(k) || /SET_|placeholder|your[-_]/i.test(k)) no.push(`${KEY} holds no usable key.`);
  if (no.length) return { ok: false, no }; const permit = Object.freeze({ code: plan.code }); permits.set(permit, k); return { ok: true, no, permit };
}
module.exports = { facts, example, problems, plan, code, open, body, most, cost, micro, usd, KEY, SWITCH, keyOf: p => permits.get(p) };
