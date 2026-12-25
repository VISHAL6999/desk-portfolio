// The complete page has its own way to wait. It stands in its own file, because each file has one server and one start page
const test = require("node:test"), assert = require("node:assert"), { company, close } = require("../support/company.cjs"); test.after(close);
test("T-14 the complete page waits in the same way, and says when Desk doesn't answer", async () => {
  const a = await company({ seed: 5 }); try { await a.toDesk(); await a.sync("nothing special"); await a.p.evaluate(() => { document.querySelector("#desk").src = "about:blank"; }); await a.p.waitForFunction(() => document.querySelector("#desk").contentWindow.location.href === "about:blank"); await assert.rejects(() => a.sync("the approved ticket", 400), /did not arrive in the company within 400 ms\. The test waited for: the approved ticket/); } finally { await a.close(); }
});
