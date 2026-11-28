import { ArrowRight, CheckCircle2, Clock, Edit3, MapPin } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../i18n/translations';
import type { LanguageCode, Place } from '../types';

interface ConfirmJourneyCardProps {
  language: LanguageCode;
  origin: Place;
  destination: Place;
  arrivalTime: string | null;
  places: Place[];
  isLoadingRoutes: boolean;
  onConfirm: () => void;
  onUpdateFields: (origin: Place, destination: Place, arrivalTime: string | null) => void;
  onEditTranscript: () => void;
}

export function ConfirmJourneyCard({
  language,
  origin,
  destination,
  arrivalTime,
  places,
  isLoadingRoutes,
  onConfirm,
  onUpdateFields,
  onEditTranscript,
}: ConfirmJourneyCardProps) {
  const copy = UI_COPY[language];
  const [editingFields, setEditingFields] = useState(false);
  const [selectedOriginId, setSelectedOriginId] = useState(origin.id);
  const [selectedDestId, setSelectedDestId] = useState(destination.id);
  const [customArrival, setCustomArrival] = useState(arrivalTime ?? '');

  const handleSaveInlineEdit = () => {
    const newOrigin = places.find((p) => p.id === selectedOriginId) ?? origin;
    const newDest = places.find((p) => p.id === selectedDestId) ?? destination;
    onUpdateFields(newOrigin, newDest, customArrival.trim() || null);
    setEditingFields(false);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-leaf-50 px-3 py-1 text-xs font-bold text-leaf-700 ring-1 ring-leaf-600/20">
          Step 3 · Confirm Journey
        </span>
        <button
          type="button"
          onClick={onEditTranscript}
          className="text-xs font-semibold text-navy-800 underline underline-offset-2 hover:text-navy-900"
        >
          Edit voice text
        </button>
      </div>

      {!editingFields ? (
        <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-navy-800" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {copy.fromLabel}
              </p>
              <p className="text-lg font-extrabold text-navy-900">{origin.canonicalName}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 border-t border-slate-200/80 pt-3">
            <ArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-leaf-600" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {copy.toLabel}
              </p>
              <p className="text-lg font-extrabold text-navy-900">{destination.canonicalName}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 border-t border-slate-200/80 pt-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-navy-600" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {copy.arrivalLabel}
              </p>
              <p className="text-base font-bold text-navy-900">
                {arrivalTime || copy.flexibleArrival}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-3 rounded-2xl border border-navy-200 bg-navy-50/40 p-4">
          <div>
            <label className="block text-xs font-bold text-slate-600">{copy.fromLabel}</label>
            <select
              value={selectedOriginId}
              onChange={(e) => setSelectedOriginId(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-navy-900"
            >
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.canonicalName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">{copy.toLabel}</label>
            <select
              value={selectedDestId}
              onChange={(e) => setSelectedDestId(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-navy-900"
            >
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.canonicalName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">{copy.arrivalLabel}</label>
            <input
              type="text"
              value={customArrival}
              onChange={(e) => setCustomArrival(e.target.value)}
              placeholder="e.g. Before 9:00 AM"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-navy-900"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleSaveInlineEdit}
              className="min-h-[44px] flex-1 rounded-xl bg-navy-900 px-4 text-sm font-bold text-white"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditingFields(false)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!editingFields && (
        <div className="mt-6">
          <p className="text-center text-base font-bold text-navy-900">
            {copy.confirmQuestion}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setEditingFields(true)}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-bold text-navy-900 transition hover:bg-slate-50"
            >
              <Edit3 className="h-4 w-4" />
              <span>{copy.editBtn}</span>
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoadingRoutes || origin.id === destination.id}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-leaf-600 px-4 text-base font-bold text-white shadow-sm transition hover:bg-leaf-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>{isLoadingRoutes ? 'Loading...' : copy.confirmBtn}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
