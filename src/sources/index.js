// Which reader runs for which venue. Readers that fail are logged and skipped,
// so one broken studio never stops the build.
import { loadManual } from './manual.js';
import { loadPike13 } from './pike13.js';
import { loadMovement } from './movement.js';
import { loadArketa } from './arketa.js';
import { loadMariana } from './mariana.js';
import { loadYmca } from './ymca.js';

export const readers = [
  { name: 'Hand-entered classes', load: () => loadManual() },
  { name: 'Movement Mountain View', load: () => loadMovement({ venueId: 'movement-mountain-view', gym: 'mountain-view' }) },
  { name: 'Movement Sunnyvale', load: () => loadMovement({ venueId: 'movement-sunnyvale', gym: 'sunnyvale' }) },
  { name: 'Siena Physio (Arketa)', load: () => loadArketa({ venueId: 'siena-physio-mountain-view', partnerId: 'Auuz8e3oUhgJBP6TiZkCuXmQ6ht2', widgetName: 'siena' }) },
  { name: 'FLO Pilates (Mariana Tek)', load: () => loadMariana({ venueId: 'flo-pilates-palo-alto', brand: 'flopilates', locationId: '48717', bookUrl: 'https://www.theflopilates.com/schedule' }) },
  { name: 'HaoExpression (Pike13)', load: () => loadPike13({ venueId: 'haoexpression-mountain-view-jipx', subdomain: 'haoexpression' }) },
  { name: 'El Camino YMCA', load: () => loadYmca({ venueId: 'ymca-el-camino', locationId: '1385' }) },
  { name: 'Palo Alto Family YMCA', load: () => loadYmca({ venueId: 'ymca-palo-alto', locationId: '1389' }) },
  { name: 'Northwest YMCA', load: () => loadYmca({ venueId: 'ymca-northwest', locationId: '1388' }) },
  { name: 'East Palo Alto Family YMCA', load: () => loadYmca({ venueId: 'ymca-east-palo-alto', locationId: '1386' }) },
];

export async function loadAll(log = console) {
  const results = await Promise.allSettled(readers.map((r) => r.load()));
  return results.map((r, i) => {
    if (r.status === 'fulfilled') { log.log(`${readers[i].name}: ${r.value.length} classes`); return r.value; }
    log.warn(`${readers[i].name}: skipped (${r.reason.message})`);
    return [];
  });
}
