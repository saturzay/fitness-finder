// Which reader runs for which venue. Add a line here when a reader is written for a studio.
// Readers that fail are logged and skipped, so one broken studio never stops the build.
import { loadManual } from './manual.js';
import { loadPike13 } from './pike13.js';

export const readers = [
  { name: 'manual', load: () => loadManual() },
  { name: 'HaoExpression (Pike13)', load: () => loadPike13({ venueId: 'haoexpression-mountain-view-jipx', subdomain: 'haoexpression' }) },
  // TODO: Movement MV + Sunnyvale (movementgyms.com/<loc>/calendar/): data source not found yet.
  // TODO: Siena Physio (Arketa: app.arketa.co/siena/schedule).
  // TODO: FLO Pilates (likely Mariana Tek).
  // TODO: YMCA (ymcasv.org/group-exercise-schedule; loads in browser, endpoint unknown).
];

export async function loadAll(log = console) {
  const results = await Promise.allSettled(readers.map((r) => r.load()));
  return results.map((r, i) => {
    if (r.status === 'fulfilled') { log.log(`${readers[i].name}: ${r.value.length} classes`); return r.value; }
    log.warn(`${readers[i].name}: skipped (${r.reason.message})`);
    return [];
  });
}
