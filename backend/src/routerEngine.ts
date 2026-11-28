import { dataset, getPlaceById } from './dataset.js';
import type { DemoRoute, LanguageCode, LocalizedText, RouteRecommendation } from './types.js';

function parseDemoWindowToMinutes(timeStr: string): number | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  if (!match) return null;
  let hour = Number.parseInt(match[1], 10);
  const minute = Number.parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'AM' && hour === 12) hour = 0;
  if (period === 'PM' && hour !== 12) hour += 12;
  return hour * 60 + minute;
}

function pickRecommendedDeparture(
  route: DemoRoute,
  arrivalMinutes: number | null,
): { departure: string | null; arrivalFit: LocalizedText | null } {
  if (route.demoDepartureWindows.length === 0) {
    return { departure: null, arrivalFit: null };
  }

  if (arrivalMinutes === null) {
    return {
      departure: route.demoDepartureWindows[0],
      arrivalFit: {
        ta: `மாதிரி புறப்பாடு: ${route.demoDepartureWindows[0]} (நடைமுறையில் உறுதிப்படுத்தவும்)`,
        tanglish: `Sample demo bus: ${route.demoDepartureWindows[0]} (Bus stand la confirm pannunga)`,
        en: `Sample demo departure: ${route.demoDepartureWindows[0]} (verify live at stop)`,
        hi: `नमूना डेमो प्रस्थान: ${route.demoDepartureWindows[0]} (स्टॉप पर पुष्टि करें)`,
        te: `నమూనా డెమో బయలుదేరే సమయం: ${route.demoDepartureWindows[0]} (స్టాప్ వద్ద నిర్ధారించుకోండి)`,
      },
    };
  }

  const avgDuration = Math.round((route.durationMinutes.min + route.durationMinutes.max) / 2);
  const latestIdealDep = arrivalMinutes - avgDuration - 5;

  let chosen: string | null = null;
  for (const dep of route.demoDepartureWindows) {
    const depMins = parseDemoWindowToMinutes(dep);
    if (depMins !== null && depMins <= latestIdealDep) {
      chosen = dep;
    }
  }

  if (chosen) {
    return {
      departure: chosen,
      arrivalFit: {
        ta: `பரிந்துரைக்கப்பட்ட மாதிரி பேருந்து: ${chosen} — இலக்கு நேரத்திற்குள் சேர ஏற்றது (DEMO)`,
        tanglish: `Recommended demo departure: ${chosen} — Target time kulla reach aaga suitable (DEMO)`,
        en: `Suggested demo departure: ${chosen} — Fits your target arrival window (DEMO)`,
        hi: `सुझाया गया डेमो प्रस्थान: ${chosen} — आपके लक्षित समय के लिए उपयुक्त (DEMO)`,
        te: `సూచించిన డెమో బయలుదేరే సమయం: ${chosen} — మీ సమయానికి చేరుకోవడానికి అనుకూలం (DEMO)`,
      },
    };
  }

  const earliest = route.demoDepartureWindows[0];
  return {
    departure: earliest,
    arrivalFit: {
      ta: `கவனம்: இந்த இலக்கு நேரத்திற்கு மிக நெருக்கமான மாதிரி பேருந்து ${earliest} (DEMO)`,
      tanglish: `Note: Earliest demo departure ${earliest}; time tight ah irukalam (DEMO)`,
      en: `Note: Earliest demo departure is ${earliest}; plan extra buffer time (DEMO)`,
      hi: `नोट: सबसे पहली डेमो बस ${earliest} पर है; अतिरिक्त समय रखें (DEMO)`,
      te: `గమనిక: మొదటి డెమో బస్సు ${earliest} కు ఉంది; అదనపు సమయం ఉంచుకోండి (DEMO)`,
    },
  };
}

