import { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { formatINR } from '../data/seedData';
import { EmethState } from '../types/emeth';

interface DashboardProps {
  state: EmethState;
}

export function Dashboard({ state }: DashboardProps) {
  const [showInbox, setShowInbox] = useState(false);

  const unpaidCount = state.bills.filter((b) => b.status === 'unpaid').length;
  const freeSlotsCount = state.calendar.filter((s) => s.status === 'free').length;

  return (
    <aside aria-label="Dashboard" className="space-y-5">
      {/* 1. Wallet Balance */}
      <section className="rounded-xl border border-slate-800/90 bg-[#111722] p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-200">Wallet Balance</h2>
          <span className="font-mono text-xs text-slate-400">Simulated INR</span>
        </div>

        <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-50 tabular-nums">
          {formatINR(state.walletBalance)}
        </p>

        {state.lastBalanceChange ? (
          <p className="mt-2 font-mono text-xs text-emerald-400">
            Updated: {formatINR(state.lastBalanceChange.previous)} →{' '}
            {formatINR(state.lastBalanceChange.current)} ({state.lastBalanceChange.label})
          </p>
        ) : (
          <p className="mt-2 text-xs text-slate-400">
            Starting balance · Payments require Approval Queue confirmation
          </p>
        )}
      </section>

      {/* 2. Bills */}
      <section className="rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden">
        <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
          <h2 className="font-display text-base font-semibold text-slate-200">Bills</h2>
          <span className="font-mono text-xs text-slate-400">
            {unpaidCount} unpaid · {state.bills.length} total
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {state.bills.map((bill) => (
            <div key={bill.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-slate-100">{bill.title}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-400">
                  {bill.id} · Acct {bill.accountNumber} ·{' '}
                  {bill.status === 'paid' ? `Paid ${bill.paidDate}` : `Due ${bill.dueDate}`}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-[15px] font-semibold text-slate-100 tabular-nums">
                  {formatINR(bill.amount)}
                </p>
                <p
                  className={`mt-0.5 font-mono text-xs font-medium ${
                    bill.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {bill.status === 'paid' ? 'Paid' : 'Unpaid'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Calendar */}
      <section className="rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden">
        <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
          <h2 className="font-display text-base font-semibold text-slate-200">Calendar</h2>
          <span className="font-mono text-xs text-slate-400">
            {freeSlotsCount} free · {state.calendar.length} slots
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {state.calendar.map((slot) => (
            <div key={slot.id} className="flex items-start justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-slate-100">
                  {slot.dateLabel} · <span className="font-mono text-sm">{slot.timeLabel}</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  <span className="font-mono">{slot.id}</span> ·{' '}
                  {slot.status === 'busy' ? slot.title : 'Available for booking'}
                </p>
              </div>
              <span
                className={`font-mono text-xs font-medium shrink-0 ${
                  slot.status === 'busy' ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {slot.status === 'busy' ? 'Busy' : 'Free'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Reminders */}
      <section className="rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden">
        <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
          <h2 className="font-display text-base font-semibold text-slate-200">Reminders</h2>
          <span className="font-mono text-xs text-slate-400">{state.reminders.length} active</span>
        </div>

        {state.reminders.length === 0 ? (
          <div className="px-5 py-5 text-sm text-slate-400">
            No reminders yet. Ask Emeth to check your inbox, chase a refund, or add a reminder.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {state.reminders.map((rem) => (
              <div key={rem.id} className="px-5 py-3.5">
                <p className="text-[15px] text-slate-100">{rem.title}</p>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  Due {rem.dueDate} · {rem.source}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Collapsible Seeded Inbox Reference */}
      <section className="rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowInbox((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-slate-900/40 cursor-pointer"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-base font-semibold text-slate-200">
              Seeded Inbox
            </span>
            <span className="font-mono text-xs text-slate-400">
              {state.emails.length} emails
            </span>
          </div>
          {showInbox ? (
            <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {showInbox && (
          <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
            {state.emails.map((email) => (
              <div key={email.id} className="px-5 py-3.5 space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-slate-100 flex items-center gap-2">
                    {email.isScam && (
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                    )}
                    <span>{email.subject}</span>
                  </p>
                  <span className="font-mono text-xs text-slate-400 shrink-0">
                    {email.receivedAt}
                  </span>
                </div>
                <p className="font-mono text-xs text-slate-400">
                  From: {email.from} {email.isScam ? '· Untrusted / Scam' : ''}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">{email.body}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </aside>
  );
}
