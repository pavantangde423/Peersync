import {
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users
} from 'lucide-react';

const FEATURES = [
  {
    title: 'Reciprocal Skill Matching',
    description:
      'Every recommendation is computed from real database records with transparent compatibility breakdowns.',
    icon: Sparkles
  },
  {
    title: 'Protected Student Accounts',
    description:
      'Secured with hashed passwords and JWT authentication so your academic profile stays private to signed-in students.',
    icon: ShieldCheck
  },
  {
    title: 'Controlled Connection Requests',
    description:
      'Send, accept, or decline peer requests with automatic duplicate prevention before sharing conversations.',
    icon: UserCheck
  },
  {
    title: 'Accepted-Only Real-Time Chat',
    description:
      'Instant Socket.IO messaging with timestamps, strictly unlocked only after both students accept the connection.',
    icon: MessageSquare
  },
  {
    title: 'Flexible Study Preferences',
    description:
      'Filter and pair naturally across online sessions, on-campus offline meetups, or hybrid study routines.',
    icon: Users
  },
  {
    title: 'All-in-One Student Dashboard',
    description:
      'Track top partner matches, incoming and sent requests, connected partners, and recent chats in one place.',
    icon: LayoutDashboard
  }
];

/**
 * Six-card grid highlighting PeerSync's core platform capabilities.
 */
function FeaturesSection() {
  return (
    <section id="features" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Core Features
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything students need to collaborate safely
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FeaturesSection;
