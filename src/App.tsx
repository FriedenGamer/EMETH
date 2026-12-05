import { useCallback, useEffect, useRef, useState } from 'react';
import { ApprovalQueue } from './components/ApprovalQueue';
import { AuditLog } from './components/AuditLog';
import { ChatPanel } from './components/ChatPanel';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { createSeedState } from './data/seedData';
import {
  approveApprovalItem,
  editApprovalItem,
  formatTimeStamp,
  processUserMessage,
  rejectApprovalItem,
} from './engine/emethEngine';
import { ApprovalArgs, ChatMessage, EmethState } from './types/emeth';

const INITIAL_MESSAGE: ChatMessage = {
  id: 'MSG-WELCOME',
  role: 'assistant',
  timestamp: formatTimeStamp(),
  content:
    'I am Emeth, your personal chief of staff. I can check your inbox, look up bills, manage your calendar, add reminders, draft emails, chase refunds, fill forms with fields you provide, and run calculations.\n\nSafe reads run immediately. Risky actions (paying bills, saving drafts, booking slots, submitting forms) always pause in the Approval Queue for your review. Click "Run demo" or type a request below.',
};

export default function App() {
  const [emethState, setEmethState] = useState<EmethState>(() => createSeedState());
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isDemoTyping, setIsDemoTyping] = useState(false);

  const demoTimerRef = useRef<number | null>(null);
  const resolvedApprovalIdsRef = useRef<Set<string>>(new Set());
  const emethStateRef = useRef<EmethState>(emethState);
  emethStateRef.current = emethState;

  useEffect(() => {
    return () => {
      if (demoTimerRef.current !== null) {
        window.clearInterval(demoTimerRef.current);
      }
    };
  }, []);

  const handleSendMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `USR-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: trimmed,
      timestamp: formatTimeStamp(),
    };

    const { state: nextState, assistantMessage } = processUserMessage(
      emethStateRef.current,
      trimmed
    );

    emethStateRef.current = nextState;
    setEmethState(nextState);
    setMessages((prev) => [...prev, userMsg, assistantMessage]);
    setInputValue('');
  }, []);

  const handleRunDemo = useCallback(() => {
    if (isDemoTyping) return;
    const demoPrompt = 'What do I need to do this week?';
    setIsDemoTyping(true);
    setInputValue('');

    let idx = 0;
    demoTimerRef.current = window.setInterval(() => {
      idx += 1;
      setInputValue(demoPrompt.slice(0, idx));
      if (idx >= demoPrompt.length) {
        if (demoTimerRef.current !== null) {
          window.clearInterval(demoTimerRef.current);
          demoTimerRef.current = null;
        }
        setIsDemoTyping(false);
        handleSendMessage(demoPrompt);
      }
    }, 16);
  }, [handleSendMessage, isDemoTyping]);

  const handleApprove = useCallback((id: string) => {
    // Double-click / idempotency lock: never execute the same approval item twice
    if (resolvedApprovalIdsRef.current.has(id)) return;
    const current = emethStateRef.current;
    const target = current.approvalQueue.find((item) => item.id === id);
    if (!target || target.status !== 'pending') return;

    resolvedApprovalIdsRef.current.add(id);
    const { state: nextState, chatNote } = approveApprovalItem(current, id);
    emethStateRef.current = nextState;
    setEmethState(nextState);
    if (chatNote) {
      setMessages((prev) => [...prev, chatNote]);
    }
  }, []);

  const handleReject = useCallback((id: string) => {
    if (resolvedApprovalIdsRef.current.has(id)) return;
    const current = emethStateRef.current;
    const target = current.approvalQueue.find((item) => item.id === id);
    if (!target || target.status !== 'pending') return;

    resolvedApprovalIdsRef.current.add(id);
    const { state: nextState, chatNote } = rejectApprovalItem(current, id);
    emethStateRef.current = nextState;
    setEmethState(nextState);
    if (chatNote) {
      setMessages((prev) => [...prev, chatNote]);
    }
  }, []);

  const handleEdit = useCallback((id: string, newArgs: ApprovalArgs) => {
    const current = emethStateRef.current;
    const nextState = editApprovalItem(current, id, newArgs);
    emethStateRef.current = nextState;
    setEmethState(nextState);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F15] text-slate-100">
      <Header onRunDemo={handleRunDemo} isDemoTyping={isDemoTyping} />

      <main className="mx-auto max-w-[1680px] px-6 py-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left column: Chat + Approval Queue + Audit Log */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8 min-w-0">
            <ChatPanel
              messages={messages}
              inputValue={inputValue}
              onInputChange={setInputValue}
              onSendMessage={handleSendMessage}
              isDemoTyping={isDemoTyping}
            />

            <ApprovalQueue
              items={emethState.approvalQueue}
              calendarSlots={emethState.calendar}
              onApprove={handleApprove}
              onReject={handleReject}
              onEdit={handleEdit}
            />

            <AuditLog entries={emethState.auditLog} />
          </div>

          {/* Right column: Wallet, Bills, Calendar, Reminders */}
          <div className="lg:col-span-5 xl:col-span-4 min-w-0">
            <Dashboard state={emethState} />
          </div>
        </div>
      </main>
    </div>
  );
}
