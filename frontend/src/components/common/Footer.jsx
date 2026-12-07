import { GraduationCap, Mail, ShieldCheck } from 'lucide-react';

/**
 * Standard SaaS landing page footer with brand summary, navigation columns,
 * campus trust note, legal/policy links, and copyright notice.
 */
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-indigo-100 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                Peer<span className="text-indigo-400">Sync</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Intelligent peer learning partner matching for college students.
              Learn from each other. Grow together.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Built for Campus Communities
            </div>
          </div>

          {/* Product Column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#how-it-works" className="transition-colors hover:text-indigo-400">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#matching" className="transition-colors hover:text-indigo-400">
                  Compatibility Algorithm
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-indigo-400">
                  Core Features
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-indigo-400">
                  Frequently Asked Questions
                </a>
              </li>
            </ul>
          </div>

          {/* Learning Workflow Column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              For Students
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#features" className="transition-colors hover:text-indigo-400">
                  Academic Profile
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-indigo-400">
                  Skill &amp; Availability Setup
                </a>
              </li>
              <li>
                <a href="#matching" className="transition-colors hover:text-indigo-400">
                  Reciprocal Skill Matching
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-indigo-400">
                  Real-Time Partner Chat
                </a>
              </li>
            </ul>
          </div>

          {/* Support & Legal Column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Support &amp; Trust
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#faq" className="transition-colors hover:text-indigo-400">
                  Campus Code of Conduct
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-indigo-400">
                  Privacy &amp; Data Protection
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-indigo-400">
                  Terms of Service
                </a>
              </li>
              <li className="pt-1">
                <a
                  href="mailto:support@peersync.app"
                  className="inline-flex items-center gap-2 text-indigo-400 transition-colors hover:text-indigo-300"
                >
                  <Mail className="h-4 w-4" />
                  support@peersync.app
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {currentYear} PeerSync. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#faq" className="transition-colors hover:text-white">
              Privacy Policy
            </a>
            <a href="#faq" className="transition-colors hover:text-white">
              Terms
            </a>
            <span>Campus Vertical &middot; Reciprocal Peer Learning</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
