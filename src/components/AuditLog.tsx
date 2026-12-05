import { useState } from 'react';
import { AuditEntry } from '../types/emeth';

interface AuditLogProps {
  entries: AuditEntry[];
}

type LogFilter = 'All' | 'Safe' | 'Risky' | 'Blocked';

function getDecisionClass(decision: AuditEntry['decision']): string {
  switch (decision) {
    case 'Approved':
    case 'Auto-run':
      return 'text-emerald-400';
    case 'Pending':
      return 'text-sky-400';
    case 'Edited':
      return 'text-slate-200';
    case 'Blocked':
      return 'text-amber-400';
    case 'Refused':
    case 'Rejected':
      return 'text-rose-400';
  }
}

export function AuditLog({ entries }: AuditLogProps) {
  const [filter, setFilter] = useState<LogFilter>('All');

  const filtered = entries.filter((entry) => {
    if (filter === 'All') return true;
    if (filter === 'Blocked') return entry.decision === 'Blocked' || entry.decision === 'Refused';
    return entry.risk === filter;
  });

  return (
    <section
      aria-label="Audit Log"
      className="rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-3.5">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-lg font-semibold text-slate-100">Audit Log</h2>
          <span className="font-mono text-xs text-slate-400">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            {filter !== 'All' ? ` (${filtered.length} shown)` : ''}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0B0F15] p-1 border border-slate-800/80">
          {(['All', 'Safe', 'Risky', 'Blocked'] as LogFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-6 text-sm text-slate-400">
          {entries.length === 0
            ? 'No actions logged yet. Click Run demo or send a message to record every action, decision, and outcome.'
            : 'No audit log entries match the selected filter.'}
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[#0D121A] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium whitespace-nowrap">Time</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Action</th>
                <th className="py-2.5 px-3 font-medium min-w-[200px]">Details</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Risk</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Decision</th>
                <th className="py-2.5 px-3 font-medium min-w-[180px]">Reason</th>
                <th className="py-2.5 pl-3 pr-5 font-medium min-w-[180px]">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-900/40 align-top">
                  <td className="py-2.5 pl-5 pr-3 font-mono text-slate-400 whitespace-nowrap">
                    {entry.time}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-200 whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 leading-relaxed">{entry.details}</td>
                  <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                    <span className={entry.risk === 'Risky' ? 'text-amber-300' : 'text-slate-300'}>
                      {entry.risk}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                    <span className={getDecisionClass(entry.decision)}>{entry.decision}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 leading-relaxed">{entry.reason}</td>
                  <td className="py-2.5 pl-3 pr-5 text-slate-200 leading-relaxed">
                    {entry.result}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
