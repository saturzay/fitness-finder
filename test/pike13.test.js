import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPike13 } from '../src/sources/pike13.js';

test('pike13 reader maps occurrences and instructors', async () => {
  let called;
  const fetchImpl = async (url) => { called = String(url); return { ok: true, json: async () => ({ event_occurrences: [
    { name: 'Hip Hop Basics', start_at: '2026-12-04T02:00:00Z', end_at: '2026-12-04T03:00:00Z', staff_members: [{ name: 'Ana' }] },
  ] }) }; };
  const [c] = await loadPike13({ venueId: 'v', subdomain: 'demo', fetchImpl });
  assert.match(called, /^https:\/\/demo\.pike13\.com\/api\/v2\/front\/event_occurrences\.json\?from=/);
  assert.equal(c.title, 'Hip Hop Basics');
  assert.equal(c.instructor, 'Ana');
  assert.equal(c.end, '2026-12-04T03:00:00.000Z');
});

test('pike13 reader throws on HTTP error', async () => {
  await assert.rejects(loadPike13({ venueId: 'v', subdomain: 'demo', fetchImpl: async () => ({ ok: false, status: 403 }) }), /HTTP 403/);
});
