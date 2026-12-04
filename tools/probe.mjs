// Loads schedule pages in a headless browser and logs every JSON/XHR request, to find data endpoints.
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
const pages = {
  movement_mv: 'https://movementgyms.com/mountain-view/calendar/',
  movement_sv: 'https://movementgyms.com/sunnyvale/calendar/',
  siena: 'https://app.arketa.co/siena/schedule',
  flo: 'https://www.theflopilates.com/schedule',
  ymca: 'https://www.ymcasv.org/group-exercise-schedule',
  hao: 'https://haoexpression.pike13.com/schedule',
};
await mkdir('probe-out', { recursive: true });
const browser = await chromium.launch();
for (const [name, url] of Object.entries(pages)) {
  const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' });
  const page = await ctx.newPage();
  const log = [];
  page.on('response', async (res) => {
    const req = res.request();
    const type = req.resourceType();
    const ct = res.headers()['content-type'] || '';
    if (!['xhr', 'fetch'].includes(type) && !ct.includes('json') && !ct.includes('calendar')) return;
    let body = '';
    try { body = (await res.text()).slice(0, 3000); } catch {}
    log.push({ method: req.method(), url: res.url(), status: res.status(), ct, postData: req.postData()?.slice(0, 1000), reqHeaders: req.headers(), body });
  });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(4000);
  } catch (e) { log.push({ error: e.message }); }
  const iframes = page.frames().map((f) => f.url());
  const text = (await page.innerText('body').catch(() => '')).slice(0, 4000);
  await writeFile(`probe-out/${name}.json`, JSON.stringify({ url, iframes, text, log }, null, 2));
  console.log(`${name}: ${log.length} requests, ${iframes.length} frames`);
  await ctx.close();
}
await browser.close();

// Print a summary to the job log (artifacts can't be downloaded from every place).
import { readdir, readFile } from 'node:fs/promises';
for (const f of (await readdir('probe-out')).sort()) {
  const d = JSON.parse(await readFile(`probe-out/${f}`, 'utf8'));
  console.log(`\n===== ${f} ${d.url}\nFRAMES: ${d.iframes.slice(0, 6).join(' , ')}\nTEXT: ${d.text.slice(0, 1200).replace(/\s+/g, ' ')}`);
  for (const r of d.log) {
    if (r.error) { console.log(`  ERROR ${r.error.slice(0, 300)}`); continue; }
    console.log(`  ${r.method} ${r.status} ${r.url.slice(0, 300)} | ${r.ct.slice(0, 40)}${r.postData ? ' | POST ' + r.postData.slice(0, 300) : ''}\n    BODY ${r.body.slice(0, 700).replace(/\s+/g, ' ')}`);
  }
}
