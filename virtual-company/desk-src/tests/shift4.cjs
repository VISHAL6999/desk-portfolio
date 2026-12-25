// whole shifts through the real page. args: seed busy ai end(hour) correct
globalThis.E=require('../../../tests/support/env.cjs');
const fs=require('fs');let src=fs.readFileSync(require.resolve('../../../tests/support/burst.cjs'),'utf8');
const [seed,busy,ai,stopAt,mode]=[+process.argv[2],+process.argv[3],+process.argv[4],+(process.argv[5]||18),process.argv[6]||''];
let head=src.slice(0,src.indexOf('const next=async'));
head=head.replace("b=String(b).replace(","b=String(b).replace('const clockNow =','window.__dbg=()=>JSON.stringify([unread,deskAt,W.t,ending]);const clockNow =').replace(");head=head.replace(/if\(u==='\/engine\.js'\)\{.*?b=e;?\}?/s,m=>m);
head=head.replace("b=String(b).replace(","b=String(b).replace('const clockNow =','window.__dbg=()=>JSON.stringify([unread,deskAt,W.t,ending]);const clockNow =').replace(");head=head.replace(/if\(u==='\/engine\.js'\)\{[\s\S]*?throw 1\}/,'').replace("b=String(b).replace(","b=String(b).replace('ms: 2000 }','ms: 4 }').replace(");
head=head.replace("r.setHeader('content-type'","if(u==='/desk/new.html')b=String(b).replace('let saveT = 0; const save =','window.__D=()=>JSON.stringify([S.upto,S.run,linkUp,waiting,down,typing(),saveT,window.__e]);addEventListener(\"error\",e=>{window.__e=e.message});addEventListener(\"unhandledrejection\",e=>{window.__e=String(e.reason&&e.reason.stack)});let saveT = 0; const save =');r.setHeader('content-type'");
const aud=src.slice(src.indexOf('const audit='),src.indexOf('const [seed,H]'));
const body=`
const p=await mk(1280,900,{seed:${seed},ai:${ai}});const R=[];
const W=()=>p.evaluate(()=>JSON.parse(localStorage['virtual-company-1']));
for(let s=0;s<${mode==='two'?2:1};s++){
await p.evaluate(()=>document.querySelector('h1 button').click());if(${busy}&&!s)await p.selectOption('#kind','1');
if(!s&&'${mode}'==='shots')await p.screenshot({path:'sh-start.png',fullPage:true});
await p.click('#start');let shot=0,cor=0;const t0=Date.now();
for(;;){await p.waitForTimeout(60);const st=await p.evaluate(()=>({t:document.querySelector('#clock')?.textContent,end:!!document.querySelector('#start'),h:document.querySelector('#view h2')?.textContent}));
if(st.end)break;if(Date.now()-t0>16000){console.log('F',await p.frames().find(f=>f.url().includes('desk/')).evaluate(()=>window.__D?window.__D():'none'));console.log('DBG',await p.evaluate(()=>[JSON.parse(localStorage['virtual-company-1']).t,JSON.parse(localStorage['virtual-company-desk-1']).t,window.__dbg?.()]));console.log('TIMEOUT',await p.textContent('#time'),await p.textContent('#note'),await p.frames().find(f=>f.url().includes('desk/')).textContent('#story'));break}
const hr=await p.evaluate(()=>{const m=/(\\d+):(\\d+) (AM|PM)/.exec(document.querySelector('#clock')?.textContent||'');return m?(+m[1]%12)+(m[3]==='PM'?12:0):0});
if('${mode}'==='shots'&&hr>=11&&!shot){shot=1;await p.evaluate(()=>document.querySelector('h1 button').click());await p.screenshot({path:'sh-run.png',fullPage:true})}
if(('${mode}'==='fix'||'${mode}'==='two')&&hr>=9&&cor<2){const f=p.frames().find(f=>f.url().includes('desk/'));const did=await f.evaluate(async()=>{document.querySelector('#tab-flow').click();const b=document.querySelector('#view [data-ask1]');if(!b)return 0;b.click();await new Promise(r=>setTimeout(r,40));const s=document.querySelector('#rq-to');if(!s)return 0;s.value=s.value==='Billing'?'Product':'Billing';s.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,60));const w=document.querySelector('#rq-why');if(w){w.value='Always this team';w.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('#rq-ok')?.click();await new Promise(r=>setTimeout(r,60));return document.querySelector('#rq-ok')?0:1});cor+=did}
if('${mode}'==='answer'&&hr>=10){const f=p.frames().find(f=>f.url().includes('desk/'));globalThis.ans=(globalThis.ans||0)+await f.evaluate(async()=>{document.querySelector('#tab-flow').click();const o=document.querySelector('#view .fl')?.closest('[data-row]')?.querySelector('[data-ask1]');if(!o)return 0;o.click();await new Promise(r=>setTimeout(r,30));const b=document.querySelector('[data-wsend]');if(!b)return 0;const id=b.dataset.wsend;b.click();await new Promise(r=>setTimeout(r,30));const Z=document.querySelector('#sheet');return Z.open&&Z.querySelector('[data-wsend="'+id+'"]')?-1000:1})}
if('${mode}'==='pause'&&hr>=10&&!shot){shot=1;await p.click('#pause');const a=await p.textContent('#clock');await p.waitForTimeout(700);console.log('paused',a===await p.textContent('#clock'));await p.reload();await p.waitForTimeout(900);console.log('after reload',await p.textContent('#pause'),await p.textContent('#clock'));await p.click('#pause')}
if(${stopAt}<18&&hr>=${stopAt}){await p.click('#end').catch(()=>{})}
}
await p.waitForTimeout(700);const w=await W();const {bad,again,...x}=w.rep||{};const a=await audit(p);
console.log('SHIFT',JSON.stringify({seed:${seed},s,sec:Math.round((Date.now()-t0)/1000),...x,from:x.from/60,to:x.to/60,again,cor}));
console.log("AGAIN",JSON.stringify(w.again),JSON.stringify(await p.evaluate(()=>JSON.parse(JSON.parse(localStorage['virtual-company-desk-1']).json).learn.fixes.filter(f=>!f.ex).map(f=>[f.field,f.from,f.to,f.text.slice(0,70)]))));const hard=(bad||[]).filter(b=>!b.on||b.live===0||b.twice);if(hard.length)console.log('BAD',JSON.stringify(hard));
if(globalThis.ans!=null)console.log('ANSWERED',ans);fs.writeFileSync(E.out('original/dump-${seed}.json'),JSON.stringify(await p.evaluate(()=>[localStorage['virtual-company-1'],localStorage['virtual-company-desk-1']])));if(a.missing.length||a.double.length||a.state.length||a.unread)console.log('AUDIT',JSON.stringify(a));
}
if('${mode}'==='shots')for(const v of [1280,360]){await p.setViewportSize({width:v,height:900});await p.screenshot({path:'sh-end-'+v+'.png',fullPage:true});console.log('over',v,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.evaluate(()=>document.querySelector('h1 button').click());await p.screenshot({path:'sh-home-'+v+'.png',fullPage:true});console.log('over',v,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.evaluate(()=>document.querySelector('[data-env=shift]').click())}
await b.close();process.exit(0)})()`;
const run=E.out('original','_s'+seed+'.cjs');fs.writeFileSync(run,head+aud+body);require(run);
