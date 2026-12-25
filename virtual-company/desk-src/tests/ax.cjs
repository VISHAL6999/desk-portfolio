// node ax.cjs dump widths modes : axe WCAG 2.2 AA on every page and in the side panel
const E=require('../../../tests/support/env.cjs');
const h=require('./h.cjs'),fs=require('fs');const axe=fs.readFileSync(E.axe,'utf8');
(async()=>{const [,,dump='76',ws='1440,360',ms='light,dark']=process.argv;const tot={};
await Promise.all(ws.split(',').flatMap(w=>ms.split(',').map(async m=>{const d=await h(dump,{w:+w,mode:m});await d.f.evaluate(axe);
const go=async n=>{const r=await d.f.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']});return r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,3).map(n=>n.target.join(' ')+' | '+n.failureSummary.split('\n')[1]?.trim().slice(0,150))])});for(const v of r){const k=v[0];(tot[k]??={imp:v[1],n:0,where:new Set(),ex:v[3]}).n+=v[2];tot[k].where.add(`${n}/${w}/${m}`)}};
for(const t of ['home','alerts','live','all','flow','agent','review','day','dept','report','done','rules']){await d.tab(t);await go(t)}
const ck=async(q,i=0)=>{await d.f.locator(q).nth(i).click();await d.p.waitForTimeout(200)},esc=()=>d.p.keyboard.press('Escape');
await d.tab('all');await ck('[data-fb]');await go('filter');await ck('#fbox label');await esc();await d.f.selectOption('#grp','team');await go('grouped');await ck('[data-clear],.chips .link');
await ck('#view .ti[data-req]');await go('panel');await esc();await ck('.tbs [data-tb=ai]');await ck('#view .ti');await go('draft');await esc();
await ck('#gsb');await go('cmd');await d.f.fill('#gs','inv');await go('cmd2');await ck('#cml [role=option] >> nth=-1');await go('results');await ck('#me1');await go('viewbox');await esc();await ck('#bell');await go('bell');await esc();
await d.tab('live');await ck('#tiles .ti');await go('profile');await d.tab('dept');await ck('#view [data-at]');await go('deptpage');if(w>900){await ck('#fold');await go('folded')}else{await ck('#burger');await d.p.waitForTimeout(200);await go('menu')}

if(d.errs.length)console.log('ERR',w,m,d.errs.slice(0,3));await d.close()})));
for(const [k,v] of Object.entries(tot))console.log(k,v.imp,v.n,[...v.where].slice(0,6).join(' '),'\n   ',v.ex.join('\n    '));if(!Object.keys(tot).length)console.log('no violations');h.end()})().catch(e=>{console.log(String(e).slice(0,500));process.exit(1)});
