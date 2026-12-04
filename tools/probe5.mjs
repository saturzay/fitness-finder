import { chromium } from 'playwright';
function shape(v, depth = 0) {
  if (Array.isArray(v)) return v.length ? [shape(v[0], depth + 1), `…${v.length}`] : [];
  if (v && typeof v === 'object') { if (depth > 5) return '{…}'; const o = {}; for (const [k, x] of Object.entries(v)) o[k] = shape(x, depth + 1); return o; }
  return typeof v === 'string' ? v.slice(0, 60) : v;
}
const urls = [
  'https://clients.mindbodyonline.com/classic/mainclass?studioid=212837',
  'https://www.mindbodyonline.com/explore/locations/transform-fitness-studio',
];
const b = await chromium.launch();
for (const u of urls) {
  const p = await b.newPage({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' });
  const reqs = []; const bodies = [];
  p.on('request', (q) => { if (['xhr', 'fetch', 'document'].includes(q.resourceType())) reqs.push(`${q.resourceType()} ${q.method()} ${q.url().slice(0, 300)}${q.postData() ? ' POST ' + q.postData().slice(0, 400) : ''}`); });
  p.on('response', async (r) => { const ct = r.headers()['content-type'] || ''; if (ct.includes('json')) { try { bodies.push(`${r.url().slice(0, 250)} => ${JSON.stringify(shape(JSON.parse(await r.text()))).slice(0, 2500)}`); } catch {} } });
  try {
    const r = await p.goto(u, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(6000);
    console.log(`\n##### ${u} HTTP ${r?.status()} final=${p.url()}`);
    console.log('TEXT ' + (await p.innerText('body')).slice(0, 2500).replace(/\s+/g, ' '));
    const links = await p.$$eval('a', (as) => as.map((a) => a.href).filter((h) => /schedule|class|transform|mindbody/i.test(h)).slice(0, 25));
    console.log('LINKS ' + [...new Set(links)].join('\n  '));
  } catch (e) { console.log(`\n##### ${u} ERROR ${e.message.slice(0, 200)}`); }
  console.log('REQS\n  ' + reqs.filter((s) => !/google|facebook|analytics|doubleclick|hotjar|clarity|gtm|segment|sentry|optimizely|newrelic|cookie/.test(s)).slice(0, 40).join('\n  '));
  console.log('JSON\n  ' + bodies.slice(0, 15).join('\n  '));
  await p.close();
}
await b.close();
