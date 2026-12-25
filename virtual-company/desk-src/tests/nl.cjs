// node nl.cjs <dump> <width> <light|dark> <out> tab1,tab2..  : screenshots of the new look with saved data
const E=require('../../../tests/support/env.cjs');
const {chromium}=E.playwright;const http=require('http'),fs=require('fs');const D=E.app;
const [,,dump,w,mode,out,tabs]=process.argv;const [W,K]=JSON.parse(fs.readFileSync(E.dump(dump)));
const css=E.fonts;
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';const f=D+u.slice(1);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'text/html');r.end(fs.readFileSync(f))}).listen(0);
(async()=>{const b=await chromium.launch(E.launch);const c=await b.newContext({viewport:{width:+w,height:+w<700?800:860},reducedMotion:'reduce',colorScheme:mode});
await c.route(/googleapis/,r=>r.fulfill({contentType:'text/css',body:css}));const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,600)));p.on('console',m=>m.type()==='error'&&console.log('CON',m.text().slice(0,300)));
await p.addInitScript(([W,K])=>{if(parent!==window)return;localStorage['virtual-company-1']??=W;localStorage['virtual-company-desk-1']??=K;window.claude={use:async k=>k==='user'?{id:async()=>'u',profiles:async()=>({u:{name:'Vishal Chaudhari'}})}:null}},[W,K]);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(600);await p.click('nav [data-env=desk]');await p.waitForTimeout(900);const f=p.frames().find(f=>f.url().includes('desk/'));
for(const t of tabs.split(',')){const [k,...ext]=t.split(':');await f.evaluate(k=>{document.querySelector('#sheet').open&&document.querySelector('#sheet').close();document.querySelector('#tab-'+k)?.click()},k);await p.waitForTimeout(150);
for(const e of ext){await f.evaluate(e=>{if(e[0]==='+')scrollTo(0,+e.slice(1));else if(e[0]==='?'){const g=document.querySelector('#gs');g.value=e.slice(1);g.dispatchEvent(new Event('input',{bubbles:true}))}else{const x=document.querySelector(e);x?x.click():console.error('no '+e)}},e);await p.waitForTimeout(250)}
await p.screenshot({path:`${out}-${t.replace(/[^a-z0-9]+/gi,'_').slice(0,40)}.png`});const o=await f.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight]);console.log(t,'over',o[0],'height',o[1])}
await b.close();process.exit(0)})();
