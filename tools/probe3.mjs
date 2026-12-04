const ua = { 'user-agent': 'Mozilla/5.0 (Macintosh) Chrome/130', accept: 'application/json, text/javascript, */*' };
async function get(url) { const r = await fetch(url, { headers: ua }); return [r.status, await r.text()]; }
const [s, js] = await get('https://go.ymcasv.org/schedules/groupex/ymca-gx-schedule-widget.js?v=20260824-uat-mobile-print-cancel-alllocations-cancelfix');
console.log('##### ymca widget', s, js.length);
for (const m of new Set(js.match(/["'`][^"'`\s]*(https?:|\/api|\.json|ajax|fetch|location|schedule)[^"'`\s]*["'`]/gi) || [])) console.log('  ', m.slice(0, 200));
for (const kw of ['fetch(', '$.ajax', '$.get', 'XMLHttpRequest', 'url:', 'baseUrl', 'API']) {
  let i = -1; let n = 0; while ((i = js.indexOf(kw, i + 1)) >= 0 && n++ < 4) console.log(`  [${kw}] …${js.slice(Math.max(0, i - 200), i + 300).replace(/\s+/g, ' ')}…`);
}
const now = new Date(); const d = now.toISOString().slice(0, 10); const d2 = new Date(now.getTime() + 7 * 864e5).toISOString().slice(0, 10);
for (const u of [
  `https://flopilates.marianatek.com/api/customer/v1/classes?min_start_date=${d}&max_start_date=${d2}&location=48717&page_size=100`,
  `https://flopilates.marianatek.com/api/customer/v1/classes?min_start_date=${d}&max_start_date=${d2}&region=48541&page_size=100`,
]) { const [st, t] = await get(u); console.log('##### mariana', st, u, '\n', t.slice(0, 2500)); }
