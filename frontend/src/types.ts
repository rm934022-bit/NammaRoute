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

export interface RouteRecommendation {
  id: string;
  originId: string;
  destinationId: string;
  originName: string;
  destinationName: string;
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
  recommendedDepartureDemo: string | null;
  arrivalFitLabel: LocalizedText | null;
  spokenSummary: LocalizedText;
  isDemoData: true;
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
  clarificationReason:
    | 'missing_origin'
    | 'missing_destination'
    | 'ambiguous_origin'
    | 'ambiguous_destination'
    | 'unclear_input'
    | null;
  clarificationPrompt: LocalizedText | null;
  originCandidates: Place[];
  destinationCandidates: Place[];
  confidenceNote: string | null;
  parserSource: 'deterministic' | 'optional_llm';
}

export interface FollowUpResponse {
  answer: string;
  language: LanguageCode;
  switchedLanguage: boolean;
  speakText: string;
  basedOnDemoRouteId: string;
  suggestedQuickReplies: string[];
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
}
