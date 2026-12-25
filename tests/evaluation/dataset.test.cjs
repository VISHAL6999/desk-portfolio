// L-01 to L-08, L-41 and L-42: the test set, what the AI would get to see, and Desk's question. No AI is asked
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), P = require("./predict.cjs"), V = require("./dataset/validate.cjs"), S = require("./live/source.cjs"), L = require("./live/payloads.cjs"), G = require("./live/guard.cjs"), { leaks, orderTells } = require("./live/leaks.cjs"), { labels, changed, manifest } = require("./labels.cjs"), { config } = require("./live/simulate.cjs"), { root } = require("../support/env.cjs"); test.after(P.close);
const inputs = P.inputs(), v1 = labels("v1").cases, f = V.facts(); let made; const items = () => made ||= L.build(inputs, config.orderSeed), bodies = async () => (await items()).map(i => G.body(config, i.prompt)), src = S.source();
test("L-01 to L-05 There are 100 messages and 100 expected answers, each number once, and they fit together", () => {
  assert.equal(inputs.length, 100); assert.equal(v1.length, 100); assert.equal(new Set(inputs.map(x => x.id)).size, 100); assert.equal(new Set(v1.map(x => x.id)).size, 100); assert.deepEqual(f.missing, []); assert.deepEqual(f.orphans, []); assert.deepEqual(inputs.map(x => x.id).sort(), v1.map(x => x.id).sort()); assert.ok(f.mixOk); assert.deepEqual(f.structure, []);
});
test("L-05b No real address, number or key is in the test set, and the check would find one", () => {
  assert.deepEqual(f.private, []); const plant = body => V.priv([{ id: "x", body }]).length; for (const bad of ["Write to anna@company.com", "Call +49 170 1234567", "Card 4111 1111 1111 1111", "password: hunter22", "IBAN DE89370400440532013000", "see https://a.example/x", "123-45-6789", "sk-abcdefgh1234"]) assert.ok(plant(bad), bad); assert.equal(plant("Mail anna@company.example about 14,200 dollars"), 0);
});
test("L-06 What would be sent holds no expected answer, and the check finds planted ones", async () => {
  const it = await items(), b = await bodies(); assert.deepEqual(leaks(b, v1, it, src.text), []); const l = v1.find(x => x.id === it[0].id), with1 = t => leaks([{ ...b[0], messages: [{ role: "user", content: it[0].prompt + t }] }], v1, [{ ...it[0], prompt: it[0].prompt + t }], src.text).join();
  assert.match(with1(l.rationale), /the rationale/); assert.match(with1(l.category), /the category/); assert.match(with1(l.id), /EV-/); assert.match(with1(v1.find(x => x.id === "EV-042").rationale), /EV-042/); assert.match(leaks([{ ...b[0], metadata: { expected: "High" } }], v1, [it[0]], src.text).join(), /field metadata/); assert.match(leaks([{ ...b[0], messages: [{ role: "user", content: "Another question" }] }], v1, [it[0]], src.text).join(), /not Desk's question/);
});
test("L-07 Neither the numbers, the order nor the open requests tell the category", async () => {
  const it = await items(); assert.equal(it.length, 100); assert.ok(it.every(i => /^q-[0-9a-f]{10}$/.test(i.key))); assert.notDeepEqual(it.map(i => i.id), inputs.map(x => x.id)); assert.equal(orderTells(it, v1).tells, false); assert.equal(orderTells(inputs, v1).tells, true); assert.ok(it.every(i => !i.prompt.includes("EV-"))); const o = it.find(i => i.id === "EV-015"); assert.match(o.prompt, /"id":"request-1"/); assert.deepEqual(L.order(inputs, "a").map(x => x.key), L.order(inputs, "a").map(x => x.key)); assert.notDeepEqual(L.order(inputs, "a").map(x => x.x.id), L.order(inputs, "b").map(x => x.x.id));
  // The sender's files have no way to the expected answers
  for (const file of ["runner.cjs", "transport.cjs", "ledger.cjs", "guard.cjs", "source.cjs"]) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "live", file), "utf8").replace(/^\s*\/\/.*$/gm, ""), /labels\.|labels\(|predict|metrics|score/, file);
});
test("L-08 The question is the one in Desk's source, in Desk's built page, and the frozen one", async () => {
  assert.deepEqual(src.stale, []); assert.deepEqual(S.drift({ ...src, promptsSha256: L.promptsSha(await items()) }), []);
  // What Desk itself sends for the same message, caught on its way out, is the same text
  const x = inputs[0], real = (await P.predict("fixture", [x])).prompts[0]; assert.equal((await items()).find(i => i.id === x.id).prompt, real);
  // One changed word in the source, or a page that was not built again, is noticed
  const read = change => f => { const t = fs.readFileSync(path.join(root, f), "utf8"); return change(f, t); }, word = t => t.replace("If you can't decide between two levels, use the higher one", "If you can't decide between two levels, use the lower one"); assert.match(S.drift(S.source(read((f, t) => word(t)))).join(), /askSha256/); assert.match(S.drift(S.source(read((f, t) => f.endsWith("live.js") ? word(t) : t))).join(), /was not built/);
});
test("L-41 The original messages and expected answers are the frozen ones", () => { assert.deepEqual(changed(), []); assert.equal(manifest().files["labels.json"].length, 64); });
test("L-41b The proposed corrections are a separate file, and every change is in the review", () => {
  assert.deepEqual(f.candidate, []); const v2 = labels("v2-candidate"), rev = JSON.parse(fs.readFileSync(path.join(__dirname, "dataset/candidate/review.json"), "utf8")).cases; assert.match(v2.version, /not approved/); assert.deepEqual(rev.map(r => r.id), v1.filter(l => l.labelNeedsReview).map(l => l.id)); const secret = structuredClone(v2.cases); secret[0].priority = ["Low", "High"]; assert.match(V.checkCandidate(inputs, v1, secret, rev).join(), /EV-001: the change of priority/);
  assert.equal(fs.readFileSync(path.join(root, "docs/AI_DATASET_VALIDATION.md"), "utf8"), V.text(f));
});
test("L-42 Desk and the virtual company know nothing of the evaluation, and hold no address of a provider", () => {
  const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]), all = ["virtual-company", "csm-request-desk"].flatMap(d => files(path.join(root, d))).filter(f => /\.(js|cjs|html|py|json)$/.test(f)); assert.ok(all.length > 20); for (const f of all) assert.doesNotMatch(fs.readFileSync(f, "utf8"), /api\.anthropic\.com|DESK_EVAL|tests\/evaluation|anthropic-version/, f);
});
