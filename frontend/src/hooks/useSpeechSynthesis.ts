import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

export interface UseSpeechSynthesisResult {
  ttsSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  activeStepIndex: number | null;
  voiceWarning: string | null;
  speakText: (text: string, language: LanguageCode) => void;
  startGuidance: (steps: string[], language: LanguageCode, startAt?: number) => void;
  repeatCurrent: () => void;
  nextStep: () => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisResult {
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);

  const stepsRef = useRef<string[]>([]);
  const stepIdxRef = useRef<number>(0);
  const langRef = useRef<LanguageCode>('tanglish');
  const guidanceActiveRef = useRef(false);

  const pickVoice = useCallback((language: LanguageCode): { voice: SpeechSynthesisVoice | null; warning: string | null } => {
    if (!ttsSupported) return { voice: null, warning: null };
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
        warning: `No native ${langConfig?.label ?? language} TTS voice is installed on this device; reading with fallback voice while showing full ${langConfig?.nativeLabel} text on screen.`,
      };
    }

    return { voice: indianEnglish ?? anyEnglish ?? voices[0], warning: null };
  }, [ttsSupported]);

  const speakSingleUtterance = useCallback(
    (text: string, language: LanguageCode, onDone?: () => void) => {
      if (!ttsSupported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langConfig = LANGUAGE_OPTIONS.find((l) => l.code === language);
      const { voice, warning } = pickVoice(language);
      setVoiceWarning(warning);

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
    [pickVoice, ttsSupported],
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

      speakSingleUtterance(steps[index], langRef.current, () => {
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
      speakSingleUtterance(text, language);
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
    if (!ttsSupported) return;
    if (stepsRef.current.length > 0) {
      guidanceActiveRef.current = true;
      playStepAt(stepIdxRef.current);
    }
  }, [playStepAt, ttsSupported]);

  const nextStep = useCallback(() => {
    if (!ttsSupported || stepsRef.current.length === 0) return;
    const nextIdx = Math.min(stepIdxRef.current + 1, stepsRef.current.length - 1);
    guidanceActiveRef.current = true;
    playStepAt(nextIdx);
  }, [playStepAt, ttsSupported]);

  const pauseSpeech = useCallback(() => {
    if (!ttsSupported) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
  }, [ttsSupported]);

  const resumeSpeech = useCallback(() => {
    if (!ttsSupported) return;
    window.speechSynthesis.resume();
    setIsPaused(false);
  }, [ttsSupported]);

  const stopSpeech = useCallback(() => {
    guidanceActiveRef.current = false;
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveStepIndex(null);
  }, [ttsSupported]);

  useEffect(() => {
    if (!ttsSupported) return;
    // Trigger voice loading in browsers that populate voices asynchronously
    window.speechSynthesis.getVoices();
    return () => {
      guidanceActiveRef.current = false;
      window.speechSynthesis.cancel();
    };
  }, [ttsSupported]);

  return {
    ttsSupported,
    isSpeaking,
    isPaused,
    activeStepIndex,
    voiceWarning,
    speakText,
    startGuidance,
    repeatCurrent,
    nextStep,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
  };
}
