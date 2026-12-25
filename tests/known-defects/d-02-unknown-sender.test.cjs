const finding = require("../support/finding.cjs"), odd = "We cannot open any document since this morning.", good = "We were charged twice for December.";
finding({
  id: "D-02", name: "Unknown customer sender", severity: "Critical", objective: "One email from an unknown address never stops the others, and is not lost.",
  given: "An address that is in no customer list, and one known customer.", input: [odd, good],
  steps: ["Deliver the unknown email and the known complaint together", "Deliver twice more", "Look for both messages"],
  expected: "The unknown message waits for review. The known complaint is on Desk. All deliveries are finished."
}, async ({ desk, check, setup }) => {
  const control = await desk({ say: [["charged", { team: "Billing", level: "High" }]] }); control.mail("harlow", "csm", good); await control.deliver(560); setup("without the unknown email, the known complaint arrives", (await control.drafts("harlow")).length === 1);
  const d = await desk({ say: [["charged", { team: "Billing", level: "High" }]] }); d.mail("stranger@new.example", "csm", odd); d.mail("harlow", "csm", good); for (const t of [560, 620, 700]) await d.deliver(t);
  check("the known complaint is on Desk", "1 draft or ticket", `${(await d.drafts("harlow")).length + (await d.reqs("harlow")).length}`, (await d.drafts("harlow")).length + (await d.reqs("harlow")).length === 1);
  check("all deliveries are finished", `${d.sent()} of ${d.sent()}`, `${await d.caught() ? "up to number " + await d.caught() : "none"} of ${d.sent()}`, await d.caught() === d.sent());
  const at = await d.seen("open any document"); check("the unknown message can be seen for review", "visible on at least one page", at.length ? "visible on " + at : "on no page", at.length);
});
