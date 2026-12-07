import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Bottom call-to-action banner directing students to register or sign in.
 */
function CtaSection() {
  return (
    <section id="get-started" className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to find your ideal study partner?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-indigo-100">
            Create your PeerSync student profile, share what you can teach and what you
            want to learn, and start connecting on campus.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
            >
              Create Free Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CtaSection;
