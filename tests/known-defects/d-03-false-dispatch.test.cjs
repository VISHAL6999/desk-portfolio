const finding = require("../support/finding.cjs"), praise = "Everyone on our team loves the new report.", budget = "We went over budget and nobody got a warning.";
finding({
  id: "D-03", name: "Incorrect automatic ticket dispatch", severity: "Critical", objective: "Without the AI, simple word rules never send a ticket by themselves.",
  given: "The AI is not available. Each email comes from a different known customer, in its own run.", input: [praise, budget],
  steps: ["Deliver the email to the CSM", "Read what left Desk, and what waits for the CSM"], expected: "Praise is not a Critical ticket. Nothing is sent without approval. Unclear messages wait for the CSM."
}, async ({ desk, check, setup }) => {
  for (const [name, c, body] of [["Praise", "harlow", praise], ["Budget", "vantry", budget]]) {
    const d = await desk({ say: null }); d.mail(c, "csm", body); await d.deliver(560); setup(`${name}: the AI was asked and failed, and the email was read`, await d.prompts() === 1 && await d.caught() === d.sent());
    const sent = await d.sentOut("ticket"), r = await d.reqs(c), w = (await d.drafts(c)).filter(x => !x.done);
    check(`${name}: nothing is sent without the CSM's approval`, "0 tickets sent", sent.length ? `${sent.length} sent to ${sent.map(x => x.x.team)}` : "0 tickets sent", !sent.length);
    if (name === "Praise") check("Praise: no Critical ticket", "no Critical ticket", r.map(x => x.level).join() || "no ticket", !r.some(x => x.level === "Critical"));
    check(`${name}: it waits for the CSM`, "1 message for review", `${w.length} for review`, w.length === 1);
  }
});
