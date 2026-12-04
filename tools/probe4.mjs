const ua = { 'user-agent': 'Mozilla/5.0 (Macintosh) Chrome/130', accept: 'application/json, text/plain, */*' };
function shape(v, depth = 0) {
  if (Array.isArray(v)) return v.length ? [shape(v[0], depth + 1), `…${v.length}`] : [];
  if (v && typeof v === 'object') { if (depth > 5) return '{…}'; const o = {}; for (const [k, x] of Object.entries(v)) o[k] = shape(x, depth + 1); return o; }
  return typeof v === 'string' ? v.slice(0, 50) : v;
}
const js = await (await fetch('https://go.ymcasv.org/schedules/groupex/ymca-gx-schedule-widget.js?v=20260824-uat-mobile-print-cancel-alllocations-cancelfix', { headers: ua })).text();
const i = js.indexOf('TIMETABLE_API');
const j = js.indexOf('fetch_timetable');
console.log('##### widget around fetch_timetable\n' + js.slice(Math.max(0, j - 1500), j + 1500));
const k = js.indexOf('function firstValue');
console.log('##### widget mapping\n' + js.slice(k, k + 4000));
const d = new Date();
const u = new URL('https://svtegwgrwi.nimpr.uk/wp-admin/admin-ajax.php');
u.searchParams.set('action', 'fetch_timetable');
u.searchParams.set('location_id', '1385');
u.searchParams.set('sc', '1022');
u.searchParams.set('ac', ['694','696','697','699','700','701','702','705','706','707','708'].join(','));
u.searchParams.set('trainer_id', '');
let r = await fetch(u, { headers: ua }); let t = await r.text();
console.log('##### ymca timetable (guess params)', r.status, t.slice(0, 300));
try { console.log(JSON.stringify(shape(JSON.parse(t))).slice(0, 3000)); } catch {}
const m = await (await fetch(`https://flopilates.marianatek.com/api/customer/v1/classes?min_start_date=${d.toISOString().slice(0,10)}&max_start_date=${new Date(d.getTime()+7*864e5).toISOString().slice(0,10)}&location=48717&page_size=100`, { headers: ua })).json();
console.log('##### mariana shape\n' + JSON.stringify(shape(m)).slice(0, 4000));
