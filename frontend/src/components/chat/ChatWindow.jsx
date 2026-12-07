import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Send, Wifi, WifiOff } from 'lucide-react';

const formatTime = (isoDate) => {
  if (!isoDate) return '';
  return new Date(isoDate).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Real-time conversation window displaying chronological messages, timestamps,
 * live Socket.IO connection indicator, mobile back navigation, and message composer.
 */
function ChatWindow({
  partner,
  currentUserId,
  messages,
  isConnected,
  isSending,
  onSendMessage
}) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;

    const ok = await onSendMessage(trimmed);
    if (ok) {
      setDraft('');
    }
  };

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-[420px] max-h-[640px] flex-col lg:h-[580px]">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            to="/chat"
            aria-label="Back to accepted partners"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {partner?.profile?.name || 'Learning Partner'}
            </h2>
            <p className="truncate text-xs text-slate-500">
              {partner?.profile?.college} &middot; {partner?.profile?.course}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isConnected
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {isConnected ? (
            <>
              <Wifi className="h-3.5 w-3.5" />
              Live
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Connecting...</span>
            </>
          )}
        </span>
      </div>

      {/* Message List */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center">
            <p className="max-w-xs text-sm text-slate-500">
              Connection accepted! Say hello to{' '}
              <span className="font-semibold text-slate-700">
                {partner?.profile?.name}
              </span>{' '}
              and plan your first study session.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = String(msg.senderId || msg.sender) === String(currentUserId);
            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs sm:max-w-[78%] sm:px-4 ${
                    isMine
                      ? 'rounded-br-sm bg-indigo-600 text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  <p
                    className={`mt-1 text-right text-[10px] ${
                      isMine ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    {formatTime(msg.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-100 bg-white p-3 sm:p-4"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message ${partner?.profile?.name || 'partner'}...`}
          maxLength={2000}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none sm:px-4"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isSending}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;
