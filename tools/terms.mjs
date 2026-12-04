import { chromium } from 'playwright';
const pages = {
  classpass: 'https://classpass.com/terms/usa',
  ymcasv: 'https://www.ymcasv.org/terms-use',
  movement_terms: 'https://movementgyms.com/terms-of-use/',
  movement_terms2: 'https://movementgyms.com/terms/',
  xplor_marianatek: 'https://www.xplortechnologies.com/us/terms-use',
  arketa: 'https://www.arketa.co/terms',
  pike13_tc: 'https://www.pike13.com/policies/terms-and-conditions',
};
const re = /(scrap|robot|spider|crawl|automat|data min|harvest|extract|bot\b|personal,? non-?commercial|non-?commercial)/i;
const b = await chromium.launch();
for (const [k, u] of Object.entries(pages)) {
  const p = await b.newPage({ userAgent: 'Mozilla/5.0 (Macintosh) Chrome/130' });
  try {
    const r = await p.goto(u, { waitUntil: 'networkidle', timeout: 45000 });
    await p.waitForTimeout(2000);
    const text = await p.innerText('body');
    const paras = text.split(/\n+/).map((s) => s.trim()).filter((s) => re.test(s));
    console.log(`\n##### ${k} ${u} HTTP ${r?.status()} final=${p.url()} chars=${text.length}`);
    const upd = text.match(/(last (updated|modified|revised)[^\n]{0,60}|effective[^\n]{0,60})/i); if (upd) console.log('DATE: ' + upd[0]);
    for (const s of paras.slice(0, 15)) console.log('  > ' + s.slice(0, 900));
  } catch (e) { console.log(`\n##### ${k} ERROR ${e.message.slice(0, 200)}`); }
  await p.close();
}
await b.close();
