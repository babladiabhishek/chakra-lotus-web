import {read, dayKey} from '../lib/counts.js';
import {categories} from '../docs/metrics.js';
import {writeFile} from 'node:fs/promises';

const {days} = await read();
const entries = Object.entries(days).sort(([a],[b])=>b.localeCompare(a));
const total = items => Object.fromEntries(categories.map(k=>[k,items.reduce((n,[,row])=>n+row[k],0)]));
const clicks = row => row.pronunciation+row.chants+row.other;
const today = dayKey(new Date());
const current = total(entries.filter(([date])=>date===today));
const all = total(entries);
const fmt = n => Number(n).toLocaleString('en-IN');
console.log('Chakra Lotus · India time',today);
console.table([{period:'Today',clicks:clicks(current),...current},{period:'All time',clicks:clicks(all),...all}]);
if (process.argv[2]) {
  const stamp = new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
  const rows = entries.filter(([d])=>/^\d{4}-\d{2}-\d{2}$/.test(d));
  if (!days[today]) rows.unshift([today,current]);
  await writeFile(process.argv[2], `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Chakra Lotus · Website activity</title>
  <style>
  *{box-sizing:border-box}body{background:radial-gradient(ellipse at 70% 10%,#17294b,transparent 58%),#090b1b;color:#ffefd4;min-height:100vh;margin:0;font:16px/1.55 system-ui}
  main{max-width:1040px;padding:6vh 5vw;margin:auto}header{display:flex;align-items:center;gap:14px;font:24px Georgia}
  img{width:62px;border-radius:100%}h1{font:normal clamp(32px,5vw,52px) Georgia;margin-bottom:0}p,span,th{color:#bebfda}
  section{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin:36px 0}
  article,div{background:#171932bd;border:1px solid #ffffff21;border-radius:18px;padding:20px}
  article:first-child{border-color:#edc38887}strong{display:block;color:#a3e1ff;font:42px Georgia;margin-top:8px}article:first-child strong{color:#ffda9c}
  div{overflow:auto}table{width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  th,td{padding:13px 10px;border-bottom:1px solid #ffffff1f}th{font-weight:500;font-size:14px}th:first-child,td:first-child{text-align:left}
  footer{margin-top:24px;font-size:14px;color:#b7b6ca}h2{margin:0 0 12px;font:26px Georgia}</style>
  <main><header><img alt="" src="Open%20Source/docs/mandala-studio/fractals/vishuddha-icon.webp">Chakra Lotus</header>
  <h1>Website activity</h1><p>GitHub Pages and Vercel combined · Updated ${stamp} IST</p>
  <section>${[['Total clicks',clicks(all)],['Clicks today',clicks(current)],['Page loads',all.loads],['Pronunciation',all.pronunciation],['Chant starts',all.chants]].map(([k,v])=>`<article><span>${k}</span><strong>${fmt(v)}</strong></article>`).join('')}</section>
  <div><h2>Daily counts</h2><table><tr><th>Date · IST</th><th>Clicks</th><th>Page loads</th><th>Pronunciation</th><th>Chant starts</th><th>Other clicks</th></tr>
  ${rows.map(([date,row])=>`<tr><td>${date}</td>${[clicks(row),row.loads,row.pronunciation,row.chants,row.other].map(n=>'<td>'+fmt(n)+'</td>').join('')}</tr>`).join('')}</table></div>
  <footer>Click counts include taps and keyboard activations. Automatic playback is excluded. Page loads can include repeat visits. Counts begin with V18 and may miss blocked or offline requests. Run Website Activity.command to refresh.</footer></main></html>`,{mode:0o600});
}
