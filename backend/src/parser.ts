import { dataset, getPlaceById } from './dataset.js';
import type { LanguageCode, LocalizedText, ParsedJourney, Place } from './types.js';

interface MatchedMention {
  place: Place;
  index: number;
  score: number;
  matchedTerm: string;
}

const PHONETIC_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bb\s*\.?\s*i\s*\.?\s*t\b/gi, 'bit'],
  [/\bpannari\b/gi, 'bannari'],
  [/\bbanari\b/gi, 'bannari'],
  [/\bsathiyamangalam\b/gi, 'sathyamangalam'],
  [/\bsathyam\b/gi, 'sathyamangalam'],
  [/\bsathi\b/gi, 'sathy'],
  [/\bsaty\b/gi, 'sathy'],
  [/\bkobi\b/gi, 'gobi'],
  [/\berod\b/gi, 'erode'],
  [/\birod\b/gi, 'erode'],
  [/சத்தியமங்கலத்திலிருந்து/g, 'சத்தியமங்கலம் இருந்து'],
  [/சத்தியமங்கலத்தில்/g, 'சத்தியமங்கலம்'],
  [/சத்தியிலிருந்து/g, 'சத்தி இருந்து'],
  [/கோபியிலிருந்து/g, 'கோபி இருந்து'],
  [/ஈரோட்டிலிருந்து/g, 'ஈரோடு இருந்து'],
  [/பண்ணாரியிலிருந்து/g, 'பண்ணாரி இருந்து'],
  [/கல்லூரிக்கு/g, 'கல்லூரி'],
  [/மருத்துவமனைக்கு/g, 'மருத்துவமனை'],
  [/ஆஸ்பத்திரிக்கு/g, 'ஆஸ்பத்திரி'],
  [/கோவிலுக்கு/g, 'கோவில்'],
];

const GENERIC_CATEGORY_TERMS: Array<{ category: Place['category']; patterns: RegExp[] }> = [
  {
    category: 'college',
    patterns: [/\bcollege\b/i, /\bkalloori\b/i, /கல்லூரி/, /कॉलेज/, /కాలేజీ/],
  },
  {
    category: 'hospital',
    patterns: [/\bhospital\b/i, /\baspathiri\b/i, /\bgh\b/i, /மருத்துவமனை/, /ஆஸ்பத்திரி/, /अस्पताल/, /ఆసుపత్రి/],
  },
  {
    category: 'temple',
    patterns: [/\btemple\b/i, /\bkovil\b/i, /\bkoil\b/i, /கோவில்/, /मंदिर/, /గుడి/, /ఆలయం/],
  },
];

