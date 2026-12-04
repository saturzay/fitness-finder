// YMCA of Silicon Valley group exercise. The ymcasv.org schedule widget
// (go.ymcasv.org/schedules/groupex/ymca-gx-schedule-widget.js) reads this public timetable feed:
// GET https://svtegwgrwi.nimpr.uk/wp-admin/admin-ajax.php?action=fetch_timetable&date=YYYY-MM-DD&location_id=&sc=1022&ac=...
// data.occurrences[]: { occurs_at, duration_in_hours, duration_in_minutes, service_title, trainer_name, status }
import { getJson, makeClass } from './common.js';
import { addMinutes, pacificDate } from '../time.js';

const API = 'https://svtegwgrwi.nimpr.uk/wp-admin/admin-ajax.php';
const SC = '1022';
const AC_IDS = ['694', '696', '697', '699', '700', '701', '702', '705', '706', '707', '708']; // from the widget
const VALID = new Set(['scheduled', 'rescheduled']);
const BOOK = 'https://www.ymcasv.org/group-exercise-schedule';

export async function loadYmca({ venueId, locationId, days = 7, now = new Date(), fetchImpl = fetch }) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const date = pacificDate(new Date(now.getTime() + i * 86400000));
    const url = new URL(API);
    for (const [k, v] of Object.entries({ action: 'fetch_timetable', date, location_id: locationId, sc: SC, ac: AC_IDS.join(','), trainer_id: '' })) url.searchParams.set(k, v);
    const body = await getJson(url, fetchImpl);
    for (const o of body.data?.occurrences || []) {
      if (o.status && !VALID.has(String(o.status).toLowerCase())) continue;
      const start = new Date(o.occurs_at).toISOString();
      const mins = (Number(o.duration_in_hours) || 0) * 60 + (Number(o.duration_in_minutes) || 0);
      out.push(makeClass({ venueId, source: 'ymca', title: o.service_title, category: o.service_category_name || '',
        start, end: addMinutes(start, mins), instructor: o.trainer_name, bookUrl: BOOK,
        spotsLeft: o.spare_slots, capacity: o.service_group_size, description: o.service_description }));
    }
  }
  return out;
}
