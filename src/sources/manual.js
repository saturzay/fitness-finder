// Classes typed in by hand (data/manual/classes.csv). Columns:
// venueId,title,category,start,end,instructor,classRating,bookUrl,sample
import { readFile } from 'node:fs/promises';
import { parseCsv } from '../csv.js';
import { normalizeRow } from '../normalize.js';

export async function loadManual(path = new URL('../../data/manual/classes.csv', import.meta.url)) {
  const text = await readFile(path, 'utf8').catch(() => '');
  return text ? parseCsv(text).map((r) => normalizeRow(r, 'manual')) : [];
}
