import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Place, TransportDataset } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveDataPath(): string {
  const candidates = [
    path.resolve(__dirname, '../data/routes.json'),
    path.resolve(process.cwd(), 'data/routes.json'),
    path.resolve(process.cwd(), 'backend/data/routes.json'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not locate backend/data/routes.json');
}

const raw = fs.readFileSync(resolveDataPath(), 'utf-8');
export const dataset: TransportDataset = JSON.parse(raw) as TransportDataset;

export function getPlaceById(id: string | null | undefined): Place | null {
  if (!id) return null;
  return dataset.places.find((p) => p.id === id) ?? null;
}

export function findNearestDemoPlace(lat: number, lng: number): { place: Place; distanceKm: number } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let bestPlace = dataset.places[0];
  let bestDist = Number.POSITIVE_INFINITY;

  for (const place of dataset.places) {
    const dLat = toRad(place.coordinates.lat - lat);
    const dLng = toRad(place.coordinates.lng - lng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(place.coordinates.lat)) * Math.sin(dLng / 2) ** 2;
    const dist = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < bestDist) {
      bestDist = dist;
      bestPlace = place;
    }
  }

  return { place: bestPlace, distanceKm: Math.round(bestDist * 10) / 10 };
}
