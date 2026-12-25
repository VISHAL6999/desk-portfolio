// Sends one question after the other, within the limits. It knows no expected answer, opens no page, and does nothing with an answer except write it down.
const { body, most, cost, micro, facts } = require("./guard.cjs");
const TRY_AGAIN = new Set([408, 409, 429]), LONGEST_WAIT = 60;
// Reads a text the way claude.ai documents it for a page: the whole text, one code block, or the first to the last bracket
function parse(text) {
  const t = String(text ?? "").trim(); if (!t) return { state: "empty" }; const f = [...t.matchAll(/```[a-z]*\s*\n([\s\S]*?)```/gi)], a = t.search(/[{[]/), b = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]")), tries = [t, ...(f.length === 1 ? [f[0][1]] : []), ...(a >= 0 && b > a ? [t.slice(a, b + 1)] : [])];
  for (const s of tries) try { return { state: "answer", value: JSON.parse(s) }; } catch { } return { state: "no-json" };
}
// What came back, in one word, and what to do next. Error texts of the provider are not kept, only their type
function understand(r, c) {
  let j = null; try { j = JSON.parse(r.text); } catch { } const id = r.header("request-id") || j?.request_id || null, base = { status: r.status, requestId: id };
  if (r.status !== 200) {
    const type = String(j?.error?.type || "unknown").slice(0, 60), detail = j?.error?.details?.error_code ? String(j.error.details.error_code).slice(0, 60) : null, hint = r.header("x-should-retry"), after = r.header("retry-after"), again = hint === "true" || hint !== "false" && (TRY_AGAIN.has(r.status) || r.status >= 500);
    return { ...base, outcome: "error", error: type, detail, again: again && detail !== "enforced_spend_limit_reached", wait: after && Number.isFinite(+after) ? +after : null, stop: !again || detail === "enforced_spend_limit_reached" };
  }
  if (!j || j.type !== "message" || !Array.isArray(j.content)) return { ...base, outcome: "error", error: "not a message", again: false, stop: true };
  const u = j.usage, good = u && [u.input_tokens, u.output_tokens].every(n => Number.isInteger(n) && n >= 0), extra = good ? (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0) : 0, input = good ? u.input_tokens + extra : null, output = good ? u.output_tokens : null;
  const text = j.content.filter(b => b?.type === "text").map(b => String(b.text ?? "")).join(""), same = typeof j.model === "string" && (j.model === c.model || j.model.startsWith(c.model + "-"));
  // Nothing here uses the cache. If the provider reports it anyway, it is counted at twice the normal price, the dearest there is
  return { ...base, outcome: "answer", model: j.model ?? null, stopReason: j.stop_reason ?? null, input, output, thinking: u?.output_tokens_details?.thinking_tokens ?? null, micro: good ? cost(facts.models[c.model], input + extra, output) : null, text, stop: !same, why: same ? undefined : "another model answered" };
}
async function run({ config: c, items, ledger, transport, only = ["new"], clock = () => performance.now(), sleep = ms => new Promise(r => setTimeout(r, ms)), say = () => { }, stamp = () => new Date().toISOString() }) {
  const limit = micro(c.maxBudgetUsd), finish = why => { ledger.add({ t: "stop", why, at: stamp() }); return why; }; let row = 0; if (ledger.head?.transport !== transport.kind) throw new Error("This run was started with another connection.");
  for (const it of items) {
    if (!only.includes(ledger.state(it.key))) continue; const b = body(c, it.prompt), worst = most(c, it.prompt);
    for (; ;) {
      const tried = ledger.asks(it.key).length, used = ledger.used; if (tried >= c.maxAttemptsPerCase) break; if (used.requests >= c.maxRequests) return finish("the highest number of requests is reached"); if (used.total + worst > limit) return finish("the next request could go over the spending limit");
      const ask = ledger.add({ t: "ask", n: used.requests + 1, key: it.key, try: tried + 1, most: worst, at: stamp() }), stopper = new AbortController(), t0 = clock(); let r, timer;
      try {
        // The time limit also counts for reading the answer, and for a connection that ignores the signal
        const late = new Promise((_, no) => { timer = setTimeout(() => { no(Object.assign(new Error("late"), { late: true })); stopper.abort(); }, c.timeoutSeconds * 1000); });
        r = understand(await Promise.race([transport.send(b, stopper.signal), late]), c);
      } catch (e) { r = { outcome: "error", error: e?.late ? "timeout" : "no connection", again: true }; } finally { clearTimeout(timer); }
      const ms = Math.round(clock() - t0), { again, wait, stop, why, ...keep } = r; ledger.add({ t: "end", n: ask.n, key: it.key, ms, ...keep, at: stamp() }); say(`${ledger.asks().length}. ${it.key} ${r.outcome === "answer" ? "answered" : r.error} ${ms} ms`);
      if (r.micro != null && r.micro > ask.most) return finish("a request cost more than the highest possible amount, so the limit can't be trusted"); if (stop) return finish(why || `the provider refused: ${r.error}${r.detail ? `, ${r.detail}` : ""}`);
      row = r.outcome === "answer" ? 0 : row + 1; if (row >= 5) return finish("five failures in a row"); if (r.outcome === "answer" || !again) break; if (tried + 1 >= c.maxAttemptsPerCase) break;
      if (wait > LONGEST_WAIT) return finish("the provider asks to wait longer than a minute"); await sleep((wait ?? Math.min(8, .5 * 2 ** tried)) * 1000);
    }
  }
  return finish("all messages are done");
}
module.exports = { run, parse, understand };
