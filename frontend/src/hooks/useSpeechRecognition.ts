import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export interface UseSpeechRecognitionResult {
  isSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  finalTranscript: string;
  confidence: number | null;
  errorMessage: string | null;
  permissionDenied: boolean;
  languageUnavailable: boolean;
  startListening: (language: LanguageCode, onFinal?: (text: string, confidence: number | null) => void) => void;
  stopListening: () => void;
  clearError: () => void;
}

export function useSpeechRecognition(): UseSpeechRecognitionResult {
  const ctor = getSpeechRecognitionCtor();
  const isSupported = Boolean(ctor);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [languageUnavailable, setLanguageUnavailable] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const finalCallbackRef = useRef<((text: string, confidence: number | null) => void) | undefined>(undefined);
  const accumulatedFinalRef = useRef('');

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    setLanguageUnavailable(false);
  }, []);

  const startListening = useCallback(
    (language: LanguageCode, onFinal?: (text: string, conf: number | null) => void) => {
      const RecognitionCtor = getSpeechRecognitionCtor();
      if (!RecognitionCtor) {
        setErrorMessage(
          'Voice recognition is not supported in this browser. Please type your journey below (Chrome or Edge recommended for mic input).',
        );
        return;
      }

      recognitionRef.current?.abort();
      setErrorMessage(null);
      setLanguageUnavailable(false);
      setInterimTranscript('');
      setFinalTranscript('');
      setConfidence(null);
      accumulatedFinalRef.current = '';
      finalCallbackRef.current = onFinal;

      const langConfig = LANGUAGE_OPTIONS.find((l) => l.code === language);
      const recognition = new RecognitionCtor();
      recognition.lang = langConfig?.speechLocale ?? 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 3;

      let latestConfidence: number | null = null;
      let latestTranscript = '';

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalText += `${text} `;
            if (typeof result[0]?.confidence === 'number' && result[0].confidence > 0) {
              latestConfidence = result[0].confidence;
            }
          } else {
            interim += `${text} `;
          }
        }
        const trimmedFinal = finalText.trim();
        const trimmedInterim = interim.trim();
        if (trimmedFinal) {
          accumulatedFinalRef.current = trimmedFinal;
          latestTranscript = trimmedFinal;
          setFinalTranscript(trimmedFinal);
          setConfidence(latestConfidence);
        }
        if (trimmedInterim) {
          latestTranscript = trimmedInterim;
        }
        setInterimTranscript(trimmedInterim);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setPermissionDenied(true);
          setErrorMessage(
            'Microphone access was denied. Enable mic permission in your browser settings or type your journey below.',
          );
          return;
        }
        if (event.error === 'language-not-supported') {
          setLanguageUnavailable(true);
          setErrorMessage(
            `Speech recognition for ${langConfig?.label ?? language} is unavailable in this browser. Try switching to Tanglish/English or use the text input box.`,
          );
          return;
        }
        if (event.error === 'network') {
          setErrorMessage(
            'Network interruption blocked cloud speech recognition. Please check your internet connection or type your journey below.',
          );
          return;
        }
        if (event.error === 'no-speech') {
          setErrorMessage(
            'No speech was detected. Please tap the mic and speak clearly, or type your journey below.',
          );
          return;
        }
        if (event.error === 'audio-capture') {
          setErrorMessage('No working microphone was detected. Please use text input below.');
          return;
        }
        setErrorMessage(`Voice recognition stopped (${event.error}). You can edit or type your journey below.`);
      };

      recognition.onend = () => {
        setIsListening(false);
        const textToEmit = (accumulatedFinalRef.current || latestTranscript).trim();
        if (textToEmit && finalCallbackRef.current) {
          finalCallbackRef.current(textToEmit, latestConfidence);
          finalCallbackRef.current = undefined;
        }
      };

      try {
        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
      } catch {
        setIsListening(false);
        setErrorMessage('Could not start microphone capture. Please use the text box below.');
      }
    },
    [],
  );

  return {
    isSupported,
    isListening,
    interimTranscript,
    finalTranscript,
    confidence,
    errorMessage,
    permissionDenied,
    languageUnavailable,
    startListening,
    stopListening,
    clearError,
  };
}
