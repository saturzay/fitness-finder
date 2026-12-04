import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isExcluded, intensity, mergeClasses, isWithinDrive, classTypes } from '../src/filters.js';
import { parseCsv } from '../src/csv.js';
import { normalizeRow } from '../src/normalize.js';
import { loadStudios } from '../src/venues.js';

const limits = { studio: 15, ymca: 20 };
const venues = { near: { source: 'studio', driveMinutes: 10 }, far: { source: 'studio', driveMinutes: 18 }, y: { source: 'ymca', driveMinutes: 18 } };
const lookup = (id) => venues[id];
const mk = (title, venueId, start, extra = {}) => normalizeRow({ title, venueId, start, ...extra }, 'test');

test('yoga is excluded by title or category', () => {
  assert.equal(isExcluded(mk('Power Vinyasa Flow', 'near', '2026-12-03T08:00:00Z')), true);
  assert.equal(isExcluded(mk('Stretch', 'near', '2026-12-03T08:00:00Z', { category: 'Yoga' })), true);
  assert.equal(isExcluded(mk('BODYPUMP', 'near', '2026-12-03T08:00:00Z')), false);
  assert.equal(isExcluded(mk('Yogilates', 'near', '2026-12-03T08:00:00Z')), true);
  assert.equal(isExcluded(mk('Kids Climb Time', 'near', '2026-12-03T08:00:00Z')), true);
  assert.equal(isExcluded(mk('Book a Tour', 'near', '2026-12-03T08:00:00Z')), true);
});

test('intensity: stretch and recovery are chill, others are exercise', () => {
  assert.equal(intensity(mk('Mobility & Stretch', 'near', '2026-12-03T08:00:00Z')), 'chill');
  assert.equal(intensity(mk('Foam Roll & Recover', 'near', '2026-12-03T08:00:00Z')), 'chill');
  assert.equal(intensity(mk('HIIT Bootcamp', 'near', '2026-12-03T08:00:00Z')), 'exercise');
  assert.equal(intensity(mk('Tai Chi', 'near', '2026-12-03T08:00:00Z')), 'chill');
  assert.equal(intensity(mk('BODYBALANCE Express', 'near', '2026-12-03T08:00:00Z')), 'chill');
});

test('drive limit depends on source; unknown drive time is kept', () => {
  assert.equal(isWithinDrive(venues.far, limits), false);
  assert.equal(isWithinDrive(venues.y, limits), true);
  assert.equal(isWithinDrive({ source: 'studio', driveMinutes: null }, limits), true);
});

test('merge drops far venues, duplicates and yoga, keeps instructor, sorts by time', () => {
  const a = [mk('Cycle', 'near', '2026-12-03T10:00:00Z', { instructor: 'Sam' }), mk('Yoga Basics', 'near', '2026-12-03T09:00:00Z')];
  const b = [mk('Cycle', 'near', '2026-12-03T10:00:00Z'), mk('HIIT', 'near', '2026-12-03T07:00:00Z'), mk('Zumba', 'far', '2026-12-03T06:00:00Z')];
  const out = mergeClasses([a, b], lookup, { maxDriveMinutes: limits });
  assert.deepEqual(out.map((c) => c.title), ['HIIT', 'Cycle']);
  assert.equal(out[1].instructor, 'Sam');
  assert.equal(out[0].intensity, 'exercise');
});

test('studio csv becomes venues with ClassPass rating and reviews link', () => {
  const [v] = loadStudios('name,classpassSlug,address,types,classpassRating,ratingCount,note,driveMinutesEst\nTransform Fitness Studio,transform-fitness-studio-mountain-view,"319 Castro St, Mountain View",Pilates,4.9,30000+,,2\n');
  assert.equal(v.id, 'transform-fitness-studio-mountain-view');
  assert.equal(v.rating, 4.9);
  assert.equal(v.driveMinutes, 2);
  assert.match(v.reviewsUrl, /#reviews$/);
});

test('csv parser handles quotes and commas', () => {
  assert.deepEqual(parseCsv('a,b\n"x, y","say ""hi"""\n'), [{ a: 'x, y', b: 'say "hi"' }]);
});

test('class types: cycle and dance', () => {
  assert.deepEqual(classTypes(mk('RPM', 'near', '2026-12-03T08:00:00Z')), ['cycle']);
  assert.deepEqual(classTypes(mk('Indoor Cycle', 'near', '2026-12-03T08:00:00Z')), ['cycle']);
  assert.deepEqual(classTypes(mk('Zumba Toning', 'near', '2026-12-03T08:00:00Z')), ['dance']);
  assert.deepEqual(classTypes(mk('Beginning Ballet', 'near', '2026-12-03T08:00:00Z')), ['dance']);
  assert.deepEqual(classTypes(mk('BODYPUMP', 'near', '2026-12-03T08:00:00Z')), []);
});
