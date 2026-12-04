import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zonedToIso } from '../src/time.js';
import { loadMovement } from '../src/sources/movement.js';
import { loadArketa } from '../src/sources/arketa.js';
import { loadMariana } from '../src/sources/mariana.js';
import { loadYmca } from '../src/sources/ymca.js';

const now = new Date('2026-12-04T08:00:00Z'); // Dec 4, midnight Pacific
const fake = (body) => async () => ({ ok: true, json: async () => body });

test('zonedToIso handles standard and daylight time', () => {
  assert.equal(zonedToIso('2026-12-24', '13:30'), '2026-12-24T21:30:00.000Z');
  assert.equal(zonedToIso('2026-07-01', '09:00'), '2026-07-01T16:00:00.000Z');
});

test('movement reader keeps classes in the window, with instructor', async () => {
  const body = { descriptions: [[{ kind: 'paragraph', children: [{ kind: 'text', text: 'A dance party.' }] }]], occurrences: [
    { name: 'Zumba', instructor: 'Emily C.', gymSlug: 'mountain-view', discipline: 'fitness', time: '13:30', durationMinutes: 60, signUpLink: 'https://x', date: '2026-12-05', descriptionIndex: 0 },
    { name: 'Late', instructor: '', gymSlug: 'mountain-view', discipline: 'fitness', time: '09:00', durationMinutes: 60, date: '2026-12-25' },
    { name: 'Other gym', gymSlug: 'sunnyvale', time: '10:00', date: '2026-12-05' },
  ] };
  const out = await loadMovement({ venueId: 'v', gym: 'mountain-view', now, fetchImpl: fake(body) });
  assert.deepEqual(out.map((c) => [c.title, c.instructor, c.start, c.end]), [['Zumba', 'Emily C.', '2026-12-05T21:30:00.000Z', '2026-12-05T22:30:00.000Z']]);
  assert.equal(out[0].description, 'A dance party.');
});

test('arketa reader drops canceled classes', async () => {
  const body = { data: { classes: [
    { name: 'Strength ', start_time: 1796461200, duration: 50, hostName: 'Amy', canceled: false },
    { name: 'Gone', start_time: 1796461200, duration: 50, canceled: true },
  ] } };
  const out = await loadArketa({ venueId: 'v', partnerId: 'p', widgetName: 'w', now, fetchImpl: fake(body) });
  assert.equal(out.length, 1);
  assert.equal(out[0].title, 'Strength');
  assert.equal(out[0].instructor, 'Amy');
});

test('mariana reader joins instructors and skips cancelled', async () => {
  const body = { next: null, results: [
    { name: 'x', class_type: { name: 'Signature FLO', duration: 50 }, start_datetime: '2026-12-04T17:00:00Z', instructors: [{ name: 'Rebekah Y' }], is_cancelled: false },
    { name: 'y', class_type: { name: 'Align FLO', duration: 50 }, start_datetime: '2026-12-04T18:00:00Z', instructors: [], is_cancelled: true },
  ] };
  const out = await loadMariana({ venueId: 'v', brand: 'b', locationId: '1', bookUrl: 'u', now, fetchImpl: fake(body) });
  assert.deepEqual(out.map((c) => [c.title, c.instructor, c.end]), [['Signature FLO', 'Rebekah Y', '2026-12-04T17:50:00.000Z']]);
});

test('ymca reader asks once per day and keeps scheduled classes', async () => {
  const urls = [];
  const fetchImpl = async (u) => { urls.push(String(u)); return { ok: true, json: async () => ({ data: { occurrences: [
    { occurs_at: '2026-12-04T14:00:00Z', duration_in_hours: 0, duration_in_minutes: 51, service_title: 'BODYPUMP', trainer_name: 'Leslie Y', status: 'Scheduled', spare_slots: 0, service_group_size: 45, service_description: '<p>Tone &amp; sculpt</p>' },
    { occurs_at: '2026-12-04T15:00:00Z', duration_in_minutes: 45, service_title: 'Cancelled one', status: 'Cancelled' },
  ] } }) }; };
  const out = await loadYmca({ venueId: 'v', locationId: '1385', days: 2, now, fetchImpl });
  assert.equal(urls.length, 2);
  assert.match(urls[0], /date=2026-12-04/);
  assert.equal(out.length, 2);
  assert.equal(out[0].instructor, 'Leslie Y');
  assert.equal(out[0].end, '2026-12-04T14:51:00.000Z');
  assert.equal(out[0].spotsLeft, 0);
  assert.equal(out[0].capacity, 45);
  assert.equal(out[0].description, 'Tone & sculpt');
});
