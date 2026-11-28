import type {
  FollowUpResponse,
  LanguageCode,
  ParsedJourney,
  Place,
  RouteRecommendation,
} from '../types';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export function fetchStops(): Promise<{ places: Place[]; metadata: { region: string; disclaimer: string } }> {
  return requestJson('/api/stops');
}

export function fetchNearestStop(lat: number, lng: number): Promise<{
  place: Place;
  distanceKm: number;
  isOutsideDemoCorridor: boolean;
  demoNote: string;
}> {
  return requestJson('/api/nearest-stop', {
    method: 'POST',
    body: JSON.stringify({ lat, lng }),
  });
}

export function parseJourney(params: {
  transcript: string;
  language: LanguageCode;
  fallbackOriginId?: string | null;
  speechConfidence?: number | null;
}): Promise<ParsedJourney> {
  return requestJson('/api/parse', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function fetchRoutes(params: {
  originId: string;
  destinationId: string;
  arrivalMinutesFromMidnight: number | null;
  language: LanguageCode;
}): Promise<{ routes: RouteRecommendation[]; metadata: { disclaimer: string } }> {
  return requestJson('/api/routes', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function sendFollowUp(params: {
  question: string;
  language: LanguageCode;
  route: RouteRecommendation;
}): Promise<FollowUpResponse> {
  return requestJson('/api/followup', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}
