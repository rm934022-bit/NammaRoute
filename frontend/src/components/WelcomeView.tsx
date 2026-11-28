import { AlertCircle, LocateFixed, Mic, MicOff, Send, Sparkles, Volume2 } from 'lucide-react';
import { PRIMARY_GREETING, SAMPLE_UTTERANCES, UI_COPY } from '../i18n/translations';
import type { LanguageCode, Place } from '../types';

interface WelcomeViewProps {
  language: LanguageCode;
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  micSupported: boolean;
  permissionDenied: boolean;
  speechError: string | null;
  interimTranscript: string;
  textInput: string;
  onTextInputChange: (val: string) => void;
  onMicToggle: () => void;
  onSubmitText: (text: string, langOverride?: LanguageCode) => void;
  onUseLocation: () => void;
  locationLoading: boolean;
  detectedOrigin: Place | null;
  locationNote: string | null;
  onSpeakGreeting: () => void;
}

export function WelcomeView({
  language,
  isListening,
  isProcessing,
  isSpeaking,
  micSupported,
  permissionDenied,
  speechError,
  interimTranscript,
  textInput,
  onTextInputChange,
  onMicToggle,
  onSubmitText,
  onUseLocation,
  locationLoading,
  detectedOrigin,
  locationNote,
  onSpeakGreeting,
}: WelcomeViewProps) {
  const copy = UI_COPY[language];
  const micDisabled = !micSupported || permissionDenied;

  const statusBadge = isListening
    ? { label: copy.listening, cls: 'bg-leaf-100 text-leaf-700 border-leaf-600/20' }
    : isProcessing
      ? { label: copy.processing, cls: 'bg-navy-100 text-navy-900 border-navy-200' }
      : isSpeaking
        ? { label: copy.speaking, cls: 'bg-leaf-50 text-leaf-700 border-leaf-600/20' }
        : { label: copy.tapToSpeak, cls: 'bg-slate-100 text-slate-700 border-slate-200' };

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto max-w-xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-navy-100 bg-navy-50 px-3.5 py-1 text-xs font-semibold text-navy-800">
            <span>Public Infrastructure &amp; Civic Mobility</span>
          </div>

          <div className="flex items-start justify-center gap-2">
            <h1 className="text-2xl font-extrabold leading-snug text-navy-900 sm:text-3xl">
              “{PRIMARY_GREETING}”
            </h1>
            <button
              type="button"
              onClick={onSpeakGreeting}
              aria-label="Listen to greeting"
              title="Listen to greeting"
              className="mt-1 shrink-0 rounded-full border border-slate-200 p-2 text-navy-800 hover:bg-navy-50"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            {copy.subtitle}
          </p>

          {/* Primary Voice Control */}
          <div className="mt-7 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              {isListening && (
                <span className="mic-pulse-ring absolute inset-0 rounded-full bg-leaf-600/30" />
              )}
              <button
                type="button"
                onClick={onMicToggle}
                disabled={isProcessing}
                aria-label={isListening ? 'Stop listening' : 'Start speaking'}
                className={`relative z-10 flex h-28 w-28 items-center justify-center rounded-full shadow-lg transition-all focus:outline-none focus:ring-4 focus:ring-leaf-600/30 sm:h-32 sm:w-32 ${
                  isListening
                    ? 'bg-leaf-600 text-white hover:bg-leaf-700'
                    : micDisabled
                      ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      : 'bg-navy-900 text-white hover:bg-navy-800 active:scale-95'
                }`}
              >
                {micDisabled ? (
                  <MicOff className="h-11 w-11" />
                ) : (
                  <Mic className="h-12 w-12" />
                )}
              </button>
            </div>

            <div
              className={`mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold ${statusBadge.cls}`}
            >
              {isListening && (
                <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                  <span className="voice-bar w-1 h-full rounded-full bg-leaf-600" />
                  <span
                    className="voice-bar w-1 h-full rounded-full bg-leaf-600"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="voice-bar w-1 h-full rounded-full bg-leaf-600"
                    style={{ animationDelay: '0.3s' }}
                  />
                </span>
              )}
              <span>{statusBadge.label}</span>
            </div>

            {isListening && interimTranscript && (
              <div className="mt-4 w-full rounded-2xl border border-leaf-600/20 bg-leaf-50/70 px-4 py-3 text-sm font-medium text-navy-900">
                “{interimTranscript}”
              </div>
            )}
          </div>

          {/* Optional Current Location */}
          <div className="mt-6 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onUseLocation}
              disabled={locationLoading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-slate-100 disabled:opacity-60"
            >
              <LocateFixed className="h-4 w-4 text-leaf-600" />
              <span>{locationLoading ? 'Checking location...' : copy.useLocation}</span>
            </button>

            {detectedOrigin && locationNote && (
              <p className="max-w-md rounded-xl bg-leaf-50 px-3 py-2 text-xs font-medium text-leaf-700 ring-1 ring-leaf-600/20">
                {locationNote}
              </p>
            )}
            {!detectedOrigin && locationNote && (
              <p className="max-w-md rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-600/20">
                {locationNote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Speech Compatibility / Permission Fallback Alert */}
      {(speechError || !micSupported) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Voice input unavailable — text input ready</p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
              {speechError ||
                'Your browser does not support Web Speech Recognition. Use the text box or sample journeys below.'}
            </p>
          </div>
        </div>
      )}

      {/* Accessible Text Fallback */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (textInput.trim()) onSubmitText(textInput.trim());
        }}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <label htmlFor="journey-text-input" className="block text-xs font-bold uppercase tracking-wide text-slate-500">
          Text input (if mic is unavailable or noisy)
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="journey-text-input"
            type="text"
            value={textInput}
            onChange={(e) => onTextInputChange(e.target.value)}
            placeholder={copy.orTypePlaceholder}
            className="min-h-[48px] flex-1 rounded-xl border border-slate-300 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/20"
          />
          <button
            type="submit"
            disabled={isProcessing || !textInput.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{copy.findRoute}</span>
          </button>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-leaf-600" />
            <span>Try an example phrase:</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLE_UTTERANCES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  onTextInputChange(sample.text);
                  onSubmitText(sample.text, sample.language);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-navy-800 transition hover:border-navy-200 hover:bg-navy-50"
              >
                <span className="font-bold text-leaf-700">{sample.label}:</span>{' '}
                <span>“{sample.text}”</span>
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
