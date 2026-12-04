// Movement climbing gyms. Public calendar feed used by movementgyms.com/<gym>/calendar/.
// GET https://movementgyms.com/api/calendar/<gym>?m=YYYY-MM&w=8
// occurrences[]: { name, instructor, discipline, date "YYYY-MM-DD", time "HH:MM" (Pacific), durationMinutes, signUpLink }
import { getJson, makeClass } from './common.js';
import { zonedToIso, addMinutes, windowDays, inWindow, pacificDate } from '../time.js';

export async function loadMovement({ venueId, gym, days = 7, now = new Date(), fetchImpl = fetch }) {
  const win = windowDays(days, now);
  const months = [...new Set([pacificDate(win.from), pacificDate(win.to)].map((d) => d.slice(0, 7)))];
  const out = [];
  for (const m of months) {
    const body = await getJson(`https://movementgyms.com/api/calendar/${gym}?m=${m}&w=8`, fetchImpl);
    const descs = (body.descriptions || []).map(richText);
    for (const o of body.occurrences || []) {
      if (o.gymSlug && o.gymSlug !== gym) continue;
      const start = zonedToIso(o.date, o.time);
      if (!inWindow(start, win)) continue;
      out.push(makeClass({
        venueId, source: 'movement', title: o.name, category: o.discipline || '',
        start, end: addMinutes(start, o.durationMinutes), instructor: o.instructor,
        bookUrl: o.signUpLink || `https://movementgyms.com/${gym}/calendar/`,
        description: descs[o.descriptionIndex] || '',
      }));
    }
  }
  return out;
}

// descriptions[i] is a list of blocks: { kind, children: [{ kind: 'text', text } | nested] }
function richText(node) {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(richText).join(' ');
  return node.text != null ? node.text : richText(node.children);
}
