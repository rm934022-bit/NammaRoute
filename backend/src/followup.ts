import type { FollowUpResponse, LanguageCode, RouteRecommendation } from './types.js';

function detectLanguageSwitchRequest(question: string): LanguageCode | null {
  const q = question.toLowerCase();
  if (/tamil\s*(la|le|il|mein|lo)?\s*(sollunga|pesunga|sollu|answer|speak|tell|explain)|தமிழில்|தமிழ்ல/.test(q)) {
    return 'ta';
  }
  if (/tanglish/.test(q)) {
    return 'tanglish';
  }
  if (/english\s*(la|le|il|mein|lo)?\s*(sollunga|pesunga|speak|tell|explain)|in english/.test(q)) {
    return 'en';
  }
  if (/hindi\s*(la|mein|me|lo)?\s*(bolo|sollunga|batao|speak|tell)|हिंदी में/.test(q)) {
    return 'hi';
  }
  if (/telugu\s*(la|lo)?\s*(cheppandi|sollunga|speak|tell)|తెలుగులో/.test(q)) {
    return 'te';
  }
  return null;
}

function quickRepliesFor(lang: LanguageCode): string[] {
  switch (lang) {
    case 'ta':
      return [
        'எவ்வளவு நேரம் ஆகும்?',
        'பஸ் மிஸ் ஆனா என்ன பண்றது?',
        'எங்கே இறங்கணும்?',
        'எந்த பிளாட்பாரத்தில் ஏறணும்?',
      ];
    case 'hi':
      return [
        'कितना समय लगेगा?',
        'बस छूट जाए तो क्या करें?',
        'कहाँ उतरना है?',
        'Tamil la sollunga.',
      ];
    case 'te':
      return [
        'ఎంత సమయం పడుతుంది?',
        'బస్సు మిస్ అయితే ఏం చేయాలి?',
        'ఎక్కడ దిగాలి?',
        'Tamil la sollunga.',
      ];
    case 'en':
      return [
        'How long will it take?',
        'What if I miss the bus?',
        'Where should I get down?',
        'Tamil la sollunga.',
      ];
    case 'tanglish':
    default:
      return [
        'How long will it take?',
        'Bus miss aana enna panradhu?',
        'Where should I get down?',
        'Tamil la sollunga.',
      ];
  }
}

