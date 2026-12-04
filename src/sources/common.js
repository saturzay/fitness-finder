export const UA = { 'user-agent': 'fitness-finder (personal class schedule app)', accept: 'application/json' };

export async function getJson(url, fetchImpl = fetch) {
  const res = await fetchImpl(url, { headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${String(url).split('?')[0]}`);
  return res.json();
}

export function makeClass({ venueId, source, title, category = '', start, end = null, instructor = '', bookUrl = '', spotsLeft = null, capacity = null }) {
  return {
    id: `${venueId}:${start}:${title}`,
    source, venueId, title: String(title).trim(), category, start, end,
    instructor: String(instructor || '').trim(), classRating: null, bookUrl, sample: false,
    spotsLeft: spotsLeft == null || spotsLeft === '' ? null : Number(spotsLeft), capacity: capacity == null || capacity === '' ? null : Number(capacity),
  };
}
