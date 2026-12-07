import { CheckCircle2, ShieldCheck } from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Protected Student Dashboard shell verifying active cookie-backed JWT authentication.
 * Additional dashboard widgets (profile, matches, requests, chats) will be added in Modules B-G.
 */
function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Authenticated Session (HTTP-Only JWT Cookie)
              </span>
              <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                Welcome to PeerSync, {user?.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{user?.email}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-indigo-800">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                Module A Complete
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Your student account is saved in MongoDB Atlas and protected via
                JWT session cookies and API key verification.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-800">Next Modules</p>
              <p className="mt-2 text-sm text-slate-600">
                Ready to build Module B (Student Academic Profile) and Module C
                (Skills &amp; Study Availability Assessment).
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default DashboardPage;