function buildSpokenSummary(route: DemoRoute, originName: string, destinationName: string): LocalizedText {
  const transferTa =
    route.transferPoints.length > 0
      ? `மாறும் இடம்: ${route.transferPoints.map((t) => t.stopName).join(', ')}. `
      : 'நேரடிப் பேருந்து, மாற்றம் இல்லை. ';
  const transferTanglish =
    route.transferPoints.length > 0
      ? `Transfer point: ${route.transferPoints.map((t) => t.stopName).join(', ')}. `
      : 'Direct bus, transfer illa. ';
  const transferEn =
    route.transferPoints.length > 0
      ? `Transfer at ${route.transferPoints.map((t) => t.stopName).join(', ')}. `
      : 'Direct bus with no transfers. ';
  const transferHi =
    route.transferPoints.length > 0
      ? `${route.transferPoints.map((t) => t.stopName).join(', ')} पर बस बदलें। `
      : 'सीधी बस है, कोई बदलाव नहीं। ';
  const transferTe =
    route.transferPoints.length > 0
      ? `${route.transferPoints.map((t) => t.stopName).join(', ')} వద్ద బస్సు మారాలి. `
      : 'నేరుగా బస్సు ఉంది, మార్పు లేదు. ';

  return {
    ta: `மாதிரி வழித்தடம்: ${originName} முதல் ${destinationName} வரை. புறப்படும் நிறுத்தம்: ${route.startingBusStop}. ${route.boardingInstructions.ta} ${transferTa}பயண நேரம் சுமார் ${route.durationMinutes.min} முதல் ${route.durationMinutes.max} நிமிடங்கள். ${route.walkingInstructions.ta}`,
    tanglish: `Demo route: ${originName} la irundhu ${destinationName} ku. Starting stop: ${route.startingBusStop}. ${route.boardingInstructions.tanglish} ${transferTanglish}Estimated time ${route.durationMinutes.min} to ${route.durationMinutes.max} minutes. ${route.walkingInstructions.tanglish}`,
    en: `Demo route from ${originName} to ${destinationName}. Start at ${route.startingBusStop}. ${route.boardingInstructions.en} ${transferEn}Estimated duration is ${route.durationMinutes.min} to ${route.durationMinutes.max} minutes. ${route.walkingInstructions.en}`,
    hi: `डेमो रूट: ${originName} से ${destinationName}। शुरुआती स्टॉप: ${route.startingBusStop}। ${route.boardingInstructions.hi} ${transferHi}अनुमानित समय ${route.durationMinutes.min} से ${route.durationMinutes.max} मिनट है। ${route.walkingInstructions.hi}`,
    te: `డెమో మార్గం: ${originName} నుండి ${destinationName} వరకు. ప్రారంభ స్టాప్: ${route.startingBusStop}. ${route.boardingInstructions.te} ${transferTe}అంచనా ప్రయాణ సమయం ${route.durationMinutes.min} నుండి ${route.durationMinutes.max} నిమిషాలు. ${route.walkingInstructions.te}`,
  };
}

function buildReverseSyntheticRoute(route: DemoRoute, originName: string, destinationName: string): DemoRoute {
  const flippedTitle: LocalizedText = {
    ta: `${originName} → ${destinationName} (திரும்பும் மாதிரி வழித்தடம்)`,
    tanglish: `${originName} → ${destinationName} (Return Demo Route)`,
    en: `${originName} → ${destinationName} (Return Corridor — Demo)`,
    hi: `${originName} → ${destinationName} (वापसी डेमो रूट)`,
    te: `${originName} → ${destinationName} (తిరుగు ప్రయాణ డెమో మార్గం)`,
  };
  return {
    ...route,
    id: `${route.id}-return`,
    originId: route.destinationId,
    destinationId: route.originId,
    routeTitle: flippedTitle,
    startingBusStop: route.alightingStop,
    alightingStop: getPlaceById(route.originId)?.nearestBusStop ?? originName,
    boardingInstructions: {
      ta: `${route.alightingStop} நிறுத்தத்தில் இருந்து ${originName} செல்லும் ${route.busNumbers.join(' / ')} பேருந்தில் ஏறவும்.`,
      tanglish: `${route.alightingStop} la irundhu ${originName} pora ${route.busNumbers.join(' / ')} bus la yerunga.`,
      en: `Wait on the opposite side at ${route.alightingStop} and board a ${route.busNumbers.join(' / ')} bus returning toward ${originName}.`,
      hi: `${route.alightingStop} के दूसरी तरफ से ${originName} की ओर जाने वाली ${route.busNumbers.join(' / ')} बस लें।`,
      te: `${route.alightingStop} వద్ద ఎదురుగా ఉన్న స్టాప్ నుండి ${originName} వైపు వెళ్లే ${route.busNumbers.join(' / ')} బస్సు ఎక్కండి.`,
    },
    walkingInstructions: {
      ta: `${originName} பேருந்து நிலையத்தில் இறங்கவும்.`,
      tanglish: `${originName} bus stand la irangunga.`,
      en: `Alight directly at ${getPlaceById(route.originId)?.nearestBusStop ?? originName}.`,
      hi: `${getPlaceById(route.originId)?.nearestBusStop ?? originName} पर उतरें।`,
      te: `${getPlaceById(route.originId)?.nearestBusStop ?? originName} వద్ద దిగండి.`,
    },
    steps: [
      {
        type: 'board',
        instruction: {
          ta: `${route.alightingStop} நிறுத்தத்தில் ${originName} பேருந்தில் ஏறவும்.`,
          tanglish: `${route.alightingStop} la ${originName} bus la yerunga.`,
          en: `Board the return bus towards ${originName} at ${route.alightingStop}.`,
          hi: `${route.alightingStop} से ${originName} के लिए वापसी बस में चढ़ें।`,
          te: `${route.alightingStop} వద్ద ${originName} వైపు వెళ్లే బస్సు ఎక్కండి.`,
        },
      },
      {
        type: 'alight',
        instruction: {
          ta: `சுமார் ${route.durationMinutes.min}–${route.durationMinutes.max} நிமிடத்தில் ${originName} நிறுத்தத்தில் இறங்கவும்.`,
          tanglish: `${route.durationMinutes.min}-${route.durationMinutes.max} mins la ${originName} la irangunga.`,
          en: `Get down at ${getPlaceById(route.originId)?.nearestBusStop ?? originName} after ${route.durationMinutes.min}–${route.durationMinutes.max} mins.`,
          hi: `${route.durationMinutes.min}–${route.durationMinutes.max} मिनट बाद ${originName} पर उतरें।`,
          te: `${route.durationMinutes.min}–${route.durationMinutes.max} నిమిషాల తర్వాత ${originName} వద్ద దిగండి.`,
        },
      },
    ],
  };
}

