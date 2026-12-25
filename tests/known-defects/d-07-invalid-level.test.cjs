const finding = require("../support/finding.cjs"), text = "Everything is down for our court filing.";
finding({
  id: "D-07", name: "Invalid AI priority", severity: "High", objective: "An answer that Desk doesn't understand is never turned into a harmless one.",
  given: "The scripted AI answers with the level \"Blocker\", which doesn't exist. Tried twice: to the CSM and to Support.", input: [text],
  steps: ["Deliver the email", "Read the level, and if Desk asks the CSM"], expected: "The wrong level is noticed. The CSM is asked. It is not quietly Normal."
}, async ({ desk, check, setup }) => {
  for (const [name, to] of [["Draft", "csm"], ["Ticket", "mina"]]) {
    const d = await desk({ say: [["court", { level: "Blocker" }]] }); d.mail("harlow", to, text); await d.deliver(560); const x = [...await d.reqs("harlow"), ...await d.drafts("harlow")]; setup(`${name}: one item exists`, x.length === 1);
    const asks = x[0].sure === false || !!x[0].worse || /blocker|level (is )?(not |un)(clear|known)|check the level/i.test(await d.ev("JSON.stringify([S.pend,S.reqs,S.notes])"));
    check(`${name}: not quietly Normal`, "not Normal, or marked as unclear", `${x[0].level}, ${asks ? "marked" : "not marked"}`, x[0].level !== "Normal" || asks); check(`${name}: the CSM is asked`, "a visible request to check", asks ? "yes" : "no", asks);
  }
});
