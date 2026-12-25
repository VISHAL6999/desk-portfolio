const finding = require("../support/finding.cjs");
finding({
  id: "N-01", name: "Unknown employee", severity: "Critical", objective: "A new colleague's name on a ticket never stops Desk.",
  given: "A ticket of a known customer names \"newguy\", who is not in the list of colleagues. Tried twice: as owner, and as writer of a note.", input: ["Upload fails.", "Ticket by newguy: I am on it.", "Later, another customer: Our search is broken."],
  steps: ["Deliver the customer's email", "Deliver the ticket with the unknown colleague", "Deliver a new email from another customer, twice"], expected: "The name is kept. The other customer's email is on Desk. All deliveries are finished."
}, async ({ desk, check, setup }) => {
  for (const [name, x] of [["Unknown owner", { owner: "newguy", log: [{ t: 580, who: "mina", text: "I am on it." }] }], ["Unknown note writer", { owner: "mina", log: [{ t: 580, who: "newguy", text: "I am on it." }] }]]) {
    const d = await desk(); d.mail("harlow", "mina", "Upload fails.", { th: "A" }); await d.deliver(560); setup(`${name}: the ticket exists before`, (await d.reqs("harlow")).length === 1 && await d.caught() === 1);
    d.ticket({ status: "In progress", ...x }); await d.deliver(600); d.mail("quillon", "mina", "Our search is broken.", { t: 620 }); await d.deliver(620); await d.deliver(640);
    check(`${name}: all deliveries are finished`, `${d.sent()} of ${d.sent()}`, `up to number ${await d.caught()} of ${d.sent()}`, await d.caught() === d.sent()); check(`${name}: the other customer's email is on Desk`, "1 ticket", `${(await d.reqs("quillon")).length}`, (await d.reqs("quillon")).length === 1);
    const r = (await d.reqs("harlow"))[0], note = r.items.some(i => i.text === "I am on it."); check(`${name}: the note is kept`, "on the ticket", note ? "on the ticket" : "missing", note);
    const kept = await d.stored("newguy"); check(`${name}: the unknown name is kept`, "saved", kept ? "saved" : "not saved", kept);
  }
});
