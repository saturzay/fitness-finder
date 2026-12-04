// Mariana Tek public class list (used by FLO Pilates).
// GET https://<brand>.marianatek.com/api/customer/v1/classes?min_start_date=&max_start_date=&location=&page_size=100
// results[]: { name, class_type{name,duration}, start_datetime, instructors[{name}], is_cancelled }
import { getJson, makeClass } from './common.js';
import { addMinutes, windowDays, pacificDate } from '../time.js';

export async function loadMariana({ venueId, brand, locationId, bookUrl, days = 7, now = new Date(), fetchImpl = fetch }) {
  const { from, to } = windowDays(days, now);
  let url = `https://${brand}.marianatek.com/api/customer/v1/classes?min_start_date=${pacificDate(from)}&max_start_date=${pacificDate(to)}&location=${locationId}&page_size=100`;
  const out = [];
  for (let page = 0; url && page < 10; page++) {
    const body = await getJson(url, fetchImpl);
    for (const c of body.results || []) {
      if (c.is_cancelled) continue;
      out.push(makeClass({ venueId, source: 'mariana', title: c.class_type?.name || c.name, category: (c.class_tags || []).map((t) => t.name).join(', '),
        start: new Date(c.start_datetime).toISOString(), end: addMinutes(c.start_datetime, c.class_type?.duration),
        instructor: (c.instructors || []).map((i) => i.name).join(', '), bookUrl, description: c.class_type?.description }));
    }
    url = body.next;
  }
  return out;
}
