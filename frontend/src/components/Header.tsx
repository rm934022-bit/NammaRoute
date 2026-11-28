import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface HeaderProps {
  language: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onResetHome: () => void;
  showReset: boolean;
  resetLabel: string;
}

export function Header({
  language,
  onSelectLanguage,
  onResetHome,
  showReset,
  resetLabel,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onResetHome}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm">
              <svg
                viewBox="0 0 32 32"
                className="h-6 w-6"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7 10C7 7.79086 8.79086 6 11 6H21C23.2091 6 25 7.79086 25 10V19C25 21.2091 23.2091 23 21 23H11C8.79086 23 7 21.2091 7 19V10Z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                <path d="M7 15H25" stroke="currentColor" strokeWidth="2" />
                <circle cx="11.5" cy="19" r="1.5" fill="#4ADE80" />
                <circle cx="20.5" cy="19" r="1.5" fill="#4ADE80" />
                <path
                  d="M12 26.5C13.8 25.5 18.2 25.5 20 26.5"
                  stroke="#4ADE80"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-navy-900">
                  NammaRoute
                </span>
                <span className="rounded-full bg-leaf-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-leaf-700 ring-1 ring-leaf-600/20">
                  Demo Data
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500">
                Voice-First Public Transport Assistant
              </p>
            </div>
          </button>

          {showReset && (
            <button
              type="button"
              onClick={onResetHome}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50 sm:hidden"
            >
              {resetLabel}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <nav aria-label="Language selector" className="flex flex-wrap gap-1.5">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onSelectLanguage(opt.code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              );
            })}
          </nav>

          {showReset && (
            <button
              type="button"
              onClick={onResetHome}
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50 sm:inline-flex"
            >
              {resetLabel}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
