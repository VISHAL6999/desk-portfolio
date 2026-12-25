const finding = require("../support/finding.cjs"), text = "We are seriously considering another vendor.";
finding({
  id: "D-04", name: "Silently dismissed customer complaint", severity: "Critical", objective: "When the AI is wrong, a person can still find the message.",
  given: "The scripted AI wrongly answers: nothing to do. Tried twice: written to Support and to the CSM.", input: [text],
  steps: ["Deliver the email", "Look for its words in what Desk saved, and on every page"], expected: "The original message is saved and can be found."
}, async ({ desk, check, setup }) => {
  for (const [name, to] of [["To Support", "mina"], ["To the CSM", "csm"]]) {
    const d = await desk({ say: [["vendor", { kind: "Nothing", title: "Nothing to do" }]] }); d.mail("harlow", to, text); await d.deliver(560); setup(`${name}: the email was read`, await d.prompts() === 1 && await d.caught() === d.sent());
    const kept = await d.stored("another vendor"), at = await d.seen("another vendor", "harlow");
    check(`${name}: Desk keeps the message`, "saved", kept ? "saved" : "not saved anywhere", kept); check(`${name}: the CSM can find it`, "visible on at least one page", at.length ? "visible on " + at : "on no page", at.length);
  }
});
