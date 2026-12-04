export const UA = { 'user-agent': 'fitness-finder (personal class schedule app)', accept: 'application/json' };

export async function getJson(url, fetchImpl = fetch) {
  const res = await fetchImpl(url, { headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${String(url).split('?')[0]}`);
  return res.json();
}

export function makeClass({ venueId, source, title, category = '', start, end = null, instructor = '', bookUrl = '', spotsLeft = null, capacity = null, description = '' }) {
  return {
    id: `${venueId}:${start}:${title}`,
    source, venueId, title: String(title).trim(), category, start, end,
    instructor: String(instructor || '').trim(), classRating: null, bookUrl, sample: false,
    description: cleanText(description),
    spotsLeft: spotsLeft == null || spotsLeft === '' ? null : Number(spotsLeft), capacity: capacity == null || capacity === '' ? null : Number(capacity),
  };
}

// Plain text from HTML or rich-text descriptions, trimmed to a readable length.
export function cleanText(v, max = 600) {
  if (!v) return '';
  const t = String(v).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}
