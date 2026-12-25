// Desk alone, connected to a stand-in for the virtual company. Each test delivers its own emails and tickets,
// and answers for the AI with a script. No real AI is asked.
const B = require("./browser.cjs");
const stand = `<!doctype html><title>Test company</title><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe id=d src="/desk/new.html"></iframe><script>
window.out=[];window.synced=0;window.prompts=[];window.ai=null;window.caught=0;const f=document.getElementById("d");
window.ready=new Promise(r=>{addEventListener("message",e=>{if(e.source===f.contentWindow&&e.data.desk)arrive(e.data)});window.arrive=d=>{if(d.ready)r();else if(d.ask){prompts.push(d.prompt);let a=null;try{a=window.ai&&window.ai(d.prompt)}catch(x){a=null}f.contentWindow.postMessage(a?{world:"answer",id:d.ask,value:a}:{world:"answer",id:d.ask,error:"sampling_failed"},"*")}else if(d.save)window.saved=d.save;else if(d.synced)window.synced=d.synced;else out.push(d);if(d.caught)window.caught=d.caught}});
window.send=m=>f.contentWindow.postMessage(m,"*");</script>`;
const hook = "document.documentElement.classList.remove(\"wait\"); role = \"\";";
// Lets a test read the state of Desk, and answers a marker of the test with the same marker. Nobody but sync() sends one
const echo = 'window.__ev=s=>eval(s);addEventListener("message",e=>{if(e.source===parent&&e.data?.sync)parent.postMessage({desk:1,synced:e.data.sync},"*")});';
const change = (f, t) => { if (!f.endsWith("new.html")) return t; if (!t.includes(hook)) throw new Error("The place for the test hook is gone from desk/new.html"); return t.replace(hook, m => echo + m); };
// A careful reader, unless a test gives its own answer. "say" is a list of [words, changes to the answer]
const reader = say => `p=>{const m=JSON.parse(p.match(/\\nMessage: (.*)\\nOpen requests/)[1]),o=JSON.parse(p.match(/\\nOpen requests of this customer: (.*)$/s)[1]),a={kind:"Problem",sure:true,match:null,team:"Support",level:"Normal",why:"work goes on",title:m.split(/[.!?]/)[0].slice(0,60),quote:m.split(" ").slice(0,3).join(" "),next:"Look into it.",reply:"Hi, thank you for telling me.",handoff:m.slice(0,100)};for(const [w,x] of ${JSON.stringify(say)})if(m.toLowerCase().includes(w.toLowerCase())){Object.assign(a,x);if(x.match==="same")a.match=o[0]?.id||null}return a}`;
// say: list for the reader, or null when the AI is not available
async function desk({ say = [], width, height } = {}) {
  await B.serve(change, { "/": stand }); const c = await B.context(width ? { viewport: { width, height } } : {}), p = await c.newPage(), errs = B.watch(p); p.setDefaultTimeout(6000);
  await p.goto(B.origin() + "/"); await p.evaluate(() => ready); if (say) await p.evaluate(s => { window.ai = eval(s); }, reader(say));
  const world = { run: "test", t: 540, mails: [], cases: [], meets: [] }; let seq = 0, n = 0;
  const init = state => p.evaluate(({ w, state }) => send({ world: "init", name: "Test CSM", ai: true, state, feed: w }), { w: world, state }); await init(null); let marks = 0;
  const f = () => p.frames().find(x => x.url().includes("/desk/")), ev = s => f().evaluate(s => window.__ev(s), s), json = async s => JSON.parse(await ev(`JSON.stringify(${s})`));
  await f().waitForFunction(() => !document.documentElement.classList.contains("wait"));
  const d = {
    p, f, ev, json, errs, world, sent: () => seq, caught: () => p.evaluate(() => window.caught), prompts: () => p.evaluate(() => prompts.filter(x => /You read every customer email/.test(x)).length),
    // One delivery at a virtual minute. It waits until Desk reports it as finished, or 1.5 seconds
    async deliver(t) { world.t = t; seq++; await p.evaluate(({ w, s }) => send({ world: "feed", feed: { ...w, seq: s } }), { w: world, s: seq }); await p.waitForFunction(s => window.caught >= s, seq, { timeout: 1500 }).catch(() => { }); await p.waitForTimeout(60); },
    mail(from, to, body, x = {}) { const m = { id: `m${String(++n).padStart(5, "0")}`, th: `t${n}`, from, to, subject: "Message", body, t: world.t, ...x }; world.mails.push(m); return m; },
    ticket(x) { const k = { id: "k1", no: "00001001", c: "harlow", subject: "Ticket", team: "Support", owner: "", status: "New", origin: "Email", th: "A", t: world.t, upd: world.t, log: [], ...x }; world.cases.push(k); return k; },
    // Waits until everything on the way has arrived, in both directions. The marker goes to Desk and back. Messages between two windows keep
    // their order, so when it is back, Desk has seen every earlier answer, and every message Desk sent before is here. No fixed waiting time
    async sync(what = "messages", ms = 5000) {
      const n = ++marks; await p.evaluate(n => send({ sync: n }), n);
      try { await p.waitForFunction(n => window.synced >= n, n, { timeout: ms, polling: 5 }); } catch (e) {
        if (e.name !== "TimeoutError") throw e; const got = await p.evaluate(() => out.map(x => [x.act, x.op || x.rid || x.x?.op || x.x?.k].filter(Boolean).join(" ")));
        throw new Error(`Desk's messages did not arrive within ${ms} ms. The test waited for: ${what}. Arrived so far: ${got.join(", ") || "nothing"}. Last marker back: ${await p.evaluate(() => window.synced)} of ${n}`);
      }
    },
    // Everything Desk has sent, or only one kind. An empty list means that nothing was sent, not that it is still on the way
    async sentOut(k) { await d.sync(k || "any message"); return p.evaluate(k => out.filter(x => x.act && (!k || x.act === k)), k); },
    // Only what Desk sent because of this action. Earlier messages don't count
    async sentBy(action, k) { const before = (await d.sentOut(k)).length; await action(); return (await d.sentOut(k)).slice(before); },
    reqs: c => json(`S.reqs.filter(r=>${JSON.stringify(c || "")}===""||r.c===${JSON.stringify(c || "")}).map(r=>({id:r.id,c:r.c,title:r.title,team:r.team,person:r.person,level:Rules.level(r),state:r.state,chase:r.chase||"",worse:r.worse||null,wrote:r.wrote,items:r.items.map(i=>({via:i.via,who:i.who,text:i.text,t:i.t}))}))`),
    drafts: c => json(`S.pend.filter(p=>${JSON.stringify(c || "")}===""||p.m.c===${JSON.stringify(c || "")}).map(p=>({id:p.x.id,type:p.x.type,title:p.x.title,team:p.x.team,level:p.x.level,sure:p.x.sure,done:S.ag.done[p.x.id]||"",text:p.m.text}))`),
    async open(tab) { await ev(`{const s=document.querySelector("#sheet");s.open&&s.close();go(${JSON.stringify(tab)})}`); await p.waitForTimeout(100); }, text: () => f().locator("#view").innerText(),
    // Where the CSM could find these words: every page with its folded parts open, and the profiles of the named customers
    async seen(words, ...customers) {
      const at = [], look = async n => { await ev(`document.querySelectorAll("#view details").forEach(x=>x.open=true)`); if ((await d.text()).toLowerCase().includes(words.toLowerCase())) at.push(n); };
      for (const t of ["home", "flow", "all", "live", "agent", "day", "dept", "report"]) { await d.open(t); await look(t); } for (const c of customers) { await ev(`go("live",${JSON.stringify(c)})`); await p.waitForTimeout(100); await look("customer profile"); } return at;
    },
    // Closes the page and opens it again with what Desk has saved, like a refresh of the browser. "state" can be an older save
    async save() { await p.waitForTimeout(700); return p.evaluate(() => window.saved); },
    async reload(state) { state ??= await d.save(); await p.reload(); await p.evaluate(() => ready); if (say) await p.evaluate(s => { window.ai = eval(s); }, reader(say)); await init(state); await f().waitForFunction(() => !document.documentElement.classList.contains("wait")); await p.waitForTimeout(150); },
    reviews: () => json("(S.review||[])"),
    async stored(words) { return ev(`JSON.stringify(S).toLowerCase().includes(${JSON.stringify(words.toLowerCase())})`); },
    close: () => c.close()
  };
  return d;
}
module.exports = { desk, change, stand, close: B.close };
