import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  Send,
  Sparkles,
  Target,
  UserCheck,
  X
} from 'lucide-react';

/**
 * Full student profile modal showing academic details, skill sets, availability,
 * compatibility breakdown, and connection request action.
 */
function ProfileDetailModal({
  peer,
  onClose,
  onSendRequest,
  onRespondRequest,
  isSubmitting,
  actionError
}) {
  const [note, setNote] = useState('');

  if (!peer) return null;

  const { userId, profile, skills, availability, compatibility, connection } = peer;
  const connStatus = connection?.status || 'none';

  const handleSend = (e) => {
    e.preventDefault();
    onSendRequest(userId, note);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="peer-modal-title"
    >
      <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-indigo-100 bg-white shadow-2xl">
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="peer-modal-title" className="text-xl font-bold text-slate-900 sm:text-2xl">
                {profile?.name || 'Student Profile'}
              </h2>
              {compatibility && (
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  {compatibility.totalScore}% Compatible
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <Building2 className="h-4 w-4 text-indigo-500" />
              {profile?.college} &middot; {profile?.course} ({profile?.department},{' '}
              {profile?.semester})
            </p>
          </div>

          <button
            type="button"
            aria-label="Close profile modal"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          {actionError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {actionError}
            </div>
          )}

          {/* Compatibility Breakdown */}
          {compatibility && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                Compatibility Score Breakdown
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-lg bg-white p-2.5 text-center shadow-xs">
                  <p className="text-base font-extrabold text-indigo-700">
                    {compatibility.breakdown.mutualSkillScore}/50
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Mutual Skills</p>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center shadow-xs">
                  <p className="text-base font-extrabold text-indigo-700">
                    {compatibility.breakdown.availabilityScore}/25
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Availability</p>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center shadow-xs">
                  <p className="text-base font-extrabold text-indigo-700">
                    {compatibility.breakdown.learningGoalScore}/15
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Learning Goals</p>
                </div>
                <div className="rounded-lg bg-white p-2.5 text-center shadow-xs">
                  <p className="text-base font-extrabold text-indigo-700">
                    {compatibility.breakdown.commonSubjectsScore}/10
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">Common Subjects</p>
                </div>
              </div>

              {compatibility.reasons?.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                  {compatibility.reasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Academic Info & Learning Goals */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                Academic Info
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {profile?.academicInfo || 'No additional academic bio shared yet.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Target className="h-3.5 w-3.5 text-indigo-600" />
                Learning Goals
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profile?.learningGoals?.map((goal) => (
                  <span
                    key={goal}
                    className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
                  >
                    {goal}
                  </span>
                ))}
              </div>
              {profile?.learningGoalNotes && (
                <p className="mt-2 text-xs text-slate-600">{profile.learningGoalNotes}</p>
              )}
            </div>
          </div>

          {/* Skill Sets */}
          {skills ? (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Skill Set</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                  <Award className="h-3.5 w-3.5" />
                  {skills.proficiency}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Can Teach</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {skills.teachSubjects?.map((subj) => (
                      <span
                        key={subj}
                        className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500">Strong In</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {skills.strongSubjects?.map((subj) => (
                      <span
                        key={subj}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500">Needs Help With</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {skills.helpSubjects?.map((subj) => (
                      <span
                        key={subj}
                        className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
              This student has not completed their skill assessment yet.
            </p>
          )}

          {/* Study Availability */}
          {availability && (
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-indigo-600" />
                  Study Availability
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {availability.studyMode}
                </span>
              </div>
              <p className="mt-2 text-xs font-medium text-slate-700">
                Days: {availability.preferredDays?.join(', ')}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {availability.timeSlots?.map((slot) => (
                  <span
                    key={slot}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                  >
                    {slot}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Connection Action Footer */}
          <div className="border-t border-slate-100 pt-5">
            {connStatus === 'accepted' ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                <span className="inline-flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  You are connected with {profile?.name}!
                </span>
                <Link
                  to={`/chat/${userId}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Open Chat
                </Link>
              </div>
            ) : connStatus === 'sent_pending' ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                Connection request sent — chat will unlock once {profile?.name} accepts.
              </div>
            ) : connStatus === 'received_pending' ? (
              <div className="flex flex-col gap-3 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-semibold text-purple-900">
                  {profile?.name} sent you a connection request!
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onRespondRequest(connection.requestId, 'accept')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:flex-none"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onRespondRequest(connection.requestId, 'reject')}
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:flex-none"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSend} className="space-y-3">
                <label
                  htmlFor="connection-note"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Add an optional intro message
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="connection-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={`Hi ${profile?.name}, let's study together!`}
                    maxLength={300}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {isSubmitting ? 'Sending...' : 'Send Connection Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileDetailModal;
