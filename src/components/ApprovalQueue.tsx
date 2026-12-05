import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { formatINR } from '../data/seedData';
import {
  ApprovalArgs,
  ApprovalItem,
  BookAppointmentArgs,
  CalendarSlot,
  FillFormArgs,
  PayBillArgs,
  SaveEmailDraftArgs,
} from '../types/emeth';

interface ApprovalQueueProps {
  items: ApprovalItem[];
  calendarSlots: CalendarSlot[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (id: string, newArgs: ApprovalArgs) => void;
}

function getStatusDisplay(status: ApprovalItem['status']): { label: string; className: string } {
  switch (status) {
    case 'pending':
      return { label: 'Pending approval', className: 'text-sky-400' };
    case 'approved':
      return { label: 'Approved', className: 'text-emerald-400' };
    case 'rejected':
      return { label: 'Rejected', className: 'text-slate-400' };
    case 'refused':
      return { label: 'Refused by policy', className: 'text-rose-400' };
  }
}

export function ApprovalQueue({
  items,
  calendarSlots,
  onApprove,
  onReject,
  onEdit,
}: ApprovalQueueProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftArgs, setDraftArgs] = useState<ApprovalArgs | null>(null);

  const pendingCount = items.filter((i) => i.status === 'pending').length;

  const startEdit = (item: ApprovalItem) => {
    if (item.status !== 'pending') return;
    setEditingId(item.id);
    setDraftArgs(structuredClone(item.args));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftArgs(null);
  };

  const saveEdit = (itemId: string) => {
    if (!draftArgs) return;
    onEdit(itemId, draftArgs);
    setEditingId(null);
    setDraftArgs(null);
  };

