import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import type { LanguageCode } from './types.js';

const VOICE_MAP: Record<LanguageCode, { voice: string; rate: string }> = {
  ta: { voice: 'ta-IN-PallaviNeural', rate: '+0%' },
  tanglish: { voice: 'en-IN-NeerjaExpressiveNeural', rate: '+3%' },
  en: { voice: 'en-IN-NeerjaExpressiveNeural', rate: '+2%' },
  hi: { voice: 'hi-IN-SwaraNeural', rate: '+0%' },
  te: { voice: 'te-IN-ShrutiNeural', rate: '+0%' },
};

const MAX_CACHE_ENTRIES = 60;
const audioCache = new Map<string, Buffer>();

function prepareSpeechText(text: string, language: LanguageCode): string {
  let clean = text.trim();
  if (language === 'tanglish' || language === 'en') {
    clean = clean.replace(/\bBIT\b/g, 'B I T');
    clean = clean.replace(/\bGH\b/g, 'G H');
    clean = clean.replace(/\bLSS\b/g, 'L S S');
  }
  return clean;
}

export async function synthesizeNeuralSpeech(
  text: string,
  language: LanguageCode,
): Promise<Buffer> {
  const cleanText = prepareSpeechText(text, language);
  if (!cleanText) {
    throw new Error('Empty text for speech synthesis');
  }

  const cacheKey = `${language}:${cleanText}`;
  const cached = audioCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const { voice, rate } = VOICE_MAP[language] ?? VOICE_MAP.en;
  const tts = new MsEdgeTTS();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const synthesisPromise = (async () => {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(cleanText, { rate });
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  })();

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Neural TTS timeout'));
    }, 5500);
  });

  try {
    const audioBuffer = await Promise.race([synthesisPromise, timeoutPromise]);
    if (audioBuffer.length === 0) {
      throw new Error('Neural TTS returned empty audio');
    }

    if (audioCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = audioCache.keys().next().value;
      if (oldestKey) audioCache.delete(oldestKey);
    }
    audioCache.set(cacheKey, audioBuffer);
    return audioBuffer;
  } finally {
    if (timer) clearTimeout(timer);
    try {
      tts.close();
    } catch {
      // Ignore WebSocket close errors
    }
  }
}