export function answerFollowUp(params: {
  question: string;
  language: LanguageCode;
  route: RouteRecommendation;
}): FollowUpResponse {
  const { question, route } = params;
  const q = question.trim().toLowerCase();

  const switchedTo = detectLanguageSwitchRequest(q);
  const effectiveLang: LanguageCode = switchedTo ?? params.language;
  const switchedLanguage = switchedTo !== null && switchedTo !== params.language;

  if (switchedTo) {
    const answer = route.spokenSummary[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // 1. Duration ("How long will it take?", "evlo neram", "time", "duration", "எவ்வளவு நேரம்")
  if (/how long|duration|time|evlo\s*neram|evalavu\s*neram|நேரம்|कितना समय|ఎంత సమయం/.test(q)) {
    const { min, max } = route.durationMinutes;
    const answers: Record<LanguageCode, string> = {
      ta: `மாதிரி தரவு அடிப்படையில் பேருந்து பயணம் சுமார் ${min} முதல் ${max} நிமிடங்கள் ஆகும். (${route.walkingInstructions.ta})`,
      tanglish: `Demo data padi bus travel ${min} to ${max} minutes aagum. Adhukku apparam: ${route.walkingInstructions.tanglish}`,
      en: `Based on demo data, this journey takes approximately ${min} to ${max} minutes by bus. ${route.walkingInstructions.en}`,
      hi: `डेमो डेटा के अनुसार बस यात्रा में लगभग ${min} से ${max} मिनट लगेंगे। ${route.walkingInstructions.hi}`,
      te: `డెమో డేటా ప్రకారం బస్సు ప్రయాణానికి సుమారు ${min} నుండి ${max} నిమిషాలు పడుతుంది. ${route.walkingInstructions.te}`,
    };
    const answer = answers[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage: false,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // 2. Missed bus ("Bus miss aana enna panradhu?", "miss", "next bus", "தவறினால்", "மிஸ்")
  if (/miss|late|next bus|alternative|தவற|மிஸ்|छूट|మిస్/.test(q)) {
    const answer = route.missedBusFallback[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage: false,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // 3. Where to get down ("Where should I get down?", "enga iranganum", "alight", "எங்கே இறங்கணும்")
  if (/get down|alight|stop|drop|irang|இறங்க|कहाँ उतरना|ఎక్కడ దిగాలి/.test(q)) {
    const answers: Record<LanguageCode, string> = {
      ta: `நீங்கள் "${route.alightingStop}" நிறுத்தத்தில் இறங்க வேண்டும். ${route.walkingInstructions.ta}`,
      tanglish: `Neenga "${route.alightingStop}" stop la iranganum. ${route.walkingInstructions.tanglish}`,
      en: `You should get down at "${route.alightingStop}". ${route.walkingInstructions.en}`,
      hi: `आपको "${route.alightingStop}" स्टॉप पर उतरना है। ${route.walkingInstructions.hi}`,
      te: `మీరు "${route.alightingStop}" స్టాప్ వద్ద దిగాలి. ${route.walkingInstructions.te}`,
    };
    const answer = answers[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage: false,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // 4. Boarding / Platform / Which bus
  if (/board|platform|which bus|bus number|எந்த பஸ்|எங்கே ஏற|பிளாட்பாரம்|कहाँ से|ఏ బస్సు/.test(q)) {
    const answers: Record<LanguageCode, string> = {
      ta: `தொடங்கும் இடம்: ${route.startingBusStop}. பேருந்து எண் (மாதிரி): ${route.busNumbers.join(', ')}. ${route.boardingInstructions.ta}`,
      tanglish: `Starting stop: ${route.startingBusStop}. Bus numbers (Demo): ${route.busNumbers.join(', ')}. ${route.boardingInstructions.tanglish}`,
      en: `Start at ${route.startingBusStop}. Demo bus services: ${route.busNumbers.join(', ')}. ${route.boardingInstructions.en}`,
      hi: `शुरुआती स्टॉप: ${route.startingBusStop}। डेमो बस: ${route.busNumbers.join(', ')}। ${route.boardingInstructions.hi}`,
      te: `ప్రారంభ స్టాప్: ${route.startingBusStop}. డెమో బస్సులు: ${route.busNumbers.join(', ')}. ${route.boardingInstructions.te}`,
    };
    const answer = answers[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage: false,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // 5. Fare / Ticket price
  if (/fare|ticket|cost|price|money|rupees|கட்டணம்|டிக்கெட்|காசு|किराया|టికెట్/.test(q)) {
    const answers: Record<LanguageCode, string> = {
      ta: `மாதிரி பயணக் கட்டணம்: ${route.demoFareEstimateInr}. நேரடி டிக்கெட் கட்டணம் நடத்துநரிடம் உறுதிப்படுத்தவும்.`,
      tanglish: `Demo ticket cost estimate: ${route.demoFareEstimateInr}. Exact ticket rate bus la conductor kitta theriyum.`,
      en: `Illustrative demo fare estimate: ${route.demoFareEstimateInr}. Exact ticket fares vary by service type (Ordinary vs Express).`,
      hi: `अनुमानित डेमो किराया: ${route.demoFareEstimateInr}। सटीक किराया बस कंडक्टर से जानें।`,
      te: `అంచనా డెమో టికెట్ ధర: ${route.demoFareEstimateInr}. ఖచ్చితమైన ధర కండక్టర్ వద్ద తెలుసుకోండి.`,
    };
    const answer = answers[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage: false,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // 6. Live tracking / real-time availability (explicitly refuse inventing live info)
  if (/live|gps|track|where is the bus|right now|crowd|seat|இப்போது|நிகழ்நேர/.test(q)) {
    const answers: Record<LanguageCode, string> = {
      ta: 'மன்னிக்கவும், இந்த டெமோ பதிப்பில் நேரடி பேருந்து GPS கண்காணிப்பு அல்லது இருக்கை விவரம் இல்லை. பேருந்து நிலைய விசாரணை மையத்தில் நேரத்தை உறுதிப்படுத்தவும்.',
      tanglish: 'Sorry, indha demo version la live GPS tracking or seat availability illa. Bus stand enquiry counter la live timing check pannunga.',
      en: 'Live bus GPS tracking and real-time seat availability are not connected in this demo prototype. All schedules shown are DEMO DATA; please check with the bus stand enquiry counter.',
      hi: 'क्षमा करें, इस डेमो प्रोटोटाइप में लाइव बस GPS ट्रैकिंग या सीट उपलब्धता नहीं है। कृपया बस स्टैंड पर वास्तविक समय की पुष्टि करें।',
      te: 'క్షమించండి, ఈ డెమో ప్రోటోటైప్‌లో లైవ్ బస్సు GPS ట్రాకింగ్ లేదా సీట్ల వివరాలు అందుబాటులో లేవు. దయచేసి బస్ స్టాండ్ ఎంక్వైరీ వద్ద నిర్ధారించుకోండి.',
    };
    const answer = answers[effectiveLang];
    return {
      answer,
      language: effectiveLang,
      switchedLanguage: false,
      speakText: answer,
      basedOnDemoRouteId: route.id,
      suggestedQuickReplies: quickRepliesFor(effectiveLang),
    };
  }

  // Default: grounded summary from selected demo route
  const fallbackAnswers: Record<LanguageCode, string> = {
    ta: `நீங்கள் தேர்ந்தெடுத்த மாதிரி வழித்தடத் தகவல்: ${route.spokenSummary.ta}`,
    tanglish: `Selected demo route details: ${route.spokenSummary.tanglish}`,
    en: `Based on your selected demo route: ${route.spokenSummary.en}`,
    hi: `आपके चुने हुए डेमो रूट के आधार पर: ${route.spokenSummary.hi}`,
    te: `మీరు ఎంచుకున్న డెమో మార్గం ప్రకారం: ${route.spokenSummary.te}`,
  };
  const answer = fallbackAnswers[effectiveLang];
  return {
    answer,
    language: effectiveLang,
    switchedLanguage: false,
    speakText: answer,
    basedOnDemoRouteId: route.id,
    suggestedQuickReplies: quickRepliesFor(effectiveLang),
  };
}
