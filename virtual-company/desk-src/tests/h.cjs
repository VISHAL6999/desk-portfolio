// shared: open the desk (new look) with saved data. h(dump,{w,h,mode,env,store,extra})
const E=require('../../../tests/support/env.cjs');
const {chromium}=E.playwright;const http=require('http'),fs=require('fs');const D=E.app;
const css=E.fonts;
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';const f=D+u.slice(1);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'text/html');let t=fs.readFileSync(f);if(f.endsWith('new.html'))t=String(t).replace('document.documentElement.classList.remove("wait"); role = "";',m=>'window.__ev=s=>eval(s);'+m);r.end(t)}).listen(0);
let b;module.exports=async(dump,o={})=>{const [W,K]=JSON.parse(fs.readFileSync(E.dump(dump)));b??=await chromium.launch(E.launch);
const c=await b.newContext({viewport:{width:o.w||1440,height:o.h||(o.w<700?800:900)},reducedMotion:'reduce',colorScheme:o.mode||'light'});await c.route(/googleapis/,r=>r.fulfill({contentType:'text/css',body:css}));
const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push('CON '+m.text().slice(0,300)));
await p.addInitScript(([W,K,ai])=>{if(parent!==window)return;localStorage['virtual-company-1']??=W;localStorage['virtual-company-desk-1']??=K;window.claude={use:async k=>k==='user'?{id:async()=>'u',profiles:async()=>({u:{name:'Vishal Chaudhari'}})}:null}},[W,K]);if(o.init)await p.addInitScript(o.init,o.arg);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(500);await p.click('nav [data-env=desk]');await p.waitForTimeout(800);const f=()=>p.frames().find(f=>f.url().includes('desk/'));
return {p,c,f:f(),frame:f,errs,close:()=>c.close(),tab:async t=>{await f().evaluate(t=>{const s=document.querySelector('#sheet');s.open&&s.close();document.querySelector('#tab-'+t).click()},t);await p.waitForTimeout(120)}}};
module.exports.end=async()=>{await b?.close();srv.close();process.exit(0)};
