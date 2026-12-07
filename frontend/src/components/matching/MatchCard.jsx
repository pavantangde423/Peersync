import { ArrowUpRight, Award, CheckCircle2, Clock, Repeat, Sparkles } from 'lucide-react';

const STATUS_BADGE = {
  accepted: {
    label: 'Connected Partner',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  sent_pending: {
    label: 'Request Sent',
    classes: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  received_pending: {
    label: 'Requested You',
    classes: 'bg-purple-50 text-purple-700 border-purple-200'
  }
};

/**
 * Clickable student profile card displaying academic summary, skills, availability,
 * and database-calculated compatibility score.
 */
function MatchCard({ peer, onSelect }) {
  const { profile, skills, availability, compatibility, connection } = peer;
  const badge = STATUS_BADGE[connection?.status];

  return (
    <button
      type="button"
      onClick={() => onSelect(peer)}
      className="group flex w-full flex-col justify-between rounded-2xl border border-indigo-100 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        {/* Card Header: Name & Compatibility Score */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="break-words text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                {profile?.name || 'Student'}
              </h3>
              {compatibility?.isReciprocal && (
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                  <Repeat className="h-3 w-3" />
                  Mutual
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {profile?.college}
            </p>
            <p className="text-xs text-slate-500">
              {profile?.course} &middot; {profile?.department} &middot; {profile?.semester}
            </p>
          </div>

          {compatibility ? (
            <div className="shrink-0 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-center">
              <p className="text-lg font-extrabold leading-none text-indigo-700">
                {compatibility.totalScore}%
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
                Match
              </p>
            </div>
          ) : (
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Profile
            </span>
          )}
        </div>

        {/* Status Badge */}
        {badge && (
          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {badge.label}
            </span>
          </div>
        )}

        {/* Skills Preview */}
        {skills && (
          <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Can Teach
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {skills.teachSubjects?.slice(0, 4).map((subj) => (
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
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Needs Help With
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {skills.helpSubjects?.slice(0, 4).map((subj) => (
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
        )}

        {/* Top Match Reason */}
        {compatibility?.reasons?.length > 0 && (
          <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
              <Sparkles className="h-3 w-3" />
              Why matched:
            </span>{' '}
            {compatibility.reasons[0]}
          </div>
        )}
      </div>

      {/* Footer Meta */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          {skills?.proficiency && (
            <span className="inline-flex items-center gap-1 font-medium">
              <Award className="h-3.5 w-3.5 text-indigo-500" />
              {skills.proficiency}
            </span>
          )}
          {availability?.studyMode && (
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3.5 w-3.5 text-purple-500" />
              {availability.studyMode}
            </span>
          )}
        </div>

        <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 group-hover:underline">
          View Profile
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}

export default MatchCard;
