import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Search,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import MatchCard from '../components/matching/MatchCard.jsx';
import ProfileDetailModal from '../components/matching/ProfileDetailModal.jsx';
import { getMatchesApi } from '../api/matchingApi.js';
import {
  respondToConnectionApi,
  sendConnectionRequestApi
} from '../api/connectionApi.js';
import { getApiErrorMessage } from '../api/axiosClient.js';

/**
 * Browse Profiles & Intelligent Peer Matching page.
 * Lets students browse other users' profiles, inspect full skill sets in a modal,
 * and send or respond to connection requests.
 */
function MatchesPage() {
  const [peers, setPeers] = useState([]);
  const [currentStudentComplete, setCurrentStudentComplete] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [studyModeFilter, setStudyModeFilter] = useState('All');

  const [selectedPeer, setSelectedPeer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [bannerMessage, setBannerMessage] = useState('');

  const loadPeers = useCallback(async () => {
    try {
      const data = await getMatchesApi();
      setPeers(data.peers || []);
      setCurrentStudentComplete(Boolean(data.currentStudentComplete));
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load student profiles.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPeers();
  }, [loadPeers]);

  const filteredPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return peers.filter((peer) => {
      const modeMatch =
        studyModeFilter === 'All' ||
        peer.availability?.studyMode === studyModeFilter;

      if (!modeMatch) return false;
      if (!q) return true;

      const haystack = [
        peer.profile?.name,
        peer.profile?.college,
        peer.profile?.course,
        peer.profile?.department,
        ...(peer.skills?.teachSubjects || []),
        ...(peer.skills?.strongSubjects || []),
        ...(peer.skills?.helpSubjects || [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [peers, searchQuery, studyModeFilter]);

  const handleOpenPeer = (peer) => {
    setActionError('');
    setSelectedPeer(peer);
  };

  const handleSendRequest = async (receiverId, note) => {
    setIsSubmitting(true);
    setActionError('');

    try {
      const data = await sendConnectionRequestApi(receiverId, note);
      setBannerMessage(data.message || 'Connection request sent.');

      // Update local state immediately and keep modal in sync
      setPeers((prev) =>
        prev.map((item) =>
          item.userId === receiverId
            ? {
                ...item,
                connection: {
                  status: 'sent_pending',
                  requestId: data.request?.id || null
                }
              }
            : item
        )
      );
      setSelectedPeer((prev) =>
        prev && prev.userId === receiverId
          ? {
              ...prev,
              connection: {
                status: 'sent_pending',
                requestId: data.request?.id || null
              }
            }
          : prev
      );
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not send connection request.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRespondRequest = async (requestId, action) => {
    setIsSubmitting(true);
    setActionError('');

    try {
      const data = await respondToConnectionApi(requestId, action);
      setBannerMessage(data.message || 'Response saved.');
      const nextStatus = action === 'accept' ? 'accepted' : 'rejected';

      setPeers((prev) =>
        prev.map((item) =>
          item.connection?.requestId === requestId
            ? { ...item, connection: { ...item.connection, status: nextStatus } }
            : item
        )
      );
      setSelectedPeer((prev) =>
        prev && prev.connection?.requestId === requestId
          ? { ...prev, connection: { ...prev.connection, status: nextStatus } }
          : prev
      );
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not respond to request.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Browse Profiles &amp; Intelligent Matching
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Discover Learning Partners
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Click any student card to view their full academic profile, skill sets, and
              send a connection request.
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
            <Link
              to="/connections"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 sm:flex-none"
            >
              <Users className="h-4 w-4" />
              My Connections
            </Link>
            <Link
              to="/dashboard"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:flex-none"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {/* Incomplete Profile Notice */}
        {!isLoading && !currentStudentComplete && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                Complete your own Profile &amp; Skill Assessment to unlock personalized
                compatibility scores next to each student.
              </span>
            </div>
            <Link
              to="/profile"
              className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Complete Profile
            </Link>
          </div>
        )}

        {/* Action Confirmation Banner */}
        {bannerMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              {bannerMessage}
            </span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setBannerMessage('')}
              className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, college, department, or subject (e.g. Python, Math)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Online', 'Offline', 'Both'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStudyModeFilter(mode)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  studyModeFilter === mode
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Content States */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-indigo-100 bg-white py-20">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              Finding student profiles and computing compatibility scores...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : filteredPeers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-white p-12 text-center">
            <Users className="mx-auto h-10 w-10 text-indigo-400" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              No matching student profiles found
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              {peers.length === 0
                ? 'No other students have created their profile yet. Register a second student account to test peer discovery and matching.'
                : 'Try clearing your search text or changing the study mode filter.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPeers.map((peer) => (
              <MatchCard key={peer.userId} peer={peer} onSelect={handleOpenPeer} />
            ))}
          </div>
        )}
      </main>

      <ProfileDetailModal
        peer={selectedPeer}
        onClose={() => setSelectedPeer(null)}
        onSendRequest={handleSendRequest}
        onRespondRequest={handleRespondRequest}
        isSubmitting={isSubmitting}
        actionError={actionError}
      />

      <Footer />
    </div>
  );
}

export default MatchesPage;
