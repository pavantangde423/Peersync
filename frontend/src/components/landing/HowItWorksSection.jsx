const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Build Your Academic Profile',
    description:
      'Sign up with your college, course, department, semester, and learning goals so peers understand your academic background.'
  },
  {
    step: '02',
    title: 'List Skills, Needs & Schedule',
    description:
      'Select subjects you can teach, subjects where you want help, your proficiency level, and your preferred online or offline times.'
  },
  {
    step: '03',
    title: 'Match, Connect & Study Live',
    description:
      'Review ranked compatibility scores with clear reasons, send a connection request, and chat in real time once accepted.'
  }
];

/**
 * Three-step student onboarding workflow section.
 */
function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Simple Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Start learning together in 3 easy steps
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Designed so any college student can set up their profile and discover
            compatible partners in minutes.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-indigo-100 bg-white p-7 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
