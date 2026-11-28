import {
  AlertCircle,
  Bus,
  Clock,
  Footprints,
  Info,
  MapPin,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { LanguageCode, RouteRecommendation } from '../types';

interface RouteResultsViewProps {
  language: LanguageCode;
  routes: RouteRecommendation[];
  selectedRouteId: string;
  onSelectRoute: (route: RouteRecommendation) => void;
  ttsSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  activeStepIndex: number | null;
  voiceWarning: string | null;
  voiceMode: 'neural' | 'browser' | null;
  onStartVoiceGuidance: (route: RouteRecommendation) => void;
  onRepeat: () => void;
  onNextStep: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export function RouteResultsView({
  language,
  routes,
  selectedRouteId,
  onSelectRoute,
  ttsSupported,
  isSpeaking,
  isPaused,
  activeStepIndex,
  voiceWarning,
  voiceMode,
  onStartVoiceGuidance,
  onRepeat,
  onNextStep,
  onPause,
  onResume,
  onStop,
}: RouteResultsViewProps) {
  const copy = UI_COPY[language];
  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0];

  if (routes.length === 0) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center">
        <p className="text-base font-bold text-amber-950">
          No demo route found between these two stops yet.
        </p>
        <p className="mt-1 text-sm text-amber-900">
          Try routes connected to Sathyamangalam, BIT, Gobichettipalayam, or Erode in this hackathon demo dataset.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      {/* DEMO DATA Disclaimer Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-navy-200 bg-navy-50 px-4 py-3 text-xs font-semibold text-navy-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-800" />
        <span>{copy.demoBanner}</span>
      </div>

      {/* Step 5: Spoken Directions Control Bar */}
      {selectedRoute && (
        <div className="rounded-3xl border border-leaf-600/25 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  isSpeaking
                    ? 'bg-leaf-600 text-white'
                    : 'bg-navy-900 text-white'
                }`}
              >
                <Volume2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-navy-900">
                  {isSpeaking
                    ? isPaused
                      ? 'Voice Guidance Paused'
                      : `${copy.speaking} ${
                          activeStepIndex !== null
                            ? `(Step ${activeStepIndex + 1}/${selectedRoute.steps.length})`
                            : ''
                        }`
                    : 'Spoken Turn-by-Turn Directions'}
                </p>
                <p className="text-xs text-slate-500">
                  Selected: {selectedRoute.routeTitle[language]}
                  {voiceMode === 'neural' && ' · Fluent Neural Voice'}
                  {voiceMode === 'browser' && ' · Device Fallback Voice'}
                </p>
              </div>
            </div>

            {!isSpeaking ? (
              <button
                type="button"
                disabled={!ttsSupported}
                onClick={() => onStartVoiceGuidance(selectedRoute)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-leaf-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-leaf-700 disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                <span>{copy.startVoiceGuidance}</span>
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onRepeat}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-navy-900 hover:bg-slate-100"
                >
                  <Repeat className="h-3.5 w-3.5" />
                  <span>{copy.repeatBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onNextStep}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-navy-900 hover:bg-slate-100"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  <span>{copy.nextStepBtn}</span>
                </button>
                {isPaused ? (
                  <button
                    type="button"
                    onClick={onResume}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-leaf-600 px-3 text-xs font-bold text-white hover:bg-leaf-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{copy.resumeBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onPause}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-bold text-white hover:bg-amber-600"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    <span>{copy.pauseBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onStop}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-navy-900 px-3 text-xs font-bold text-white hover:bg-navy-800"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>{copy.stopBtn}</span>
                </button>
              </div>
            )}
          </div>

          {!ttsSupported && (
            <p className="mt-2 text-xs text-amber-800">
              Text-to-speech is unavailable in this browser; follow the step-by-step instructions below.
            </p>
          )}

          {voiceWarning && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>{voiceWarning}</span>
            </div>
          )}
        </div>
      )}

      {/* Route Option Cards */}
      <div className="space-y-4">
        {routes.map((route, idx) => {
          const isSelected = route.id === selectedRoute?.id;
          return (
            <article
              key={route.id}
              onClick={() => onSelectRoute(route)}
              className={`cursor-pointer rounded-3xl border-2 bg-white p-5 shadow-sm transition sm:p-6 ${
                isSelected
                  ? 'border-navy-900 ring-2 ring-navy-900/10'
                  : 'border-slate-200 hover:border-navy-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {idx === 0 ? 'Recommended' : `Option ${idx + 1}`}
                    </span>
                    <span className="rounded-full bg-leaf-50 px-2.5 py-0.5 text-[11px] font-bold text-leaf-700 ring-1 ring-leaf-600/20">
                      DEMO DATA
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {route.serviceType}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-extrabold text-navy-900">
                    {route.routeTitle[language]}
                  </h3>
                </div>

                <div className="rounded-2xl bg-slate-100 px-3.5 py-2 text-right">
                  <div className="flex items-center justify-end gap-1 text-xs font-bold text-navy-900">
                    <Clock className="h-3.5 w-3.5 text-leaf-600" />
                    <span>
                      {route.durationMinutes.min}–{route.durationMinutes.max} mins
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-500">
                    {route.demoFareEstimateInr}
                  </p>
                </div>
              </div>

              {route.arrivalFitLabel && (
                <div className="mt-3 rounded-xl bg-leaf-50 px-3.5 py-2 text-xs font-bold text-leaf-700">
                  {route.arrivalFitLabel[language]}
                </div>
              )}

              {/* Required Structured Fields */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-navy-800" />
                    <span>Starting Bus Stop</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-navy-900">
                    {route.startingBusStop}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <Bus className="h-3.5 w-3.5 text-leaf-600" />
                    <span>Destination &amp; Alighting Stop</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-navy-900">
                    {route.destinationName} ({route.alightingStop})
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2.5 text-sm">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Boarding Instructions (Buses: {route.busNumbers.join(', ')})
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-800">
                    {route.boardingInstructions[language]}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <RotateCcw className="h-3.5 w-3.5 text-navy-700" />
                    <span>Transfer Points</span>
                  </div>
                  {route.transferPoints.length === 0 ? (
                    <p className="mt-1 font-semibold text-leaf-700">
                      None — Direct bus route (no transfer required).
                    </p>
                  ) : (
                    <ul className="mt-1 space-y-1.5">
                      {route.transferPoints.map((tp) => (
                        <li key={tp.stopName} className="text-slate-800">
                          <span className="font-bold text-navy-900">{tp.stopName}</span>{' '}
                          <span className="text-xs text-slate-500">
                            (Demo wait: {tp.waitEstimateMinutes})
                          </span>
                          <p className="text-xs text-slate-700">{tp.instruction[language]}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <Footprints className="h-3.5 w-3.5 text-leaf-600" />
                    <span>Walking Instructions</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-800">
                    {route.walkingInstructions[language]}
                  </p>
                </div>
              </div>

              {/* Step-by-Step List (Highlighted during TTS) */}
              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Step-by-Step Journey
                </p>
                <ol className="mt-2 space-y-2">
                  {route.steps.map((step, stepIdx) => {
                    const isStepActive = isSelected && activeStepIndex === stepIdx;
                    return (
                      <li
                        key={`${route.id}-step-${stepIdx}`}
                        className={`flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                          isStepActive
                            ? 'bg-leaf-100 font-semibold text-navy-900 ring-1 ring-leaf-600/30'
                            : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isStepActive
                              ? 'bg-leaf-600 text-white'
                              : 'bg-navy-900 text-white'
                          }`}
                        >
                          {stepIdx + 1}
                        </span>
                        <span>{step.instruction[language]}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
