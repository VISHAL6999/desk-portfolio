const finding = require("../support/finding.cjs"), reply = "Good news, the upload works again.", ask = "Upload fails for our law firm.";
finding({
  id: "N-02", name: "Out-of-order communications", severity: "High", objective: "Mail that arrives in the wrong order ends in the same history.",
  given: "One thread. The customer wrote at 9:05 AM, Support answered at 10:00 AM.", input: [ask, reply],
  steps: ["Deliver Support's answer first", "Deliver the customer's email afterwards", "Read the history of the ticket"], expected: "One ticket with both messages, the customer's first."
}, async ({ desk, check, setup }) => {
  const c = await desk(); c.mail("harlow", "mina", ask, { th: "A", t: 545 }); c.mail("mina", "harlow", reply, { th: "A", t: 600 }); await c.deliver(610); const o = (await c.reqs("harlow"))[0]; setup("in the right order, both messages are on the ticket", o?.items.length === 2);
  const d = await desk(); d.mail("mina", "harlow", reply, { th: "A", t: 600 }); await d.deliver(610); d.mail("harlow", "mina", ask, { th: "A", t: 545 }); await d.deliver(620); const r = await d.reqs("harlow"); setup("the customer's email makes one ticket", r.length === 1);
  const i = r[0].items.map(x => x.text), a = i.indexOf(ask), b = i.indexOf(reply);
  check("the customer's email is on the ticket", "yes", a >= 0 ? "yes" : "no", a >= 0); check("Support's earlier answer is on the ticket", "yes", b >= 0 ? "yes" : "no, it is lost", b >= 0); check("the history is in the right order", "customer, then Support", b < 0 ? "can't be right, the answer is missing" : a < b ? "right" : "wrong way round", a >= 0 && b > a);
});
