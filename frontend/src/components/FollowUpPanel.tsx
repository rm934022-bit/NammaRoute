import { MessageSquare, Mic, MicOff, Send, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../i18n/translations';
import type { ChatTurn, LanguageCode } from '../types';

interface FollowUpPanelProps {
  language: LanguageCode;
  turns: ChatTurn[];
  quickReplies: string[];
  isAsking: boolean;
  isListening: boolean;
  micSupported: boolean;
  onAskQuestion: (question: string) => void;
  onMicAsk: () => void;
  onSpeakAnswer: (text: string, lang: LanguageCode) => void;
}

export function FollowUpPanel({
  language,
  turns,
  quickReplies,
  isAsking,
  isListening,
  micSupported,
  onAskQuestion,
  onMicAsk,
  onSpeakAnswer,
}: FollowUpPanelProps) {
  const copy = UI_COPY[language];
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isAsking) return;
    onAskQuestion(question.trim());
    setQuestion('');
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white">
          <MessageSquare className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-navy-900">{copy.followUpTitle}</h2>
          <p className="text-xs text-slate-500">
            Answers are grounded strictly in your selected demo route.
          </p>
        </div>
      </div>

      {/* Quick Follow-Up Suggestions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {quickReplies.map((pill) => (
          <button
            key={pill}
            type="button"
            disabled={isAsking}
            onClick={() => onAskQuestion(pill)}
            className="rounded-full border border-navy-200 bg-navy-50/70 px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-navy-100 disabled:opacity-50"
          >
            {pill}
          </button>
        ))}
      </div>

      {/* Conversation History */}
      {turns.length > 0 && (
        <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`rounded-2xl px-4 py-3 text-sm ${
                turn.role === 'user'
                  ? 'ml-8 bg-navy-900 text-white'
                  : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="leading-relaxed">{turn.text}</p>
                {turn.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => onSpeakAnswer(turn.text, turn.language)}
                    aria-label="Read answer aloud"
                    className="shrink-0 rounded-lg p-1.5 text-navy-800 hover:bg-slate-200"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Voice + Text Follow-up Bar */}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onMicAsk}
          disabled={!micSupported || isAsking}
          aria-label="Ask follow-up by voice"
          title={micSupported ? 'Ask by voice' : 'Mic unavailable'}
          className={`flex min-h-[48px] w-12 shrink-0 items-center justify-center rounded-xl transition ${
            isListening
              ? 'bg-leaf-600 text-white'
              : 'border border-slate-300 bg-slate-50 text-navy-900 hover:bg-slate-100 disabled:opacity-40'
          }`}
        >
          {micSupported ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
        </button>

        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={copy.followUpPlaceholder}
          className="min-h-[48px] flex-1 rounded-xl border border-slate-300 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/20"
        />

        <button
          type="submit"
          disabled={isAsking || !question.trim()}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-navy-900 px-4 text-white transition hover:bg-navy-800 disabled:opacity-50"
          aria-label="Send question"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
