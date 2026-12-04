// Second probe: print data shapes of found endpoints; dig into FLO (Mariana iframe) and YMCA.
import { chromium } from 'playwright';
function shape(v, depth = 0) {
  if (Array.isArray(v)) return v.length ? [shape(v[0], depth + 1), `…${v.length}`] : [];
  if (v && typeof v === 'object') { if (depth > 4) return '{…}'; const o = {}; for (const [k, x] of Object.entries(v)) o[k] = shape(x, depth + 1); return o; }
  return typeof v === 'string' ? v.slice(0, 60) : v;
}
async function show(name, url) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'application/json' } });
    const t = await r.text();
    console.log(`\n##### ${name} HTTP ${r.status}`);
    try { const j = JSON.parse(t); console.log(JSON.stringify(shape(j)).slice(0, 5000)); } catch { console.log(t.slice(0, 1500)); }
  } catch (e) { console.log(`\n##### ${name} ERROR ${e.message}`); }
}
await show('movement', 'https://movementgyms.com/api/calendar/mountain-view?m=2026-12&w=8');
await show('arketa', 'https://widget-api-tkaeguucxq-uc.a.run.app/Auuz8e3oUhgJBP6TiZkCuXmQ6ht2/schedule?startDateTime=2026-12-04T08%3A00%3A00.000Z&endDateTime=2026-12-11T07%3A59%3A59.000Z&timezone=America%2FLos_Angeles');

const browser = await chromium.launch();
for (const [name, url, act] of [
  ['flo', 'https://flopilates.marianaiframes.com/iframe/schedule/daily/48541?locations=48717', null],
  ['ymca', 'https://www.ymcasv.org/group-exercise-schedule', 'ymca'],
]) {
  const page = await browser.newPage({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' });
  const seen = [];
  page.on('request', (q) => { if (['xhr', 'fetch', 'script', 'document'].includes(q.resourceType())) seen.push(`${q.resourceType()} ${q.method()} ${q.url().slice(0, 300)}${q.postData() ? ' POST ' + q.postData().slice(0, 300) : ''}`); });
  const bodies = [];
  page.on('response', async (r) => { const ct = r.headers()['content-type'] || ''; if (ct.includes('json')) { try { bodies.push(`${r.url().slice(0, 200)} => ${JSON.stringify(shape(JSON.parse(await r.text()))).slice(0, 2500)}`); } catch {} } });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(8000);
    if (act === 'ymca') {
      const html = await page.content();
      console.log(`\n##### ymca HTML hints: ${[...new Set(html.match(/https?:\/\/[^"' )]+(api|schedule|groupex|daxko|egym|fisikal|netpulse)[^"' )]*/gi) || [])].slice(0, 30).join('\n')}`);
      const sel = await page.$$eval('select', (ss) => ss.map((s) => `${s.name || s.id}: ${[...s.options].map((o) => o.value + '=' + o.text).join(' | ')}`));
      console.log('SELECTS', sel.join('\n'));
      await page.click('text=Search').catch(() => {});
      await page.waitForTimeout(8000);
      console.log('TEXT', (await page.innerText('body')).slice(0, 2500).replace(/\s+/g, ' '));
    } else {
      console.log(`\n##### ${name} TEXT`, (await page.innerText('body')).slice(0, 1500).replace(/\s+/g, ' '));
    }
  } catch (e) { console.log(`\n##### ${name} ERROR ${e.message}`); }
  console.log(`##### ${name} REQUESTS\n` + seen.filter((s) => !/google|facebook|analytics|doubleclick|hotjar|clarity|gtm|bing|tiktok|sentry|segment|cookie/.test(s)).join('\n'));
  console.log(`##### ${name} JSON BODIES\n` + bodies.join('\n'));
  await page.close();
}
await browser.close();
