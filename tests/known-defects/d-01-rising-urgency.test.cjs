const finding = require("../support/finding.cjs"), first = "Search is responding slowly.", second = "Nobody in our organization can sign in. Our entire operation has stopped.";
finding({
  id: "D-01", name: "Increasing urgency in the same thread", severity: "Critical", objective: "A problem that gets worse is treated as worse, or a person is asked.",
  given: "One known customer without open problems. Tried twice: written to Support (a ticket) and to the CSM (a draft).", input: [first, second],
  steps: ["Deliver the first email", "Deliver the second email in the same thread one hour later", "Read the level, the number of tickets and what the AI was asked"],
  expected: "The latest message is read again. The level rises, or Desk asks the CSM to check it. Still only one ticket."
}, async ({ desk, check, setup }) => {
  for (const [kind, to] of [["Ticket", "mina"], ["Draft", "csm"]]) {
    const d = await desk({ say: [["nobody", { level: "Critical", why: "nobody can work", match: "same" }]] }), all = async () => [...await d.reqs("harlow"), ...(await d.drafts("harlow")).filter(x => !x.done)];
    d.mail("harlow", to, first, { th: "A" }); await d.deliver(560); const a = await all(); setup(`${kind}: the first email becomes one Normal item`, a.length === 1 && a[0].level === "Normal"); const n = await d.prompts();
    d.mail("harlow", to, second, { th: "A", t: 620 }); await d.deliver(620); setup(`${kind}: the second email arrived`, await d.caught() === d.sent()); const b = await all();
    check(`${kind}: the second message is read again`, "at least 1 new reading", `${await d.prompts() - n} new readings`, await d.prompts() > n);
    check(`${kind}: the level rises, or the CSM is asked to check it`, "Critical, or a visible question about the level", `level ${b.map(x => x.level)}, question ${b.some(x => x.worse || x.sure === false) ? "yes" : "no"}`, b.some(x => x.level === "Critical" || x.worse || x.sure === false));
    check(`${kind}: no second ticket for the same problem`, "1 item", `${b.length} item${b.length === 1 ? "" : "s"}`, b.length === 1);
  }
});
