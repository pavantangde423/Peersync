import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

/**
 * Hero section introducing PeerSync's reciprocal peer learning concept
 * with an illustrative Python <-> Mathematics example card.
 */
function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-purple-50/40 to-white pt-14 pb-20 sm:pt-20 sm:pb-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-purple-600" />
            Intelligent Peer Learning Partner Matching
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-tight">
            Learn from each other.{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Grow together.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            PeerSync connects college students with complementary academic strengths.
            Teach the subjects you know well, get help where you need it, and study
            with partners who match your schedule and goals.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700"
            >
              Find Your Study Partner
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-white px-6 py-3.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              See How It Works
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-indigo-600" />
              50/25/15/10 transparent scoring
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-indigo-600" />
              Online &amp; on-campus modes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-indigo-600" />
              Accepted-only live chat
            </span>
          </div>
        </div>

        {/* Concept Example Card */}
        <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-xl shadow-indigo-100/60 sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Concept Example
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                How Reciprocal Matching Works
              </h2>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              2-Way Benefit
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <p className="text-xs font-semibold uppercase text-indigo-600">Student A</p>
              <p className="mt-1 font-semibold text-slate-900">Strong in Python</p>
              <p className="mt-2 text-sm text-slate-600">
                Can teach <span className="font-medium text-slate-900">Python</span> and needs
                help with <span className="font-medium text-purple-700">Mathematics</span>.
              </p>
            </div>

            <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4">
              <p className="text-xs font-semibold uppercase text-purple-600">Student B</p>
              <p className="mt-1 font-semibold text-slate-900">Strong in Mathematics</p>
              <p className="mt-2 text-sm text-slate-600">
                Can teach <span className="font-medium text-slate-900">Mathematics</span> and
                needs help with <span className="font-medium text-indigo-700">Python</span>.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
              <span>Why PeerSync Pairs Them</span>
              <span className="text-indigo-600">Mutual Match</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 sm:text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
                Both students teach one subject and learn one subject
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
                Ranked alongside schedule overlap, study goals &amp; common subjects
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