function normalizeInput(raw: string): string {
  let text = raw.trim().replace(/\s+/g, ' ');
  for (const [pattern, replacement] of PHONETIC_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }
  return text;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findPlaceMentions(normalizedText: string): MatchedMention[] {
  const lower = normalizedText.toLowerCase();
  const mentions: MatchedMention[] = [];

  for (const place of dataset.places) {
    const terms = [
      ...place.aliases,
      ...place.tamilNames,
      ...(place.hindiNames ?? []),
      ...(place.teluguNames ?? []),
      place.canonicalName.toLowerCase(),
    ];

    let bestForPlace: MatchedMention | null = null;
    for (const term of terms) {
      const cleanTerm = term.trim().toLowerCase();
      if (!cleanTerm) continue;

      const isAscii = /^[a-z0-9\s.-]+$/i.test(cleanTerm);
      const regex = isAscii
        ? new RegExp(`(?:^|\\b)${escapeRegExp(cleanTerm)}(?:\\b|$)`, 'i')
        : new RegExp(escapeRegExp(cleanTerm), 'i');

      const match = regex.exec(lower);
      if (match) {
        const score = cleanTerm.length + (cleanTerm === place.canonicalName.toLowerCase() ? 10 : 0);
        if (!bestForPlace || score > bestForPlace.score) {
          bestForPlace = {
            place,
            index: match.index,
            score,
            matchedTerm: term,
          };
        }
      }
    }

    if (bestForPlace) {
      mentions.push(bestForPlace);
    }
  }

  return mentions.sort((a, b) => a.index - b.index);
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function fuzzyMatchPlaces(normalizedText: string, existingIds: Set<string>): MatchedMention[] {
  const tokens = normalizedText
    .toLowerCase()
    .split(/[\s,.;!?]+/)
    .filter((t) => t.length >= 4);

  const fuzzyMatches: MatchedMention[] = [];
  for (const token of tokens) {
    if (['from', 'before', 'need', 'reach', 'irundhu', 'poganum', 'kulla', 'bus', 'want'].includes(token)) {
      continue;
    }
    for (const place of dataset.places) {
      if (existingIds.has(place.id)) continue;
      for (const alias of place.aliases) {
        const cleanAlias = alias.toLowerCase();
        if (cleanAlias.includes(' ') || cleanAlias.length < 4) continue;
        const dist = levenshtein(token, cleanAlias);
        const maxDist = cleanAlias.length >= 8 ? 2 : 1;
        if (dist <= maxDist) {
          const idx = normalizedText.toLowerCase().indexOf(token);
          fuzzyMatches.push({
            place,
            index: idx >= 0 ? idx : 0,
            score: cleanAlias.length - dist,
            matchedTerm: `${token}~${alias}`,
          });
          existingIds.add(place.id);
          break;
        }
      }
    }
  }
  return fuzzyMatches;
}

function extractArrivalTime(rawText: string): { label: string | null; minutes: number | null } {
  const text = rawText.toLowerCase();

  // Matches: "9 AM", "9:30 am", "before 10 AM", "9 மணிக்கு", "10:15 pm", "9 kulla"
  const timeRegex =
    /(?:before|by|within|around|at|kulla|munnaadi|munnadi|से पहले|లోపు|க்குள்|முன்)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|mani|மணி|बजे|గంటలకు)?(?:\s*(kulla|munnaadi|munnadi|before|க்குள்|முன்|से पहले|లోపు))?/gi;

  let match: RegExpExecArray | null;
  while ((match = timeRegex.exec(text)) !== null) {
    const full = match[0].trim();
    const hourNum = Number.parseInt(match[1], 10);
    const minNum = match[2] ? Number.parseInt(match[2], 10) : 0;
    const periodRaw = match[3]?.replace(/\./g, '').toLowerCase() ?? '';
    const suffixCue = match[4]?.toLowerCase() ?? '';

    const hasTimeContext =
      Boolean(periodRaw) ||
      Boolean(suffixCue) ||
      /before|by|kulla|க்குள்|से पहले|లోపు|reach|poganum/.test(full);

    if (!hasTimeContext || hourNum < 1 || hourNum > 23 || minNum > 59) {
      continue;
    }

    let hour24 = hourNum;
    let displayPeriod = '';
    if (periodRaw === 'am') {
      hour24 = hourNum === 12 ? 0 : hourNum;
      displayPeriod = 'AM';
    } else if (periodRaw === 'pm') {
      hour24 = hourNum === 12 ? 12 : hourNum + 12;
      displayPeriod = 'PM';
    } else if (hourNum <= 12) {
      // Heuristic for Indian daytime commuter trips when AM/PM omitted (e.g. "9 kulla" / "10 மணி")
      const isEvening = /evening|night|மாலை|இரவு|शाम|రాత్రి/.test(text);
      if (isEvening && hourNum < 12) {
        hour24 = hourNum + 12;
        displayPeriod = 'PM';
      } else if (hourNum >= 5 && hourNum <= 11) {
        displayPeriod = 'AM';
      } else {
        hour24 = hourNum < 5 ? hourNum + 12 : hourNum;
        displayPeriod = hour24 >= 12 ? 'PM' : 'AM';
      }
    }

    const displayHour = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const paddedMin = minNum.toString().padStart(2, '0');
    const isBeforeCue = /before|by|kulla|munnaadi|munnadi|க்குள்|முன்|से पहले|లోపు/.test(text);
    const prefix = isBeforeCue ? 'Before ' : 'Around ';

    return {
      label: `${prefix}${displayHour}:${paddedMin} ${displayPeriod}`,
      minutes: hour24 * 60 + minNum,
    };
  }

  return { label: null, minutes: null };
}

function detectGenericCategories(normalizedText: string): Place['category'][] {
  const found: Place['category'][] = [];
  for (const entry of GENERIC_CATEGORY_TERMS) {
    if (entry.patterns.some((pat) => pat.test(normalizedText))) {
      found.push(entry.category);
    }
  }
  return found;
}

function assignOriginAndDestination(
  mentions: MatchedMention[],
  normalizedText: string,
  fallbackOriginId?: string | null,
): { origin: Place | null; destination: Place | null } {
  const lower = normalizedText.toLowerCase();

  if (mentions.length >= 2) {
    // Check explicit "to <dest> from <origin>" reversed phrasing in English
    const fromIdx = lower.search(/\bfrom\b/);
    const toIdx = lower.search(/\bto\b/);
    if (fromIdx >= 0 && toIdx >= 0 && toIdx < fromIdx) {
      const afterFrom = mentions.find((m) => m.index > fromIdx);
      const afterTo = mentions.find((m) => m.index > toIdx && m.index < fromIdx);
      if (afterFrom && afterTo) {
        return { origin: afterFrom.place, destination: afterTo.place };
      }
    }
    return { origin: mentions[0].place, destination: mentions[1].place };
  }

  if (mentions.length === 1) {
    const only = mentions[0];
    const afterPlace = lower.slice(only.index + only.matchedTerm.length);
    const beforePlace = lower.slice(0, only.index);

    const looksLikeOrigin =
      /^\s*(?:la\s+irundhu|irundhu|lerundhu|இருந்து|से|నుండి)/i.test(afterPlace) ||
      /(?:\bfrom\b|இருந்து|से|నుండి)\s*$/i.test(beforePlace);

    if (looksLikeOrigin) {
      return { origin: only.place, destination: null };
    }

    const looksLikeDest =
      /^\s*(?:ku|kku|poganum|pokanum|pokkanum|reach|போகணும்|போக|जाना|వెళ్ళాలి)/i.test(afterPlace) ||
      /(?:\bto\b|\breach\b|\bgo\b)\s*$/i.test(beforePlace);

    if (looksLikeDest) {
      return { origin: getPlaceById(fallbackOriginId), destination: only.place };
    }

    return { origin: getPlaceById(fallbackOriginId), destination: only.place };
  }

  return { origin: getPlaceById(fallbackOriginId), destination: null };
}

function buildClarificationPrompt(
  reason: ParsedJourney['clarificationReason'],
  origin: Place | null,
  candidates: Place[],
): LocalizedText {
  const names = candidates.map((c) => c.canonicalName).join(' / ');
  if (reason === 'ambiguous_destination') {
    return {
      ta: origin
        ? `${origin.canonicalName}-இலிருந்து எந்த இடத்திற்குச் செல்ல வேண்டும்? (${names})`
        : `நீங்கள் எந்த இடத்திற்குச் செல்ல வேண்டும்? (${names})`,
      tanglish: origin
        ? `${origin.canonicalName} la irundhu endha idathuku poganum? (${names})`
        : `Neenga endha idathuku poganum? (${names})`,
      en: origin
        ? `Which specific place from ${origin.canonicalName} would you like to reach? Please choose one:`
        : 'Which specific destination would you like to reach? Please select one:',
      hi: origin
        ? `${origin.canonicalName} से आप किस स्थान पर जाना चाहते हैं? कृपया चुनें:`
        : 'आप किस स्थान पर जाना चाहते हैं? कृपया एक विकल्प चुनें:',
      te: origin
        ? `${origin.canonicalName} నుండి మీరు ఏ ప్రదేశానికి వెళ్లాలనుకుంటున్నారు? దయచేసి ఎంచుకోండి:`
        : 'మీరు ఏ నిర్దిష్ట ప్రదేశానికి వెళ్లాలనుకుంటున్నారు? దయచేసి ఎంచుకోండి:',
    };
  }
  if (reason === 'missing_origin') {
    return {
      ta: 'நீங்கள் எங்கிருந்து புறப்படுகிறீர்கள்? தொடங்கும் இடத்தைத் தேர்ந்தெடுக்கவும் அல்லது பேசவும்.',
      tanglish: 'Neenga enga irundhu kilambureenga? Starting stop sollunga.',
      en: 'Where are you starting your journey from? Please speak, type, or pick a starting point.',
      hi: 'आप अपनी यात्रा कहाँ से शुरू कर रहे हैं? कृपया शुरुआती स्थान बताएं या चुनें।',
      te: 'మీరు ఎక్కడి నుండి బయలుదేరుతున్నారు? ప్రారంభ స్థలాన్ని చెప్పండి లేదా ఎంచుకోండి.',
    };
  }
  return {
    ta: 'மன்னிக்கவும், நீங்கள் எங்கிருந்து எங்கே செல்ல வேண்டும் என்று தெளிவாகப் புரியவில்லை. தயவுசெய்து மீண்டும் சொல்லவும் அல்லது பட்டியலில் இருந்து தேர்ந்தெடுக்கவும்.',
    tanglish: 'Sorry, enga irundhu enga poganum nu clear ah puriyala. Thirumba sollunga alladhu select pannunga.',
    en: 'I could not clearly identify both your starting stop and destination. Please clarify or pick from the demo stops below.',
    hi: 'माफ़ कीजिए, शुरुआती स्थान और गंतव्य स्पष्ट नहीं हो पाए। कृपया दोबारा बताएं या नीचे से चुनें।',
    te: 'క్షమించండి, ప్రారంభ స్థలం మరియు గమ్యస్థానం స్పష్టంగా అర్థం కాలేదు. దయచేసి మళ్లీ చెప్పండి లేదా క్రింది వాటి నుండి ఎంచుకోండి.',
  };
}

export async function parseJourneyInput(params: {
  transcript: string;
  language?: LanguageCode;
  fallbackOriginId?: string | null;
  speechConfidence?: number | null;
}): Promise<ParsedJourney> {
  const rawTranscript = params.transcript.trim();
  const language: LanguageCode = params.language ?? 'tanglish';
  const normalizedText = normalizeInput(rawTranscript);

  if (!rawTranscript) {
    return {
      rawTranscript,
      normalizedText,
      language,
      origin: getPlaceById(params.fallbackOriginId),
      destination: null,
      arrivalTime: null,
      arrivalMinutesFromMidnight: null,
      needsClarification: true,
      clarificationReason: 'unclear_input',
      clarificationPrompt: buildClarificationPrompt('unclear_input', null, []),
      originCandidates: dataset.places.filter((p) => p.category === 'town' || p.category === 'transit_hub'),
      destinationCandidates: dataset.places,
      confidenceNote: null,
      parserSource: 'deterministic',
    };
  }

  const exactMentions = findPlaceMentions(normalizedText);
  const existingIds = new Set(exactMentions.map((m) => m.place.id));
  const fuzzyMentions = fuzzyMatchPlaces(normalizedText, existingIds);
  const allMentions = [...exactMentions, ...fuzzyMentions].sort((a, b) => a.index - b.index);

  const { origin, destination } = assignOriginAndDestination(
    allMentions,
    normalizedText,
    params.fallbackOriginId,
  );
  const arrival = extractArrivalTime(rawTranscript);

  const confidenceNote =
    typeof params.speechConfidence === 'number' && params.speechConfidence > 0 && params.speechConfidence < 0.65
      ? 'Low voice confidence detected (background noise or unclear pronunciation). Please verify the transcript below.'
      : null;

  // Check if destination was generic (e.g. "college" or "hospital") without resolving to a specific place
  const genericCategories = detectGenericCategories(normalizedText);
  let destinationCandidates: Place[] = [];
  let originCandidates: Place[] = [];
  let needsClarification = false;
  let clarificationReason: ParsedJourney['clarificationReason'] = null;

  if (!destination) {
    if (genericCategories.length > 0) {
      const cat = genericCategories[0];
      destinationCandidates = dataset.places.filter((p) => p.category === cat && p.id !== origin?.id);
      needsClarification = true;
      clarificationReason = 'ambiguous_destination';
    } else {
      destinationCandidates = dataset.places.filter((p) => p.id !== origin?.id);
      needsClarification = true;
      clarificationReason = origin ? 'missing_destination' : 'unclear_input';
    }
  } else if (!origin) {
    originCandidates = dataset.places.filter((p) => p.id !== destination.id);
    needsClarification = true;
    clarificationReason = 'missing_origin';
  } else if (origin.id === destination.id) {
    destinationCandidates = dataset.places.filter((p) => p.id !== origin.id);
    needsClarification = true;
    clarificationReason = 'ambiguous_destination';
  }

  const clarificationPrompt = needsClarification
    ? buildClarificationPrompt(
        clarificationReason,
        origin,
        destinationCandidates.length > 0 ? destinationCandidates : originCandidates,
      )
    : null;

  return {
    rawTranscript,
    normalizedText,
    language,
    origin,
    destination,
    arrivalTime: arrival.label,
    arrivalMinutesFromMidnight: arrival.minutes,
    needsClarification,
    clarificationReason,
    clarificationPrompt,
    originCandidates,
    destinationCandidates,
    confidenceNote,
    parserSource: 'deterministic',
  };
}
