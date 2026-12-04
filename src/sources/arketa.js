// Arketa public schedule widget (used by Siena Physio: app.arketa.co/siena/schedule).
// GET https://widget-api-tkaeguucxq-uc.a.run.app/<partnerId>/schedule?startDateTime=&endDateTime=&timezone=
// data.classes[]: { name, start_time (unix s), duration (min), hostName, canceled }
import { getJson, makeClass } from './common.js';
import { addMinutes, windowDays } from '../time.js';

export async function loadArketa({ venueId, partnerId, widgetName, days = 7, now = new Date(), fetchImpl = fetch }) {
  const { from, to } = windowDays(days, now);
  const url = new URL(`https://widget-api-tkaeguucxq-uc.a.run.app/${partnerId}/schedule`);
  url.searchParams.set('startDateTime', from.toISOString());
  url.searchParams.set('endDateTime', to.toISOString());
  url.searchParams.set('timezone', 'America/Los_Angeles');
  const body = await getJson(url, fetchImpl);
  return (body.data?.classes || [])
    .filter((c) => !c.canceled && c.display !== 'private')
    .map((c) => {
      const start = new Date(c.start_time * 1000).toISOString();
      return makeClass({ venueId, source: 'arketa', title: c.name, category: c.experience_type || '', start,
        end: addMinutes(start, c.duration), instructor: c.hostName, description: c.description, bookUrl: `https://app.arketa.co/${widgetName}/schedule` });
    });
}