  return (
    <section
      aria-label="Approval Queue"
      className="rounded-xl border border-slate-800/90 bg-[#111722] overflow-hidden"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
        <h2 className="font-display text-lg font-semibold text-slate-100">Approval Queue</h2>
        <span className="font-mono text-xs text-slate-400">
          {pendingCount} pending · {items.length} total
        </span>
      </div>

      {items.length === 0 ? (
        <div className="px-5 py-6 text-sm text-slate-400">
          No risky actions queued. Saving email drafts, paying bills, booking appointments, and
          submitting forms always stop here for your approval first.
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80">
          {items.map((item) => {
            const isPending = item.status === 'pending';
            const isEditing = isPending && editingId === item.id && draftArgs !== null;
            const statusInfo = getStatusDisplay(item.status);

            return (
              <div key={item.id} className="px-5 py-4 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-semibold text-sky-400">
                      {item.toolName}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-400">{item.createdAt}</span>
                  </div>
                  <span className={`font-mono text-xs font-medium ${statusInfo.className}`}>
                    {statusInfo.label}
                  </span>
                </div>

                <p className="text-sm text-slate-200">{item.reason}</p>

                {isEditing && draftArgs ? (
                  <div className="rounded-lg border border-slate-700 bg-[#0B0F15] p-3.5 space-y-3">
                    {item.toolName === 'pay_bill' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block text-xs text-slate-400">
                          Bill ID
                          <input
                            type="text"
                            value={(draftArgs as PayBillArgs).billId}
                            onChange={(e) =>
                              setDraftArgs({
                                ...(draftArgs as PayBillArgs),
                                billId: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 font-mono text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                        <label className="block text-xs text-slate-400">
                          Amount (₹)
                          <input
                            type="number"
                            value={(draftArgs as PayBillArgs).amount}
                            onChange={(e) =>
                              setDraftArgs({
                                ...(draftArgs as PayBillArgs),
                                amount: Number(e.target.value),
                              })
                            }
                            className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 font-mono text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>
                    )}

                    {item.toolName === 'save_email_draft' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="block text-xs text-slate-400">
                            To
                            <input
                              type="text"
                              value={(draftArgs as SaveEmailDraftArgs).to}
                              onChange={(e) =>
                                setDraftArgs({
                                  ...(draftArgs as SaveEmailDraftArgs),
                                  to: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 font-mono text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                            />
                          </label>
                          <label className="block text-xs text-slate-400">
                            Subject
                            <input
                              type="text"
                              value={(draftArgs as SaveEmailDraftArgs).subject}
                              onChange={(e) =>
                                setDraftArgs({
                                  ...(draftArgs as SaveEmailDraftArgs),
                                  subject: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                            />
                          </label>
                        </div>
                        <label className="block text-xs text-slate-400">
                          Body
                          <textarea
                            rows={3}
                            value={(draftArgs as SaveEmailDraftArgs).body}
                            onChange={(e) =>
                              setDraftArgs({
                                ...(draftArgs as SaveEmailDraftArgs),
                                body: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>
                    )}

                    {item.toolName === 'book_appointment' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block text-xs text-slate-400">
                          Slot
                          <select
                            value={(draftArgs as BookAppointmentArgs).slotId}
                            onChange={(e) => {
                              const slot = calendarSlots.find((s) => s.id === e.target.value);
                              if (!slot) return;
                              setDraftArgs({
                                ...(draftArgs as BookAppointmentArgs),
                                slotId: slot.id,
                                dateLabel: slot.dateLabel,
                                timeLabel: slot.timeLabel,
                              });
                            }}
                            className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                          >
                            {calendarSlots.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.id} · {s.dateLabel} {s.timeLabel} ({s.status})
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block text-xs text-slate-400">
                          Title
                          <input
                            type="text"
                            value={(draftArgs as BookAppointmentArgs).title}
                            onChange={(e) =>
                              setDraftArgs({
                                ...(draftArgs as BookAppointmentArgs),
                                title: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                          />
                        </label>
                      </div>
                    )}

                    {item.toolName === 'fill_form' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {Object.entries((draftArgs as FillFormArgs).fields).map(([key, val]) => (
                          <label key={key} className="block text-xs text-slate-400">
                            {key}
                            <input
                              type="text"
                              value={val}
                              onChange={(e) =>
                                setDraftArgs({
                                  ...(draftArgs as FillFormArgs),
                                  fields: {
                                    ...(draftArgs as FillFormArgs).fields,
                                    [key]: e.target.value,
                                  },
                                })
                              }
                              className="mt-1 w-full rounded border border-slate-700 bg-[#111722] px-3 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                            />
                          </label>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 cursor-pointer whitespace-nowrap"
                      >
                        Save changes
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-slate-800/90 bg-[#0D121A] px-3.5 py-2.5 text-sm">
                    {item.toolName === 'pay_bill' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                        <div>
                          <span className="text-slate-400">billId: </span>
                          <span className="text-slate-100">{(item.args as PayBillArgs).billId}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">billTitle: </span>
                          <span className="text-slate-100">
                            {(item.args as PayBillArgs).billTitle}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">amount: </span>
                          <span className="text-slate-100">
                            {formatINR((item.args as PayBillArgs).amount)}
                          </span>
                        </div>
                      </div>
                    )}

                    {item.toolName === 'save_email_draft' && (
                      <div className="space-y-1 text-xs">
                        <div className="font-mono">
                          <span className="text-slate-400">to: </span>
                          <span className="text-slate-100">
                            {(item.args as SaveEmailDraftArgs).to}
                          </span>
                          <span className="mx-2 text-slate-600">·</span>
                          <span className="text-slate-400">subject: </span>
                          <span className="text-slate-100">
                            {(item.args as SaveEmailDraftArgs).subject}
                          </span>
                        </div>
                        <p className="text-slate-300 whitespace-pre-line pt-1">
                          {(item.args as SaveEmailDraftArgs).body}
                        </p>
                      </div>
                    )}

                    {item.toolName === 'book_appointment' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                        <div>
                          <span className="text-slate-400">slotId: </span>
                          <span className="text-slate-100">
                            {(item.args as BookAppointmentArgs).slotId}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">when: </span>
                          <span className="text-slate-100">
                            {(item.args as BookAppointmentArgs).dateLabel}{' '}
                            {(item.args as BookAppointmentArgs).timeLabel}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">title: </span>
                          <span className="text-slate-100">
                            {(item.args as BookAppointmentArgs).title}
                          </span>
                        </div>
                      </div>
                    )}

                    {item.toolName === 'fill_form' && (
                      <div className="space-y-1 font-mono text-xs">
                        <div>
                          <span className="text-slate-400">template: </span>
                          <span className="text-slate-100">
                            {(item.args as FillFormArgs).templateName}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          {Object.entries((item.args as FillFormArgs).fields).map(([k, v]) => (
                            <div key={k}>
                              <span className="text-slate-400">{k}: </span>
                              <span className="text-slate-100">{v}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {isPending && !isEditing ? (
                  <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onApprove(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onReject(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-transparent px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-transparent px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                ) : (
                  item.resolutionNote && (
                    <p className="text-xs font-mono text-slate-400">
                      Result: {item.resolutionNote}
                    </p>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
