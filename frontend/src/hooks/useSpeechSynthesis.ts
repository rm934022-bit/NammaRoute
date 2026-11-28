import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

export interface UseSpeechSynthesisResult {
  ttsSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  activeStepIndex: number | null;
  voiceWarning: string | null;
  voiceMode: 'neural' | 'browser' | null;
  speakText: (text: string, language: LanguageCode) => void;
  startGuidance: (steps: string[], language: LanguageCode, startAt?: number) => void;
  repeatCurrent: () => void;
  nextStep: () => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
}

const neuralAudioCache = new Map<string, string>();

async function fetchNeuralAudioUrl(text: string, language: LanguageCode): Promise<string> {
  const key = `${language}:${text}`;
  const cached = neuralAudioCache.get(key);
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ text, language }),
    });
    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    neuralAudioCache.set(key, url);
    return url;
  } finally {
    clearTimeout(timeout);
  }
}

export function useSpeechSynthesis(): UseSpeechSynthesisResult {
  const browserTtsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const audioSupported = typeof window !== 'undefined' && typeof Audio !== 'undefined';
  const ttsSupported = audioSupported || browserTtsSupported;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [voiceMode, setVoiceMode] = useState<'neural' | 'browser' | null>(null);

  const stepsRef = useRef<string[]>([]);
  const stepIdxRef = useRef<number>(0);
  const langRef = useRef<LanguageCode>('tanglish');
  const guidanceActiveRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackSessionRef = useRef(0);

  const stopActiveAudio = useCallback(() => {
    playbackSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (browserTtsSupported) {
      window.speechSynthesis.cancel();
    }
  }, [browserTtsSupported]);

  const pickBrowserVoice = useCallback(
    (language: LanguageCode): { voice: SpeechSynthesisVoice | null; warning: string | null } => {
      if (!browserTtsSupported) return { voice: null, warning: null };
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return { voice: null, warning: null };

      const langConfig = LANGUAGE_OPTIONS.find((l) => l.code === language);
      const targetLocale = langConfig?.ttsLocale ?? 'en-IN';
      const langPrefix = targetLocale.split('-')[0].toLowerCase();

      const exact = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
      if (exact) return { voice: exact, warning: null };

      const sameLang = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (sameLang) return { voice: sameLang, warning: null };

      const indianEnglish = voices.find((v) => v.lang.toLowerCase() === 'en-in');
      const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));

      if (language === 'ta' || language === 'hi' || language === 'te') {
        return {
          voice: indianEnglish ?? anyEnglish ?? voices[0],
          warning: `Neural voice offline and no native ${langConfig?.label ?? language} voice is installed on this device; reading with device fallback voice.`,
        };
      }

      return { voice: indianEnglish ?? anyEnglish ?? voices[0], warning: null };
    },
    [browserTtsSupported],
  );

  const speakWithBrowserFallback = useCallback(
    (text: string, language: LanguageCode, onDone?: () => void) => {
      if (!browserTtsSupported) {
        setIsSpeaking(false);
        setIsPaused(false);
        guidanceActiveRef.current = false;
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langConfig = LANGUAGE_OPTIONS.find((l) => l.code === language);
      const { voice, warning } = pickBrowserVoice(language);
      setVoiceWarning(warning);
      setVoiceMode('browser');

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = langConfig?.ttsLocale ?? 'en-IN';
      }
      utterance.rate = 0.96;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      utterance.onend = () => {
        if (onDone) {
          onDone();
        } else {
          setIsSpeaking(false);
          setIsPaused(false);
        }
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        guidanceActiveRef.current = false;
      };

      window.speechSynthesis.speak(utterance);
    },
    [browserTtsSupported, pickBrowserVoice],
  );

  const speakSingleUtterance = useCallback(
    async (text: string, language: LanguageCode, onDone?: () => void) => {
      stopActiveAudio();
      const sessionId = playbackSessionRef.current;
      setIsSpeaking(true);
      setIsPaused(false);
      setVoiceWarning(null);

      try {
        const audioUrl = await fetchNeuralAudioUrl(text, language);
        if (playbackSessionRef.current !== sessionId) return;

        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        setVoiceMode('neural');

        audio.onended = () => {
          if (playbackSessionRef.current !== sessionId) return;
          audioRef.current = null;
          if (onDone) {
            onDone();
          } else {
            setIsSpeaking(false);
            setIsPaused(false);
          }
        };
        audio.onerror = () => {
          if (playbackSessionRef.current !== sessionId) return;
          audioRef.current = null;
          speakWithBrowserFallback(text, language, onDone);
        };

        await audio.play();
      } catch {
        if (playbackSessionRef.current !== sessionId) return;
        speakWithBrowserFallback(text, language, onDone);
      }
    },
    [speakWithBrowserFallback, stopActiveAudio],
  );

  const playStepAt = useCallback(
    (index: number) => {
      const steps = stepsRef.current;
      if (!guidanceActiveRef.current || index < 0 || index >= steps.length) {
        guidanceActiveRef.current = false;
        setIsSpeaking(false);
        setIsPaused(false);
        setActiveStepIndex(null);
        return;
      }

      stepIdxRef.current = index;
      setActiveStepIndex(index);

      // Prefetch next step audio quietly so step transitions are seamless
      if (index + 1 < steps.length) {
        void fetchNeuralAudioUrl(steps[index + 1], langRef.current).catch(() => {});
      }

      void speakSingleUtterance(steps[index], langRef.current, () => {
        if (guidanceActiveRef.current && stepIdxRef.current + 1 < stepsRef.current.length) {
          playStepAt(stepIdxRef.current + 1);
        } else {
          guidanceActiveRef.current = false;
          setIsSpeaking(false);
          setIsPaused(false);
        }
      });
    },
    [speakSingleUtterance],
  );

  const speakText = useCallback(
    (text: string, language: LanguageCode) => {
      guidanceActiveRef.current = false;
      setActiveStepIndex(null);
      void speakSingleUtterance(text, language);
    },
    [speakSingleUtterance],
  );

  const startGuidance = useCallback(
    (steps: string[], language: LanguageCode, startAt = 0) => {
      if (!ttsSupported || steps.length === 0) return;
      stepsRef.current = steps;
      langRef.current = language;
      guidanceActiveRef.current = true;
      playStepAt(startAt);
    },
    [playStepAt, ttsSupported],
  );

  const repeatCurrent = useCallback(() => {
    if (!ttsSupported || stepsRef.current.length === 0) return;
    guidanceActiveRef.current = true;
    playStepAt(stepIdxRef.current);
  }, [playStepAt, ttsSupported]);

  const nextStep = useCallback(() => {
    if (!ttsSupported || stepsRef.current.length === 0) return;
    const nextIdx = Math.min(stepIdxRef.current + 1, stepsRef.current.length - 1);
    guidanceActiveRef.current = true;
    playStepAt(nextIdx);
  }, [playStepAt, ttsSupported]);

  const pauseSpeech = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPaused(true);
      return;
    }
    if (browserTtsSupported) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [browserTtsSupported]);

  const resumeSpeech = useCallback(() => {
    if (audioRef.current) {
      void audioRef.current.play();
      setIsPaused(false);
      return;
    }
    if (browserTtsSupported) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [browserTtsSupported]);

  const stopSpeech = useCallback(() => {
    guidanceActiveRef.current = false;
    stopActiveAudio();
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveStepIndex(null);
  }, [stopActiveAudio]);

  useEffect(() => {
    if (browserTtsSupported) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      guidanceActiveRef.current = false;
      stopActiveAudio();
    };
  }, [browserTtsSupported, stopActiveAudio]);

  return {
    ttsSupported,
    isSpeaking,
    isPaused,
    activeStepIndex,
    voiceWarning,
    voiceMode,
    speakText,
    startGuidance,
    repeatCurrent,
    nextStep,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
  };
}
