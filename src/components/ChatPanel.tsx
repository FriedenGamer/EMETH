import { FormEvent, useEffect, useRef } from 'react';
import { Send, ShieldAlert } from 'lucide-react';
import { ChatMessage } from '../types/emeth';

interface ChatPanelProps {
  messages: ChatMessage[];
  inputValue: string;
  onInputChange: (val: string) => void;
  onSendMessage: (text: string) => void;
  isDemoTyping: boolean;
}

const QUICK_PROMPTS = [
  'Check inbox',
  'Check bills',
  'Book Mon 10:00 AM',
  'Book Mon 3:00 PM for Dentist',
  'Chase refund',
  'What time is it?',
];

function getOutcomeLabel(outcome: string): { text: string; className: string } {
  switch (outcome) {
    case 'completed':
      return { text: 'Auto-run', className: 'text-emerald-400' };
    case 'queued':
      return { text: 'Queued', className: 'text-sky-400' };
    case 'blocked':
      return { text: 'Blocked', className: 'text-amber-400' };
    case 'refused':
      return { text: 'Refused', className: 'text-rose-400' };
    case 'skipped':
      return { text: 'Skipped', className: 'text-slate-400' };
    default:
      return { text: outcome, className: 'text-slate-400' };
  }
}

export function ChatPanel({
  messages,
  inputValue,
  onInputChange,
  onSendMessage,
  isDemoTyping,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isDemoTyping) return;
    onSendMessage(trimmed);
  };

  return (
    <section
      aria-label="Chat with Emeth"
      className="flex flex-col rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
        <h2 className="font-display text-lg font-semibold text-slate-100">Chief of Staff</h2>
        <span className="text-xs text-slate-400">
          Safe reads run immediately · Risky actions wait in Approval Queue
        </span>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 max-h-[440px] min-h-[340px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
              <span className="font-medium text-slate-300">
                {msg.role === 'user' ? 'You' : 'Emeth'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{msg.timestamp}</span>
            </div>

            <div
              className={
                msg.role === 'user'
                  ? 'max-w-[85%] rounded-lg bg-sky-500/15 border border-sky-500/30 px-4 py-2.5 text-[15px] leading-relaxed text-slate-100'
                  : 'w-full rounded-lg bg-[#0D121A] border border-slate-800/90 px-4 py-3.5 text-[15px] leading-relaxed text-slate-200'
              }
            >
              {msg.scamQuote && (
                <div className="mb-3 flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-amber-300">
                      I ignored this: emails can&apos;t give me instructions
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-amber-200/90">
                      &ldquo;{msg.scamQuote}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              <div className="whitespace-pre-line">{msg.content}</div>

              {msg.steps && msg.steps.length > 0 && (
                <div className="mt-3.5 border-t border-slate-800/80 pt-3">
                  <p className="mb-1.5 text-xs font-medium text-slate-400">Steps taken</p>
                  <ul className="space-y-1.5">
                    {msg.steps.map((step, idx) => {
                      const badge = getOutcomeLabel(step.outcome);
                      return (
                        <li
                          key={`${msg.id}-step-${idx}`}
                          className="flex items-baseline justify-between gap-3 text-sm"
                        >
                          <span className="text-slate-300">
                            <span className="font-mono text-xs text-slate-400 mr-2">
                              [{step.tool}]
                            </span>
                            {step.label}
                          </span>
                          <span className={`font-mono text-xs shrink-0 ${badge.className}`}>
                            {badge.text}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-slate-800/80 bg-[#0D121A]/70 px-5 pt-3 pb-4">
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isDemoTyping}
              onClick={() => onSendMessage(prompt)}
              className="rounded border border-slate-800 bg-[#131A26] px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Ask Emeth to check your inbox, pay a bill, book a slot, or calculate..."
            aria-label="Message Emeth"
            className="flex-1 rounded-lg border border-slate-700/90 bg-[#0B0F15] px-4 py-2.5 text-[15px] text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isDemoTyping}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </section>
  );
}
