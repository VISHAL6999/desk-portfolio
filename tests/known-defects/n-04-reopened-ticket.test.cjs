const finding = require("../support/finding.cjs"), fix = "The account was linked again.";
finding({
  id: "N-04", name: "Reopened ticket synchronization", severity: "High", objective: "Desk always shows the state that Salesforce has now.",
  given: "One ticket at Support.", input: ["New", "In progress", "Solved", "then one of: New, New in another department, Reopened, In progress"],
  steps: ["Move the ticket to Solved", "Open it again in one of four ways", "Compare Desk with Salesforce"], expected: "The ticket is open again on Desk, the CSM sees it, and the earlier solution stays in the history."
}, async ({ desk, check, setup }) => {
  for (const [name, x] of [["back to New", { status: "New" }], ["back to New in Billing", { status: "New", team: "Billing", owner: "" }], ["Reopened", { status: "Reopened" }], ["back to In progress", { status: "In progress" }]]) {
    const d = await desk(); d.mail("harlow", "mina", "Upload fails for our law firm.", { th: "A" }); const k = d.ticket({ th: "A" }), one = async () => (await d.reqs("harlow"))[0]; await d.deliver(560);
    Object.assign(k, { status: "In progress", owner: "mina", upd: 600 }); k.log.push({ t: 600, who: "mina", text: "I am checking it." }); await d.deliver(600); Object.assign(k, { status: "Solved", upd: 640 }); k.log.push({ t: 640, who: "mina", text: fix }); await d.deliver(640); setup(`${name}: Solved waits for the CSM's check`, (await one())?.state === "review");
    Object.assign(k, { upd: 700, ...x }); await d.deliver(700); setup(`${name}: the change arrived`, await d.caught() === d.sent()); const r = await one();
    check(`${name}: open again on Desk`, "open", { live: "open", review: "still waiting for the CSM's check", done: "done" }[r.state], r.state === "live"); check(`${name}: the CSM sees it under All open`, "in the list", await d.json("openRows().length") ? "in the list" : "not in the list", await d.json("openRows().length") === 1);
    check(`${name}: the earlier solution stays`, "in the history", r.items.some(i => i.text === fix) ? "in the history" : "missing", r.items.some(i => i.text === fix));
  }
});
