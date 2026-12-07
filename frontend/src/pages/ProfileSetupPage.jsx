import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Clock,
  GraduationCap,
  Save,
  Sparkles,
  Target,
  User
} from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import SubjectTagSelector from '../components/common/SubjectTagSelector.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getMyProfileApi, saveMyProfileApi } from '../api/profileApi.js';
import { getApiErrorMessage } from '../api/axiosClient.js';

const PRESET_GOALS = [
  'Exam Preparation',
  'Concept Mastery',
  'Project Collaboration',
  'Assignment & Lab Help',
  'Coding & Interview Prep',
  'Peer Teaching & Revision'
];

const SEMESTER_OPTIONS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
  'Postgraduate / Other'
];

const SUBJECT_SUGGESTIONS = [
  'Python',
  'Mathematics',
  'Data Structures',
  'Java',
  'Web Development',
  'DBMS',
  'Operating Systems',
  'Machine Learning',
  'Statistics',
  'Physics'
];

const PROFICIENCY_OPTIONS = [
  { value: 'Beginner', desc: 'Learning core fundamentals' },
  { value: 'Intermediate', desc: 'Comfortable with coursework' },
  { value: 'Advanced', desc: 'Strong grasp & problem solving' },
  { value: 'Expert', desc: 'Ready to mentor & teach deeply' }
];

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

const TIME_SLOTS = [
  'Morning (8 AM - 12 PM)',
  'Afternoon (12 PM - 5 PM)',
  'Evening (5 PM - 9 PM)',
  'Night (9 PM - 12 AM)'
];

const STUDY_MODE_OPTIONS = [
  { value: 'Online', desc: 'Video call, screen share & remote study' },
  { value: 'Offline', desc: 'In-person library or campus sessions' },
  { value: 'Both', desc: 'Flexible between online & on-campus' }
];

/**
 * Unified Student Profile, Skill Assessment, and Study Availability form.
 * Loads saved data from MongoDB (profiles, skills, availability) and saves back cleanly.
 */
function ProfileSetupPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    college: '',
    course: '',
    department: '',
    semester: '',
    academicInfo: '',
    learningGoals: [],
    learningGoalNotes: '',
    teachSubjects: [],
    strongSubjects: [],
    helpSubjects: [],
    proficiency: '',
    preferredDays: [],
    timeSlots: [],
    studyMode: ''
  });
  const [hasSavedProfile, setHasSavedProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const data = await getMyProfileApi();
        if (!isMounted) return;

        setHasSavedProfile(Boolean(data.exists && data.profile));
        setFormData({
          name: data.profile?.name || data.defaults?.name || user?.name || '',
          email: data.profile?.email || data.defaults?.email || user?.email || '',
          college: data.profile?.college || '',
          course: data.profile?.course || '',
          department: data.profile?.department || '',
          semester: data.profile?.semester || '',
          academicInfo: data.profile?.academicInfo || '',
          learningGoals: data.profile?.learningGoals || [],
          learningGoalNotes: data.profile?.learningGoalNotes || '',
          teachSubjects: data.skills?.teachSubjects || [],
          strongSubjects: data.skills?.strongSubjects || [],
          helpSubjects: data.skills?.helpSubjects || [],
          proficiency: data.skills?.proficiency || '',
          preferredDays: data.availability?.preferredDays || [],
          timeSlots: data.availability?.timeSlots || [],
          studyMode: data.availability?.studyMode || ''
        });
      } catch (err) {
        if (isMounted) {
          setError(getApiErrorMessage(err, 'Failed to load your student profile.'));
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
  }, [user?.email, user?.name]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const toggleArrayField = (field, item) => {
    setFormData((prev) => {
      const exists = prev[field].includes(item);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((entry) => entry !== item)
          : [...prev[field], item]
      };
    });
    if (error) setError('');
  };

  const updateSubjectsField = (field, subjects) => {
    setFormData((prev) => ({ ...prev, [field]: subjects }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedCollege = formData.college.trim();
    const trimmedCourse = formData.course.trim();
    const trimmedDept = formData.department.trim();

    if (
      !formData.name.trim() ||
      !trimmedCollege ||
      !trimmedCourse ||
      !trimmedDept ||
      !formData.semester
    ) {
      setError('Please complete your name, college, course, department, and semester.');
      return;
    }

    if (formData.learningGoals.length === 0 && !formData.learningGoalNotes.trim()) {
      setError('Please select at least one learning goal or describe your goals.');
      return;
    }

    if (
      formData.teachSubjects.length === 0 ||
      formData.strongSubjects.length === 0 ||
      formData.helpSubjects.length === 0
    ) {
      setError(
        'Please select at least one subject you can teach, are good at, and need help with.'
      );
      return;
    }

    if (!formData.proficiency) {
      setError('Please select your academic proficiency level.');
      return;
    }

    if (formData.preferredDays.length === 0 || formData.timeSlots.length === 0) {
      setError('Please choose at least one preferred study day and time slot.');
      return;
    }

    if (!formData.studyMode) {
      setError('Please select your online or offline study preference.');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      const wasEditing = hasSavedProfile;
      await saveMyProfileApi({
        name: formData.name.trim(),
        college: trimmedCollege,
        course: trimmedCourse,
        department: trimmedDept,
        semester: formData.semester,
        academicInfo: formData.academicInfo.trim(),
        learningGoals: formData.learningGoals,
        learningGoalNotes: formData.learningGoalNotes.trim(),
        teachSubjects: formData.teachSubjects,
        strongSubjects: formData.strongSubjects,
        helpSubjects: formData.helpSubjects,
        proficiency: formData.proficiency,
        preferredDays: formData.preferredDays,
        timeSlots: formData.timeSlots,
        studyMode: formData.studyMode
      });

      await refreshUser();
      navigate('/dashboard', {
        replace: true,
        state: {
          profileMessage: wasEditing
            ? 'Student profile and skill assessment updated successfully.'
            : 'Student profile and skill assessment saved successfully.'
        }
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save your student profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <GraduationCap className="h-3.5 w-3.5" />
              Student Profile &amp; Skill Assessment
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {hasSavedProfile
                ? 'Edit Profile & Skill Assessment'
                : 'Complete Your Profile & Skill Assessment'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your academic background, teachable strengths, help areas, and study
              schedule power PeerSync&apos;s reciprocal matching.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
          >
            Back to Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                Loading your profile and skills from database...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Section 1: Basic Student Identity */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <User className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Basic Information
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="profile-name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-email"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Student Email
                    </label>
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500 focus:outline-none"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Synced with your registered PeerSync account.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 2: College, Course, Department, Semester */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    College &amp; Academic Program
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="profile-college"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      College / University <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="profile-college"
                      name="college"
                      type="text"
                      value={formData.college}
                      onChange={handleChange}
                      placeholder="e.g. National Institute of Technology"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-course"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Course / Degree <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="profile-course"
                      name="course"
                      type="text"
                      value={formData.course}
                      onChange={handleChange}
                      placeholder="e.g. B.Tech, B.Sc, MCA"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-department"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Department <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="profile-department"
                      name="department"
                      type="text"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="e.g. Computer Science & Engineering"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-semester"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Semester <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="profile-semester"
                      name="semester"
                      value={formData.semester}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                    >
                      <option value="">Select semester</option>
                      {SEMESTER_OPTIONS.map((sem) => (
                        <option key={sem} value={sem}>
                          {sem}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Section 3: Academic Information */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Academic Information
                  </h2>
                </div>

                <div>
                  <label
                    htmlFor="profile-academic-info"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Academic Background &amp; Current Focus
                  </label>
                  <textarea
                    id="profile-academic-info"
                    name="academicInfo"
                    rows={3}
                    value={formData.academicInfo}
                    onChange={handleChange}
                    placeholder="Mention your current subjects, projects, academic interests, or study style..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </section>

              {/* Section 4: Learning Goals */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Target className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Learning Goals <span className="text-red-500">*</span>
                  </h2>
                </div>

                <div>
                  <p className="mb-3 text-sm text-slate-600">
                    Select your primary study goals:
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {PRESET_GOALS.map((goal) => {
                      const selected = formData.learningGoals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleArrayField('learningGoals', goal)}
                          className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                            selected
                              ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-goal-notes"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Additional Learning Goal Notes (Optional)
                  </label>
                  <input
                    id="profile-goal-notes"
                    name="learningGoalNotes"
                    type="text"
                    value={formData.learningGoalNotes}
                    onChange={handleChange}
                    placeholder="e.g. Prepare for midterm Linear Algebra & build a full-stack capstone"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </div>
              </section>

              {/* Section 5: Skill Assessment */}
              <section className="space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Skill Assessment
                  </h2>
                </div>

                <SubjectTagSelector
                  label="Subjects You Can Teach"
                  helperText="Pick subjects you feel confident explaining to a study partner."
                  suggestions={SUBJECT_SUGGESTIONS}
                  selected={formData.teachSubjects}
                  onChange={(subjects) => updateSubjectsField('teachSubjects', subjects)}
                  accent="indigo"
                />

                <SubjectTagSelector
                  label="Subjects You Are Good At"
                  helperText="Highlight subjects where you have strong academic performance."
                  suggestions={SUBJECT_SUGGESTIONS}
                  selected={formData.strongSubjects}
                  onChange={(subjects) => updateSubjectsField('strongSubjects', subjects)}
                  accent="indigo"
                />

                <SubjectTagSelector
                  label="Subjects You Need Help With"
                  helperText="Select subjects where you want peer guidance or practice."
                  suggestions={SUBJECT_SUGGESTIONS}
                  selected={formData.helpSubjects}
                  onChange={(subjects) => updateSubjectsField('helpSubjects', subjects)}
                  accent="purple"
                />

                {/* Academic Proficiency */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-indigo-600" />
                    <p className="text-sm font-semibold text-slate-800">
                      Academic Proficiency <span className="text-red-500">*</span>
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {PROFICIENCY_OPTIONS.map((option) => {
                      const active = formData.proficiency === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, proficiency: option.value }));
                            if (error) setError('');
                          }}
                          className={`rounded-xl border p-3.5 text-left transition-all ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                              : 'border-slate-200 bg-white hover:border-indigo-300'
                          }`}
                        >
                          <p
                            className={`text-sm font-bold ${
                              active ? 'text-indigo-700' : 'text-slate-900'
                            }`}
                          >
                            {option.value}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">{option.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Section 6: Preferred Study Availability & Mode */}
              <section className="space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Clock className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Study Availability &amp; Mode Preference
                  </h2>
                </div>

                <div>
                  <p className="mb-2.5 text-sm font-semibold text-slate-800">
                    Preferred Study Days <span className="text-red-500">*</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {DAYS_OF_WEEK.map((day) => {
                      const selected = formData.preferredDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleArrayField('preferredDays', day)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                            selected
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 text-sm font-semibold text-slate-800">
                    Preferred Time Slots <span className="text-red-500">*</span>
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {TIME_SLOTS.map((slot) => {
                      const selected = formData.timeSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => toggleArrayField('timeSlots', slot)}
                          className={`rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm ${
                            selected
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 text-sm font-semibold text-slate-800">
                    Online or Offline Study Preference <span className="text-red-500">*</span>
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {STUDY_MODE_OPTIONS.map((mode) => {
                      const active = formData.studyMode === mode.value;
                      return (
                        <button
                          key={mode.value}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, studyMode: mode.value }));
                            if (error) setError('');
                          }}
                          className={`rounded-xl border p-3.5 text-left transition-all ${
                            active
                              ? 'border-purple-600 bg-purple-50 ring-2 ring-purple-100'
                              : 'border-slate-200 bg-white hover:border-purple-300'
                          }`}
                        >
                          <p
                            className={`text-sm font-bold ${
                              active ? 'text-purple-700' : 'text-slate-900'
                            }`}
                          >
                            {mode.value}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">{mode.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
                <Link
                  to="/dashboard"
                  className="w-full rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Save className="h-4 w-4" />
                  {isSaving
                    ? 'Saving...'
                    : hasSavedProfile
                      ? 'Update Profile'
                      : 'Save Profile & Skills'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ProfileSetupPage;
