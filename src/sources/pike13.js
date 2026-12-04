// Pike13 public schedule reader. Docs: https://developer.frontdeskhq.com/docs/api/v2
// GET https://{sub}.pike13.com/api/v2/front/event_occurrences?from=&to=  ("No authentication required")
// GUESS: response field names (name, start_at, end_at, staff_members[].name) are not confirmed
// by the docs we could read. Check against a real response before trusting.
export async function loadPike13({ venueId, subdomain, days = 7, clientId = process.env.PIKE13_CLIENT_ID, fetchImpl = fetch }) {
  const from = new Date();
  const to = new Date(from.getTime() + days * 86400000);
  const url = new URL(`https://${subdomain}.pike13.com/api/v2/front/event_occurrences.json`);
  url.searchParams.set('from', from.toISOString());
  url.searchParams.set('to', to.toISOString());
  if (clientId) url.searchParams.set('client_id', clientId);
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`Pike13 ${subdomain}: HTTP ${res.status}`);
  const body = await res.json();
  return (body.event_occurrences || []).map((o) => ({
    id: `${venueId}:${new Date(o.start_at).toISOString()}:${o.name}`,
    source: 'pike13',
    venueId,
    title: o.name,
    category: o.service_name || '',
    start: new Date(o.start_at).toISOString(),
    end: o.end_at ? new Date(o.end_at).toISOString() : null,
    instructor: (o.staff_members || []).map((s) => s.name).filter(Boolean).join(', '),
    classRating: null,
    bookUrl: `https://${subdomain}.pike13.com/schedule`,
    sample: false,
  }));
}
