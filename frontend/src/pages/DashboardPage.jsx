import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Target,
  UserPlus,
  X
} from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getMyProfileApi } from '../api/profileApi.js';
import { getApiErrorMessage } from '../api/axiosClient.js';

/**
 * Protected Student Dashboard displaying live Student Profile, Skills, and Availability from MongoDB.
 */
function DashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [bannerMessage, setBannerMessage] = useState(location.state?.profileMessage || '');

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const data = await getMyProfileApi();
        if (isMounted) {
          setProfile(data.exists ? data.profile : null);
          setSkills(data.skills || null);
          setAvailability(data.availability || null);
        }
      } catch (err) {
        if (isMounted) {
          setError(getApiErrorMessage(err, 'Unable to load profile summary.'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:px-8">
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

        {/* Welcome Header */}
        <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Authenticated Session
              </span>
              <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                Welcome, {profile?.name || user?.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{profile?.email || user?.email}</p>
            </div>

            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              {profile ? (
                <>
                  <Edit3 className="h-4 w-4" />
                  Edit Profile &amp; Skills
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Complete Profile &amp; Skills
                </>
              )}
            </Link>
          </div>
        </div>

        {/* Profile Summary Card */}
        <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Student Profile Summary</h2>
            </div>
            {profile && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved in MongoDB
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center gap-3 py-8 text-sm text-slate-500">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
              Loading profile details...
            </div>
          ) : error ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : !profile ? (
            <div className="mt-6 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center">
              <h3 className="text-base font-semibold text-slate-900">
                Your Student Profile &amp; Skill Assessment isn&apos;t set up yet
              </h3>
              <p className="mx-auto mt-1 max-w-lg text-sm text-slate-600">
                Add your academic details, teachable subjects, areas where you need
                help, and study availability to unlock peer matching.
              </p>
              <Link
                to="/profile"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Fill Profile &amp; Skill Form
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      College &amp; Program
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {profile.college}
                    </p>
                    <p className="text-sm text-slate-600">
                      {profile.course} &middot; {profile.department} &middot; {profile.semester}
                    </p>
                  </div>
                </div>

                {profile.academicInfo && (
                  <div className="flex items-start gap-3">
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Academic Information
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
                        {profile.academicInfo}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-3">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Learning Goals
                  </p>
                  {profile.learningGoals?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {profile.learningGoals.map((goal) => (
                        <span
                          key={goal}
                          className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                        >
                          {goal}
                        </span>
                      ))}
                    </div>
                  )}
                  {profile.learningGoalNotes && (
                    <p className="mt-2 text-sm text-slate-600">
                      {profile.learningGoalNotes}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Skill & Availability Summary Card */}
        {profile && (
          <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Skills &amp; Study Availability
                </h2>
              </div>
              {skills?.proficiency && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                  <Award className="h-3.5 w-3.5" />
                  Proficiency: {skills.proficiency}
                </span>
              )}
            </div>

            {!skills || !availability ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-purple-200 bg-purple-50/40 p-5">
                <p className="text-sm text-slate-700">
                  Complete your skill assessment and availability to enable peer matching.
                </p>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Add Skills &amp; Availability
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Can Teach
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {skills.teachSubjects?.map((subj) => (
                        <span
                          key={subj}
                          className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Strong In
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {skills.strongSubjects?.map((subj) => (
                        <span
                          key={subj}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Needs Help With
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {skills.helpSubjects?.map((subj) => (
                        <span
                          key={subj}
                          className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Preferred Availability
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {availability.preferredDays?.join(', ')}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {availability.timeSlots?.map((slot) => (
                          <span
                            key={slot}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {slot}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Study Preference
                    </p>
                    <span className="mt-1.5 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {availability.studyMode}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default DashboardPage;
