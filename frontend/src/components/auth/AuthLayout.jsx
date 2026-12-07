import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, GraduationCap } from 'lucide-react';

/**
 * Shared responsive authentication layout used by Login and Register pages.
 */
function AuthLayout({ title, subtitle, children }) {
  const highlights = [
    'Match with students whose strengths complement yours',
    'Transparent 50/25/15/10 compatibility scoring',
    'Real-time Socket.IO chat with accepted partners'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to PeerSync Home
          </Link>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-xl shadow-indigo-100/60 lg:grid-cols-5">
          {/* Brand Info Panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-indigo-600 to-purple-700 p-6 text-white sm:p-10 lg:col-span-2">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                  <GraduationCap className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight">PeerSync</span>
              </Link>

              <h2 className="mt-8 text-2xl font-bold leading-snug sm:text-3xl">
                Learn from each other. Grow together.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100">
                Connect with college peers across departments who complement your
                academic strengths, study schedule, and goals.
              </p>

              <ul className="mt-8 space-y-3.5 text-sm text-indigo-50">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-200" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-10 border-t border-white/15 pt-6 text-xs text-indigo-200">
              PeerSync Campus Platform &middot; Secure JWT Authentication
            </p>
          </div>

          {/* Form Panel */}
          <div className="p-6 sm:p-10 lg:col-span-3 lg:p-12">
            <div className="mx-auto max-w-md">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
              <div className="mt-8">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
