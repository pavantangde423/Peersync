import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  Compass,
  MessageSquare,
  Send,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import {
  getMyConnectionsApi,
  respondToConnectionApi
} from '../api/connectionApi.js';
import { getApiErrorMessage } from '../api/axiosClient.js';

/**
 * Connections management page: Incoming Requests, Sent Requests, and Accepted Partners.
 */
function ConnectionsPage() {
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [partners, setPartners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [bannerMessage, setBannerMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadConnections = useCallback(async () => {
    try {
      const data = await getMyConnectionsApi();
      setIncoming(data.incoming || []);
      setSent(data.sent || []);
      setPartners(data.partners || []);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load connections.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const handleRespond = async (requestId, action) => {
    setBusyId(requestId);
    setError('');
    try {
      const data = await respondToConnectionApi(requestId, action);
      setBannerMessage(data.message || 'Connection updated.');
      await loadConnections();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update connection request.'));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Users className="h-3.5 w-3.5" />
              Module E &middot; Peer Connections
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Connection Requests &amp; Partners
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage incoming study requests, track sent invitations, and view connected
              learning partners.
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
            <Link
              to="/browse"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 sm:flex-none"
            >
              <Compass className="h-4 w-4" />
              Browse Profiles
            </Link>
            <Link
              to="/dashboard"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {bannerMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {bannerMessage}
            </span>
            <button
              type="button"
              onClick={() => setBannerMessage('')}
              className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-indigo-100 bg-white py-20">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              Loading your connections...
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Incoming Requests */}
            <section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-purple-600" />
                  Incoming Requests
                </h2>
                <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                  {incoming.length}
                </span>
              </div>

              {incoming.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No incoming connection requests right now.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {incoming.map((reqItem) => (
                    <div
                      key={reqItem.id}
                      className="rounded-xl border border-purple-100 bg-purple-50/40 p-4"
                    >
                      <p className="font-bold text-slate-900">
                        {reqItem.peer.profile?.name || 'Student'}
                      </p>
                      <p className="text-xs text-slate-600">
                        {reqItem.peer.profile?.college} &middot;{' '}
                        {reqItem.peer.profile?.department}
                      </p>
                      {reqItem.peer.skills?.teachSubjects?.length > 0 && (
                        <p className="mt-2 text-xs text-slate-700">
                          <span className="font-semibold">Teaches:</span>{' '}
                          {reqItem.peer.skills.teachSubjects.join(', ')}
                        </p>
                      )}
                      {reqItem.note && (
                        <p className="mt-2 rounded-lg bg-white p-2 text-xs text-slate-600">
                          &ldquo;{reqItem.note}&rdquo;
                        </p>
                      )}
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === reqItem.id}
                          onClick={() => handleRespond(reqItem.id, 'accept')}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busyId === reqItem.id}
                          onClick={() => handleRespond(reqItem.id, 'reject')}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Sent Requests */}
            <section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Send className="h-4 w-4 text-amber-600" />
                  Sent Requests
                </h2>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  {sent.length}
                </span>
              </div>

              {sent.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  You haven&apos;t sent any pending requests. Browse profiles to connect!
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {sent.map((reqItem) => (
                    <div
                      key={reqItem.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">
                            {reqItem.peer.profile?.name || 'Student'}
                          </p>
                          <p className="text-xs text-slate-600">
                            {reqItem.peer.profile?.college} &middot;{' '}
                            {reqItem.peer.profile?.department}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          Pending
                        </span>
                      </div>
                      {reqItem.peer.skills?.teachSubjects?.length > 0 && (
                        <p className="mt-2 text-xs text-slate-700">
                          <span className="font-semibold">Teaches:</span>{' '}
                          {reqItem.peer.skills.teachSubjects.join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Connected Learning Partners */}
            <section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  Connected Partners
                </h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  {partners.length}
                </span>
              </div>

              {partners.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No connected learning partners yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {partners.map((partner) => (
                    <div
                      key={partner.id}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4"
                    >
                      <p className="font-bold text-slate-900">
                        {partner.peer.profile?.name || 'Learning Partner'}
                      </p>
                      <p className="text-xs text-slate-600">
                        {partner.peer.profile?.college} &middot;{' '}
                        {partner.peer.profile?.course}
                      </p>
                      {partner.peer.skills && (
                        <div className="mt-2 space-y-1 text-xs text-slate-700">
                          <p>
                            <span className="font-semibold">Teaches:</span>{' '}
                            {partner.peer.skills.teachSubjects?.join(', ')}
                          </p>
                          <p>
                            <span className="font-semibold">Needs help:</span>{' '}
                            {partner.peer.skills.helpSubjects?.join(', ')}
                          </p>
                        </div>
                      )}
                      <Link
                        to={`/chat/${partner.peer.userId}`}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Open Chat
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default ConnectionsPage;
