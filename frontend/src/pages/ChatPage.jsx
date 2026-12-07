import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Compass, Lock, MessageSquare, Users } from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import ChatWindow from '../components/chat/ChatWindow.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import {
  getConversationsApi,
  getMessagesApi,
  sendMessageApi
} from '../api/chatApi.js';
import { getApiErrorMessage } from '../api/axiosClient.js';

/**
 * Real-Time Chat page strictly limited to mutually accepted learning partners.
 * Uses a responsive master-detail layout on mobile and split view on desktop.
 */
function ChatPage() {
  const { partnerId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [lockedMessage, setLockedMessage] = useState('');

  const myUserId = user?.id || user?._id;

  const loadConversations = useCallback(async () => {
    try {
      const data = await getConversationsApi();
      const list = data.conversations || [];
      setConversations(list);

      // On desktop, auto-select the first conversation; on mobile, stay on the list unless chosen
      if (!partnerId && list.length > 0 && window.innerWidth >= 1024) {
        navigate(`/chat/${list[0].partnerId}`, { replace: true });
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load conversations.'));
    } finally {
      setIsLoadingList(false);
    }
  }, [navigate, partnerId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (!partnerId) {
      setActivePartner(null);
      setMessages([]);
      setLockedMessage('');
      return;
    }

    let isMounted = true;
    setIsLoadingChat(true);
    setLockedMessage('');
    setError('');

    const loadThread = async () => {
      try {
        const data = await getMessagesApi(partnerId);
        if (!isMounted) return;
        setActivePartner(data.partner);
        setMessages(data.messages || []);
      } catch (err) {
        if (!isMounted) return;
        if (err?.response?.status === 403) {
          setLockedMessage(
            err.response.data?.message ||
              'Chat is locked until the connection request is accepted.'
          );
          setActivePartner(null);
          setMessages([]);
        } else {
          setError(getApiErrorMessage(err, 'Failed to load chat history.'));
        }
      } finally {
        if (isMounted) {
          setIsLoadingChat(false);
        }
      }
    };

    loadThread();
    return () => {
      isMounted = false;
    };
  }, [partnerId]);

  // Join Socket.IO chat room and subscribe to live messages
  useEffect(() => {
    if (!socket || !partnerId || lockedMessage) return undefined;

    socket.emit('join_chat', { partnerId }, (response) => {
      if (response && !response.ok) {
        setLockedMessage(
          response.message || 'Chat is locked until connection acceptance.'
        );
      }
    });

    const handleReceiveMessage = (incomingMsg) => {
      const sender = String(incomingMsg.senderId || incomingMsg.sender);
      const receiver = String(incomingMsg.receiverId || incomingMsg.receiver);
      const isRelevant =
        (sender === String(myUserId) && receiver === String(partnerId)) ||
        (sender === String(partnerId) && receiver === String(myUserId));

      if (!isRelevant) return;

      setMessages((prev) => {
        if (prev.some((m) => m.id === incomingMsg.id)) return prev;
        return [...prev, incomingMsg];
      });
    };

    const handleConversationUpdate = (latestMsg) => {
      const sender = String(latestMsg.senderId || latestMsg.sender);
      const receiver = String(latestMsg.receiverId || latestMsg.receiver);
      const otherId = sender === String(myUserId) ? receiver : sender;

      setConversations((prev) => {
        const updated = prev.map((conv) =>
          conv.partnerId === otherId
            ? { ...conv, lastMessage: latestMsg }
            : conv
        );
        return [...updated].sort((a, b) => {
          const tA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
          const tB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
          return tB - tA;
        });
      });
    };

    const handleChatError = (payload) => {
      if (payload?.message) {
        setLockedMessage(payload.message);
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('conversation_updated', handleConversationUpdate);
    socket.on('chat_error', handleChatError);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('conversation_updated', handleConversationUpdate);
      socket.off('chat_error', handleChatError);
    };
  }, [socket, partnerId, myUserId, lockedMessage]);

  const handleSendMessage = async (content) => {
    if (!partnerId) return false;
    setIsSending(true);
    setError('');

    try {
      if (socket && isConnected) {
        const ackResult = await new Promise((resolve) => {
          socket.emit('send_message', { partnerId, content }, (res) => {
            resolve(res || { ok: false, message: 'No response from chat server.' });
          });
        });

        if (!ackResult.ok) {
          setError(ackResult.message || 'Unable to send message.');
          return false;
        }
        return true;
      }

      const data = await sendMessageApi(partnerId, content);
      if (data.message) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === data.message.id)) return prev;
          return [...prev, data.message];
        });
      }
      return true;
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send message.'));
      return false;
    } finally {
      setIsSending(false);
    }
  };

  const hasPartnerSelected = Boolean(partnerId);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <MessageSquare className="h-3.5 w-3.5" />
              Real-Time Partner Chat
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Learning Partner Messages
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/connections"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 sm:flex-none"
            >
              <Users className="h-4 w-4" />
              Connections
            </Link>
            <Link
              to="/browse"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 sm:flex-none"
            >
              <Compass className="h-4 w-4" />
              Browse Profiles
            </Link>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="grid overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm lg:grid-cols-12">
          {/* Accepted Partners Sidebar (visible on mobile only when no partner selected) */}
          <aside
            className={`border-slate-100 lg:col-span-4 lg:block lg:border-r ${
              hasPartnerSelected ? 'hidden' : 'block'
            }`}
          >
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-900">
                Accepted Partners ({conversations.length})
              </h2>
            </div>

            {isLoadingList ? (
              <div className="flex items-center gap-2 p-5 text-sm text-slate-500">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                Loading partners...
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center">
                <Lock className="mx-auto h-8 w-8 text-indigo-400" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  No open chats yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Chat opens only after a student accepts your connection request (or
                  you accept theirs).
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {conversations.map((conv) => {
                  const isActive = conv.partnerId === partnerId;
                  return (
                    <Link
                      key={conv.partnerId}
                      to={`/chat/${conv.partnerId}`}
                      className={`block px-5 py-4 transition-colors ${
                        isActive ? 'bg-indigo-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold text-slate-900">
                          {conv.profile?.name || 'Learning Partner'}
                        </p>
                        {conv.lastMessage?.createdAt && (
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {conv.lastMessage?.content ||
                          `${conv.profile?.course || 'Student'} • Tap to start chatting`}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Active Chat Area (visible on mobile when a partner is selected) */}
          <section
            className={`lg:col-span-8 lg:block ${
              hasPartnerSelected ? 'block' : 'hidden'
            }`}
          >
            {lockedMessage ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center p-6 text-center sm:p-8 lg:h-[580px]">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                  <Lock className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  Chat Locked Until Accepted
                </h2>
                <p className="mt-1 max-w-md text-sm text-slate-600">{lockedMessage}</p>
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
                  <Link
                    to="/connections"
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Check Connection Requests
                  </Link>
                  <Link
                    to="/browse"
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Browse Profiles
                  </Link>
                </div>
              </div>
            ) : !partnerId ? (
              <div className="flex h-[580px] flex-col items-center justify-center p-8 text-center">
                <MessageSquare className="h-10 w-10 text-indigo-300" />
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  Select an accepted partner to chat
                </h2>
                <p className="mt-1 max-w-md text-sm text-slate-500">
                  Once a connection request is accepted by either side, you can
                  exchange real-time messages here.
                </p>
              </div>
            ) : isLoadingChat ? (
              <div className="flex min-h-[420px] items-center justify-center gap-3 text-sm text-slate-500 lg:h-[580px]">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                Loading conversation...
              </div>
            ) : (
              <ChatWindow
                partner={activePartner}
                currentUserId={myUserId}
                messages={messages}
                isConnected={isConnected}
                isSending={isSending}
                onSendMessage={handleSendMessage}
              />
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ChatPage;
