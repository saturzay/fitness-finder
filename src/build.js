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
