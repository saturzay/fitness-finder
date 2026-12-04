import { config } from './config.js';

export function isExcluded(cls, pattern = config.excludePattern, notAClass = config.notAClassPattern) {
  return pattern.test(cls.title) || pattern.test(cls.category || '') || notAClass.test(cls.title);
}

export function intensity(cls, pattern = config.chillPattern) {
  return pattern.test(cls.title) || pattern.test(cls.category || '') ? 'chill' : 'exercise';
}

export function classTypes(cls, patterns = config.typePatterns) {
  const text = `${cls.title} ${cls.category || ''}`;
  return Object.entries(patterns).filter(([, re]) => re.test(text)).map(([k]) => k);
}

export function maxMinutesFor(venue, limits = config.maxDriveMinutes) {
  return limits[venue.source] ?? limits.studio;
}

// Unknown drive time counts as in range, so a venue is never dropped by mistake.
export function isWithinDrive(venue, limits = config.maxDriveMinutes) {
  return venue.driveMinutes == null || venue.driveMinutes <= maxMinutesFor(venue, limits);
}

// Merge lists, drop duplicates, excluded classes and far venues, add intensity, sort by time.
export function mergeClasses(lists, venueLookup, opts = {}) {
  const seen = new Set();
  const out = [];
  for (const cls of lists.flat()) {
    if (seen.has(cls.id)) continue;
    seen.add(cls.id);
    if (isExcluded(cls, opts.excludePattern)) continue;
    const venue = venueLookup(cls.venueId);
    if (venue && !isWithinDrive(venue, opts.maxDriveMinutes)) continue;
    out.push({ ...cls, intensity: intensity(cls, opts.chillPattern), types: classTypes(cls) });
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}
