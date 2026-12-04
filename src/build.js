import { writeFile } from 'node:fs/promises';
import { loadAll } from './sources/index.js';
import { mergeClasses, isWithinDrive } from './filters.js';
import { findVenue, venues } from './venues.js';
import { config } from './config.js';

const lists = await loadAll();
const classes = mergeClasses(lists, findVenue);
const out = {
  generatedAt: new Date().toISOString(),
  origin: config.origin.name,
  maxDriveMinutes: config.maxDriveMinutes,
  venues: venues.filter((v) => isWithinDrive(v) && !v.noClasses),
  classes,
};
await writeFile(new URL('../public/classes.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(`Wrote ${out.venues.length} venues and ${classes.length} classes to public/classes.json`);

// Summary for the job log.
const chill = classes.filter((c) => c.intensity === 'chill');
console.log(`Exercise: ${classes.length - chill.length}, Chill / restore: ${chill.length}`);
console.log(`Chill titles: ${[...new Set(chill.map((c) => c.title))].join(' | ')}`);
console.log(`Exercise titles: ${[...new Set(classes.filter((c) => c.intensity === 'exercise').map((c) => c.title))].join(' | ')}`);
console.log(`With instructor: ${classes.filter((c) => c.instructor).length} of ${classes.length}`);
console.log(`Cycle: ${[...new Set(classes.filter((c) => c.types.includes('cycle')).map((c) => c.title))].join(' | ')}`);
console.log(`Dance: ${[...new Set(classes.filter((c) => c.types.includes('dance')).map((c) => c.title))].join(' | ')}`);
console.log(`With description: ${classes.filter((c) => c.description).length} of ${classes.length}; Y: ${classes.filter((c) => c.source === "ymca" && c.description).length} of ${classes.filter((c) => c.source === "ymca").length}`);

// Cache-bust: stamp app.js and style.css links so phones load the new version right away.
import { readFile as rf, writeFile as wf } from 'node:fs/promises';
const idx = new URL('../public/index.html', import.meta.url);
const v = Date.now().toString(36);
const html = (await rf(idx, 'utf8')).replace(/(app\.js|style\.css)(\?v=[a-z0-9]+)?"/g, `$1?v=${v}"`);
await wf(idx, html);
