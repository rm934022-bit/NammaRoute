import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { dataset, findNearestDemoPlace, getPlaceById } from './dataset.js';
import { answerFollowUp } from './followup.js';
import { tryOptionalLlmParse } from './optionalLlm.js';
import { parseJourneyInput } from './parser.js';
import { findRoutes } from './routerEngine.js';
import { synthesizeNeuralSpeech } from './tts.js';
import type { LanguageCode, RouteRecommendation } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();

app.use(cors());
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'NammaRoute',
    isDemoData: true,
    optionalAiEnabled: Boolean(process.env.OPTIONAL_LLM_API_KEY?.trim()),
    region: dataset.metadata.region,
  });
});

app.get('/api/stops', (_req, res) => {
  res.json({
    metadata: dataset.metadata,
    places: dataset.places,
  });
});

app.post('/api/nearest-stop', (req, res) => {
  const lat = Number(req.body?.lat);
  const lng = Number(req.body?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    res.status(400).json({ error: 'Valid latitude and longitude are required.' });
    return;
  }
  const nearest = findNearestDemoPlace(lat, lng);
  res.json({
    place: nearest.place,
    distanceKm: nearest.distanceKm,
    isOutsideDemoCorridor: nearest.distanceKm > 80,
    demoNote:
      nearest.distanceKm > 80
        ? `Your GPS is ${nearest.distanceKm} km from our Tamil Nadu demo corridor; mapped to ${nearest.place.canonicalName} for demonstration.`
        : `Nearest demo stop: ${nearest.place.canonicalName} (~${nearest.distanceKm} km away).`,
  });
});

app.post('/api/parse', async (req, res) => {
  const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript : '';
  const language = (req.body?.language as LanguageCode | undefined) ?? 'tanglish';
  const fallbackOriginId = typeof req.body?.fallbackOriginId === 'string' ? req.body.fallbackOriginId : null;
  const speechConfidence =
    typeof req.body?.speechConfidence === 'number' ? req.body.speechConfidence : null;

  const parsed = await parseJourneyInput({
    transcript,
    language,
    fallbackOriginId,
    speechConfidence,
  });

  if (parsed.needsClarification && process.env.OPTIONAL_LLM_API_KEY?.trim()) {
    const llmResult = await tryOptionalLlmParse(transcript);
    if (llmResult?.originId && llmResult?.destinationId) {
      const origin = getPlaceById(llmResult.originId);
      const destination = getPlaceById(llmResult.destinationId);
      if (origin && destination && origin.id !== destination.id) {
        parsed.origin = origin;
        parsed.destination = destination;
        parsed.arrivalTime = parsed.arrivalTime ?? llmResult.arrivalTime;
        parsed.needsClarification = false;
        parsed.clarificationReason = null;
        parsed.clarificationPrompt = null;
        parsed.parserSource = 'optional_llm';
      }
    }
  }

  res.json(parsed);
});

app.post('/api/routes', (req, res) => {
  const originId = typeof req.body?.originId === 'string' ? req.body.originId : '';
  const destinationId = typeof req.body?.destinationId === 'string' ? req.body.destinationId : '';
  const arrivalMinutesFromMidnight =
    typeof req.body?.arrivalMinutesFromMidnight === 'number'
      ? req.body.arrivalMinutesFromMidnight
      : null;
  const language = (req.body?.language as LanguageCode | undefined) ?? 'tanglish';

  if (!originId || !destinationId) {
    res.status(400).json({ error: 'Both originId and destinationId are required.' });
    return;
  }

  const routes = findRoutes({
    originId,
    destinationId,
    arrivalMinutesFromMidnight,
    language,
  });

  res.json({
    metadata: dataset.metadata,
    origin: getPlaceById(originId),
    destination: getPlaceById(destinationId),
    routes,
  });
});

app.post('/api/followup', (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question : '';
  const language = (req.body?.language as LanguageCode | undefined) ?? 'tanglish';
  const route = req.body?.route as RouteRecommendation | undefined;

  if (!question.trim() || !route || !route.id) {
    res.status(400).json({ error: 'A question and selected route context are required.' });
    return;
  }

  const reply = answerFollowUp({
    question,
    language,
    route,
  });

  res.json(reply);
});

app.post('/api/tts', async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const language = (req.body?.language as LanguageCode | undefined) ?? 'tanglish';

  if (!text || text.length > 1000) {
    res.status(400).json({ error: 'Text must be between 1 and 1000 characters.' });
    return;
  }

  try {
    const audio = await synthesizeNeuralSpeech(text, language);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(audio);
  } catch (err) {
    res.status(503).json({
      error: err instanceof Error ? err.message : 'Neural TTS unavailable; use browser fallback.',
      fallbackToBrowserTts: true,
    });
  }
});

// Serve built frontend static assets in local production / Docker (skipped on Vercel CDN)
if (!process.env.VERCEL) {
  const frontendDistCandidates = [
    path.resolve(__dirname, '../../frontend/dist'),
    path.resolve(process.cwd(), 'frontend/dist'),
    path.resolve(process.cwd(), '../frontend/dist'),
  ];

  const frontendDist = frontendDistCandidates.find((p) => fs.existsSync(path.join(p, 'index.html')));

  if (frontendDist) {
    app.use(express.static(frontendDist));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        message: 'NammaRoute backend API is running. Build frontend with `npm run build` to serve UI on port 3000.',
      });
    });
  }
}

export default app;
