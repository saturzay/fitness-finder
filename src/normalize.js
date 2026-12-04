// One shape for every class, whatever the source.
export function normalizeRow(row, source) {
  const start = new Date(row.start);
  const end = row.end ? new Date(row.end) : null;
  if (Number.isNaN(start.getTime())) throw new Error(`Bad start time: ${row.start}`);
  return {
    id: `${row.venueId}:${start.toISOString()}:${row.title}`,
    source,
    venueId: row.venueId,
    title: row.title,
    category: row.category || '',
    start: start.toISOString(),
    end: end && !Number.isNaN(end.getTime()) ? end.toISOString() : null,
    instructor: row.instructor || '',
    classRating: row.classRating ? Number(row.classRating) : null,
    bookUrl: row.bookUrl || '',
    sample: row.sample === 'yes',
  };
}