export function findRoutes(params: {
  originId: string;
  destinationId: string;
  arrivalMinutesFromMidnight?: number | null;
  language?: LanguageCode;
}): RouteRecommendation[] {
  const origin = getPlaceById(params.originId);
  const destination = getPlaceById(params.destinationId);

  if (!origin || !destination) {
    return [];
  }

  let matchedRoutes: DemoRoute[] = dataset.routes.filter(
    (r) => r.originId === params.originId && r.destinationId === params.destinationId,
  );

  // If only reverse direction exists in demo dataset, synthesize the reverse corridor clearly
  if (matchedRoutes.length === 0) {
    const reverseMatches = dataset.routes.filter(
      (r) => r.originId === params.destinationId && r.destinationId === params.originId,
    );
    matchedRoutes = reverseMatches.map((r) =>
      buildReverseSyntheticRoute(r, origin.canonicalName, destination.canonicalName),
    );
  }

  // If still none, attempt 1-hub connection via Sathyamangalam (central demo hub)
  if (matchedRoutes.length === 0 && params.originId !== 'sathyamangalam' && params.destinationId !== 'sathyamangalam') {
    const leg1 = dataset.routes.find((r) => r.originId === params.originId && r.destinationId === 'sathyamangalam')
      ?? dataset.routes.find((r) => r.originId === 'sathyamangalam' && r.destinationId === params.originId);
    const leg2 = dataset.routes.find((r) => r.originId === 'sathyamangalam' && r.destinationId === params.destinationId);

    if (leg1 && leg2) {
      const firstLeg = leg1.originId === params.originId ? leg1 : buildReverseSyntheticRoute(leg1, origin.canonicalName, 'Sathyamangalam');
      const combined: DemoRoute = {
        id: `${params.originId}-${params.destinationId}-via-sathy`,
        originId: params.originId,
        destinationId: params.destinationId,
        routeTitle: {
          ta: `${origin.canonicalName} → ${destination.canonicalName} (சத்தியமங்கலம் வழி 1 மாற்றம்)`,
          tanglish: `${origin.canonicalName} → ${destination.canonicalName} (1 Transfer via Sathyamangalam)`,
          en: `${origin.canonicalName} → ${destination.canonicalName} (1 Transfer via Sathyamangalam)`,
          hi: `${origin.canonicalName} → ${destination.canonicalName} (सत्यमंगलम के रास्ते 1 ट्रांसफर)`,
          te: `${origin.canonicalName} → ${destination.canonicalName} (సత్యమంగళం మీదుగా 1 బస్సు మార్పు)`,
        },
        startingBusStop: firstLeg.startingBusStop,
        alightingStop: leg2.alightingStop,
        busNumbers: [...firstLeg.busNumbers.slice(0, 1), ...leg2.busNumbers.slice(0, 1)],
        serviceType: 'Connected Corridor (Demo 1-Transfer)',
        boardingInstructions: firstLeg.boardingInstructions,
        transferPoints: [
          {
            stopName: 'Sathyamangalam Central Bus Stand',
            waitEstimateMinutes: '10–15 mins',
            instruction: leg2.boardingInstructions,
          },
        ],
        durationMinutes: {
          min: firstLeg.durationMinutes.min + leg2.durationMinutes.min + 10,
          max: firstLeg.durationMinutes.max + leg2.durationMinutes.max + 15,
        },
        demoFrequencyMinutes: leg2.demoFrequencyMinutes,
        demoDepartureWindows: firstLeg.demoDepartureWindows,
        demoFareEstimateInr: '₹25 – ₹55 combined (Demo estimate)',
        walkingInstructions: leg2.walkingInstructions,
        missedBusFallback: leg2.missedBusFallback,
        safetyNote: leg2.safetyNote,
        steps: [...firstLeg.steps, ...leg2.steps],
        isDemoData: true,
      };
      matchedRoutes = [combined];
    }
  }

  return matchedRoutes.map((route) => {
    const { departure, arrivalFit } = pickRecommendedDeparture(
      route,
      params.arrivalMinutesFromMidnight ?? null,
    );

    return {
      ...route,
      originName: origin.canonicalName,
      destinationName: destination.canonicalName,
      recommendedDepartureDemo: departure,
      arrivalFitLabel: arrivalFit,
      spokenSummary: buildSpokenSummary(route, origin.canonicalName, destination.canonicalName),
    };
  });
}
