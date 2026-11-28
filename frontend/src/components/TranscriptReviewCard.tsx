import { AlertTriangle, HelpCircle, Mic, RefreshCw } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { LanguageCode, ParsedJourney, Place } from '../types';

interface TranscriptReviewCardProps {
  language: LanguageCode;
  transcript: string;
  onTranscriptChange: (value: string) => void;
  parsed: ParsedJourney | null;
  isListening: boolean;
  isProcessing: boolean;
  onReRecord: () => void;
  onReparse: () => void;
  onSelectCandidate: (place: Place, role: 'origin' | 'destination') => void;
}

export function TranscriptReviewCard({
  language,
  transcript,
  onTranscriptChange,
  parsed,
  isListening,
  isProcessing,
  onReRecord,
  onReparse,
  onSelectCandidate,
}: TranscriptReviewCardProps) {
  const copy = UI_COPY[language];

  const showClarification = Boolean(parsed?.needsClarification);
  const candidates =
    parsed?.clarificationReason === 'missing_origin' || parsed?.clarificationReason === 'ambiguous_origin'
      ? parsed.originCandidates
      : parsed?.destinationCandidates ?? [];
  const candidateRole: 'origin' | 'destination' =
    parsed?.clarificationReason === 'missing_origin' || parsed?.clarificationReason === 'ambiguous_origin'
      ? 'origin'
      : 'destination';

  return (
    <section className="space-y-4">
      {/* Recognised / Editable Transcript */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Recognised Speech / Journey Text
          </h2>
          <button
            type="button"
            onClick={onReRecord}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
          >
            <Mic className="h-3.5 w-3.5 text-leaf-600" />
            <span>{isListening ? 'Listening...' : 'Speak Again'}</span>
          </button>
        </div>

        {parsed?.confidenceNote && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{parsed.confidenceNote}</span>
          </div>
        )}

        <textarea
          rows={2}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          aria-label="Edit recognised transcript"
          className="mt-3 w-full rounded-2xl border border-slate-300 px-4 py-3 text-base font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/20"
        />

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onReparse}
            disabled={isProcessing || !transcript.trim()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isProcessing ? 'animate-spin' : ''}`} />
            <span>{copy.findRoute}</span>
          </button>
        </div>
      </div>

      {/* Clarification Card when destination or origin is ambiguous/missing */}
      {showClarification && parsed && (
        <div className="rounded-3xl border-2 border-navy-200 bg-navy-50/70 p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-extrabold text-navy-900">
                Clarification Needed
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-700">
                {parsed.clarificationPrompt?.[language] ?? parsed.clarificationPrompt?.en}
              </p>

              {parsed.origin && candidateRole === 'destination' && (
                <p className="mt-2 text-xs font-semibold text-leaf-700">
                  Detected origin: {parsed.origin.canonicalName}
                  {parsed.arrivalTime ? ` · Target: ${parsed.arrivalTime}` : ''}
                </p>
              )}

              {candidates.length > 0 && (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {candidates.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => onSelectCandidate(place, candidateRole)}
                      className="flex min-h-[52px] flex-col items-start justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-leaf-600 hover:bg-leaf-50"
                    >
                      <span className="text-sm font-bold text-navy-900">
                        {place.canonicalName}
                      </span>
                      <span className="text-xs text-slate-500">
                        Stop: {place.nearestBusStop}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
