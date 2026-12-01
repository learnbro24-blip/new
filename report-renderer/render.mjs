// Shabr Orange daily report renderer. Usage: node render.mjs data.json outdir
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require=createRequire(import.meta.url); const {chromium}=require('playwright');
const [,,dataPath,outDir='.']=process.argv; const d=JSON.parse(fs.readFileSync(dataPath,'utf8'));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>v===null||v===undefined||v===''?'н/д':(typeof v==='number'?v.toLocaleString('uk-UA'):esc(v));
const delta=(a,b)=>{if(a==null||b==null||b===0)return '';const p=Math.round((a-b)/b*100);const cls=p>0?'up':p<0?'down':'flat';return `<span class="d ${cls}">${p>0?'+':''}${p}%</span>`};
const kpi=(label,v,prev)=>`<div class="kpi"><div class="kv">${fmt(v)}</div><div class="kl">${esc(label)} ${delta(v,prev)}</div></div>`;
const bars=(series)=>{const max=Math.max(1,...series.map(s=>s.v||0));return `<div class="bars">${series.map(s=>`<div class="bar"><div class="bfill${s.today?' today':''}" style="height:${Math.round((s.v||0)/max*100)}%"></div><div class="blab">${esc(s.l)}</div><div class="bval">${fmt(s.v)}</div></div>`).join('')}</div>`};
const post=p=>`<div class="post"><div class="ph"><span>${esc(p.channel)}</span><span>${esc(p.time||'')}</span></div><div class="hook">${esc(p.hook)}</div>
<div class="pm"><div><b>${fmt(p.impressions)}</b>покази</div><div><b>${fmt(p.reach)}</b>охоплення</div><div><b>${fmt(p.reactions)}</b>реакції</div><div><b>${fmt(p.comments)}</b>коментарі</div><div><b>${p.er==null?'н/д':esc(p.er)+'%'}</b>ER</div></div>${p.note?`<div class="note">${esc(p.note)}</div>`:''}</div>`;
const css=`@page{size:540px 960px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{background:#131312;color:#ECE9E3;font-family:'Inter Tight',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:540px;height:960px;padding:44px 40px;position:relative;overflow:hidden;page-break-after:always;background:#131312}
.top{display:flex;justify-content:space-between;font:500 11px 'IBM Plex Mono';letter-spacing:1.6px;color:#A29F98;text-transform:uppercase;padding-bottom:14px;border-bottom:1px solid #2B2A28}
h1{font:500 54px/1.02 'Bodoni Moda',serif;margin-top:34px}h1 em{font-style:normal;color:#E8632A}
.sub{color:#A29F98;font-size:15px;margin-top:12px;line-height:1.45}
.kpis{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#2B2A28;margin-top:30px;border:1px solid #2B2A28}
.kpi{background:#131312;padding:18px 16px}.kv{font:500 40px 'Bodoni Moda',serif}.kl{font:500 10px 'IBM Plex Mono';letter-spacing:1.4px;color:#A29F98;text-transform:uppercase;margin-top:6px}
.d{margin-left:6px}.up{color:#7FB77E}.down{color:#E8632A}.flat{color:#A29F98}
.sec{font:500 11px 'IBM Plex Mono';letter-spacing:1.6px;color:#E8632A;text-transform:uppercase;margin-top:30px;margin-bottom:12px}
.bars{display:flex;gap:10px;height:150px;align-items:flex-end}.bar{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;position:relative}
.bfill{width:100%;background:#2B2A28;border-top:2px solid #A29F98;min-height:2px}.bfill.today{background:#E8632A;border-top-color:#E8632A}
.blab{font:500 10px 'IBM Plex Mono';color:#A29F98;margin-top:6px}.bval{font:500 11px 'IBM Plex Mono';color:#ECE9E3;position:absolute;top:-2px}
.insight{border-left:2px solid #E8632A;padding:4px 0 4px 14px;font-size:15px;line-height:1.5;margin-top:8px}
.post{border:1px solid #2B2A28;padding:16px;margin-bottom:12px}.ph{display:flex;justify-content:space-between;font:500 10px 'IBM Plex Mono';letter-spacing:1.4px;color:#A29F98;text-transform:uppercase}
.hook{font:500 21px/1.2 'Bodoni Moda',serif;margin-top:10px}.pm{display:flex;justify-content:space-between;margin-top:14px}.pm div{font:500 9px 'IBM Plex Mono';color:#A29F98;text-transform:uppercase;letter-spacing:1px;display:flex;flex-direction:column}
.pm b{font:500 20px 'Inter Tight';color:#ECE9E3;letter-spacing:0;margin-bottom:2px}.note{font-size:12px;color:#A29F98;margin-top:10px}
.q{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #2B2A28;font-size:14px}.q span:last-child{font:500 12px 'IBM Plex Mono'}.ok{color:#7FB77E}.miss{color:#E8632A}
.foot{position:absolute;left:40px;right:40px;bottom:36px;display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #2B2A28;padding-top:14px}
.sig{font:500 22px 'Bodoni Moda',serif}.src{font:500 9px 'IBM Plex Mono';letter-spacing:1.2px;color:#A29F98;text-transform:uppercase;text-align:right;max-width:280px}`;
const foot=(n)=>`<div class="foot"><div class="sig">Alex Shabratko.</div><div class="src">${esc(d.source||'Джерело: Buffer')} · ${n}/2</div></div>`;
const html=`<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500&family=IBM+Plex+Mono:wght@500&family=Inter+Tight:wght@400;600&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<div class="page"><div class="top"><span>Звіт дня · особистий бренд</span><span>${esc(d.date)}</span></div>
<h1>${d.headline}</h1><div class="sub">${esc(d.subhead)}</div>
<div class="kpis">${d.kpis.map(k=>kpi(k.label,k.value,k.prev)).join('')}</div>
<div class="sec">LinkedIn покази · 7 днів</div>${bars(d.trend)}
<div class="sec">Висновок</div><div class="insight">${esc(d.insight)}</div>${foot(1)}</div>
<div class="page"><div class="top"><span>Пости сьогодні</span><span>${esc(d.date)}</span></div><div style="margin-top:24px">${d.posts.map(post).join('')}</div>
<div class="sec">Черга Buffer</div>${d.queue.map(q=>`<div class="q"><span>${esc(q.day)}</span><span class="${q.ok?'ok':'miss'}">${esc(q.status)}</span></div>`).join('')}
<div class="sec">Що далі</div><div class="insight">${esc(d.next)}</div>${foot(2)}</div></body></html>`;
fs.mkdirSync(outDir,{recursive:true}); fs.writeFileSync(path.join(outDir,'report.html'),html);
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await pg.setContent(html,{waitUntil:'networkidle'}); await pg.evaluate(()=>document.fonts.ready);
await pg.pdf({path:path.join(outDir,'report.pdf'),width:'540px',height:'960px',printBackground:true});
await pg.screenshot({path:path.join(outDir,'story.png'),clip:{x:0,y:0,width:540,height:960}});
await b.close(); console.log('ok');
