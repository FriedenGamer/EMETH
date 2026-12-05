import { Play } from 'lucide-react';

interface HeaderProps {
  onRunDemo: () => void;
  isDemoTyping: boolean;
}

export function Header({ onRunDemo, isDemoTyping }: HeaderProps) {
  return (
    <header className="border-b border-slate-800/90 bg-[#0D121A]">
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-6 px-6 py-3.5">
        <div className="flex items-center gap-4 min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            Emeth
          </h1>
          <span className="border border-slate-700/90 bg-slate-900/80 px-2.5 py-1 text-xs font-medium tracking-wide text-slate-300 rounded whitespace-nowrap shrink-0">
            SIMULATION — no real actions
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRunDemo}
            disabled={isDemoTyping}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Run demo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
