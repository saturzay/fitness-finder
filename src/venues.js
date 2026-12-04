// Venues: studios from data/studio-candidates.csv, plus YMCA branches.
// GUESS: driveMinutes are hand estimates from Mountain View Caltrain, not measured.
import { readFileSync } from 'node:fs';
import { parseCsv } from './csv.js';

const ymca = [
  { id: 'ymca-el-camino', source: 'ymca', name: 'El Camino YMCA', short: 'El Camino Y', address: '2400 Grant Rd, Mountain View', driveMinutes: 7 },
  { id: 'ymca-palo-alto', source: 'ymca', name: 'Palo Alto Family YMCA', short: 'Palo Alto Y', address: '3412 Ross Rd, Palo Alto', driveMinutes: 13 },
  { id: 'ymca-northwest', source: 'ymca', name: 'Northwest YMCA (Cupertino)', short: 'Northwest Y', address: '20803 Alves Dr, Cupertino', driveMinutes: 15 },
  { id: 'ymca-east-palo-alto', source: 'ymca', name: 'East Palo Alto Family YMCA', short: 'East Palo Alto Y', address: '550 Bell St, East Palo Alto', driveMinutes: 18 },
];

export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function loadStudios(text) {
  return parseCsv(text).map((r) => ({
    id: r.classpassSlug || slugify(r.name),
    source: 'studio',
    name: r.name,
    short: r.short || r.name.replace(/ (Mountain View|Sunnyvale|Palo Alto|Los Altos)$/, ''),
    address: r.address,
    types: r.types,
    rating: r.classpassRating ? Number(r.classpassRating) : null,
    ratingCount: r.ratingCount || '',
    reviewsUrl: r.classpassSlug ? `https://classpass.com/studios/${r.classpassSlug}#reviews` : '',
    website: r.website || '',
    scheduleUrl: r.scheduleUrl || '',
    platform: r.platform || '',
    noClasses: r.noClasses === 'yes',
    driveMinutes: r.driveMinutesEst === '' || r.driveMinutesEst == null ? null : Number(r.driveMinutesEst),
  }));
}

const csvPath = new URL('../data/studio-candidates.csv', import.meta.url);
export const venues = [...loadStudios(readFileSync(csvPath, 'utf8')), ...ymca];

export function findVenue(id) {
  return venues.find((v) => v.id === id);
}
