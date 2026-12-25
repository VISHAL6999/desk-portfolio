const finding = require("../support/finding.cjs");
finding({
  id: "D-05", name: "Inaccurate escalation claims", severity: "High", objective: "Every promise on the Rules page is something Desk really does.",
  given: "A Critical ticket at Support that nobody answers.", input: ["Nobody can sign in, all 60 of us are blocked."],
  steps: ["Deliver the email at 9:05 AM", "Let six hours pass", "Read the Rules page", "Compare each promise with what left Desk"], expected: "If the page says that a manager is told, a message to a manager exists. Otherwise the page doesn't say it."
}, async ({ desk, check, setup }) => {
  const d = await desk({ say: [["nobody", { level: "Critical" }]] }); d.mail("harlow", "mina", "Nobody can sign in, all 60 of us are blocked."); for (const t of [545, 560, 576, 606, 660, 780, 905]) await d.deliver(t);
  const r = await d.reqs("harlow"); setup("one Critical ticket without an answer", r.length === 1 && r[0].level === "Critical" && r[0].person === "Nobody yet"); await d.open("rules"); const t = await d.text(); setup("the Rules page opens", /Who is told, and when/.test(t));
  const heads = await d.json(`People.staff.filter(s=>/head|manager|director|runs/i.test(s.role||"")).map(s=>s.id)`), out = await d.sentOut(), told = JSON.stringify(out) + JSON.stringify(r);
  const claim = (what, says, done) => check(what, "the promise is kept, or it isn't on the page", `${says ? "on the page" : "not on the page"}, ${done ? "done" : "no such message in 6 hours"}`, !says || done);
  claim("After 30 minutes, the department's manager is told", /After 30 minutes of silence, the department's manager/.test(t), out.some(x => heads.includes(x.to)));
  claim("After 1 hour, the head of Customer Success is told", /After 1 hour, Carla Jensen/.test(t), /Carla Jensen/.test(told));
  check("the CSM is told on the screen", "an alert for this ticket", `${await d.json("alerts().length")} alert`, await d.json("alerts().length") === 1);
});
