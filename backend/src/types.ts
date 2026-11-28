export type LanguageCode = 'ta' | 'tanglish' | 'en' | 'hi' | 'te';

export interface LocalizedText {
  ta: string;
  tanglish: string;
  en: string;
  hi: string;
  te: string;
}

export interface Place {
  id: string;
  canonicalName: string;
  category: 'town' | 'college' | 'hospital' | 'transit_hub' | 'temple';
  aliases: string[];
  tamilNames: string[];
  hindiNames?: string[];
  teluguNames?: string[];
  nearestBusStop: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface TransferPoint {
  stopName: string;
  waitEstimateMinutes: string;
  instruction: LocalizedText;
}

export interface RouteStep {
  type: 'walk' | 'board' | 'ride' | 'transfer' | 'alight';
  instruction: LocalizedText;
}

export interface DemoRoute {
  id: string;
  originId: string;
  destinationId: string;
  routeTitle: LocalizedText;
  startingBusStop: string;
  alightingStop: string;
  busNumbers: string[];
  serviceType: string;
  boardingInstructions: LocalizedText;
  transferPoints: TransferPoint[];
  durationMinutes: {
    min: number;
    max: number;
  };
  demoFrequencyMinutes: string;
  demoDepartureWindows: string[];
  demoFareEstimateInr: string;
  walkingInstructions: LocalizedText;
  missedBusFallback: LocalizedText;
  safetyNote: LocalizedText;
  steps: RouteStep[];
  isDemoData: true;
}

export interface TransportDataset {
  metadata: {
    region: string;
    disclaimer: string;
    isDemoData: true;
    lastUpdated: string;
  };
  places: Place[];
  routes: DemoRoute[];
}

export interface ParsedJourney {
  rawTranscript: string;
  normalizedText: string;
  language: LanguageCode;
  origin: Place | null;
  destination: Place | null;
  arrivalTime: string | null;
  arrivalMinutesFromMidnight: number | null;
  needsClarification: boolean;
  clarificationReason: 'missing_origin' | 'missing_destination' | 'ambiguous_origin' | 'ambiguous_destination' | 'unclear_input' | null;
  clarificationPrompt: LocalizedText | null;
  originCandidates: Place[];
  destinationCandidates: Place[];
  confidenceNote: string | null;
  parserSource: 'deterministic' | 'optional_llm';
}

export interface RouteRecommendation extends DemoRoute {
  originName: string;
  destinationName: string;
  recommendedDepartureDemo: string | null;
  arrivalFitLabel: LocalizedText | null;
  spokenSummary: LocalizedText;
}

export interface FollowUpResponse {
  answer: string;
  language: LanguageCode;
  switchedLanguage: boolean;
  speakText: string;
  basedOnDemoRouteId: string;
  suggestedQuickReplies: string[];
}
