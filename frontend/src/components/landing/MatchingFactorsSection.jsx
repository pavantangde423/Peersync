import { BookOpen, Clock, Repeat, Target } from 'lucide-react';

const MATCHING_FACTORS = [
  {
    title: 'Mutual Skill Compatibility',
    weight: '50%',
    description:
      'Compares both directions of learning benefit: subjects you can teach that your peer needs, and subjects they can teach that you need.',
    icon: Repeat
  },
  {
    title: 'Availability Overlap',
    weight: '25%',
    description:
      'Matches preferred study days, time slots, and online or offline session preferences so you can actually meet consistently.',
    icon: Clock
  },
  {
    title: 'Learning Goal Compatibility',
    weight: '15%',
    description:
      'Aligns students working toward similar academic milestones—exam prep, coursework mastery, or collaborative problem solving.',
    icon: Target
  },
  {
    title: 'Common Subjects',
    weight: '10%',
    description:
      'Adds weight for shared courses or foundational subjects that create a strong academic context for regular study sessions.',
    icon: BookOpen
  }
];

/**
 * Displays the four weighted factors behind PeerSync's compatibility algorithm.
 */
function MatchingFactorsSection() {
  return (
    <section id="matching" className="bg-indigo-50/50 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Intelligent Matching Engine
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Transparent compatibility, never guesswork
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every compatibility score is computed from live database records across
            four weighted academic factors.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MATCHING_FACTORS.map((factor) => {
            const Icon = factor.icon;
            return (
              <div
                key={factor.title}
                className="flex flex-col rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-bold text-purple-700">
                    {factor.weight}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">
                  {factor.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {factor.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default MatchingFactorsSection;
