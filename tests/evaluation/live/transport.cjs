// The only two ways to ask: the provider, or a stand-in for tests. Each says itself what it is, and the report believes only that.
const { facts, keyOf } = require("./guard.cjs");
// Needs a permit from guard.cjs. The address is fixed, and an answer that points somewhere else is refused
function network(permit) {
  const key = permit && keyOf(permit); if (!key) throw new Error("There is no permit for a live run."); if (new URL(facts.endpoint).origin !== "https://api.anthropic.com") throw new Error("This is not the provider's address.");
  return { kind: "network", async send(body, signal) { const r = await fetch(facts.endpoint, { method: "POST", redirect: "error", signal, headers: { "content-type": "application/json", "anthropic-version": facts.apiVersion, authorization: `Bearer ${key}` }, body: JSON.stringify(body) }); return { status: r.status, header: n => r.headers.get(n), text: await r.text() }; } };
}
// answer(body, n) returns { status, headers, body } or throws, and nothing leaves this program
const mock = answer => { let n = 0; const sent = []; return { kind: "mock", sent, async send(body, signal) { sent.push(structuredClone(body)); const a = await answer(body, ++n, signal); return { status: a.status ?? 200, header: k => a.headers?.[k] ?? null, text: typeof a.body === "string" ? a.body : JSON.stringify(a.body) }; } }; };
module.exports = { network, mock };
