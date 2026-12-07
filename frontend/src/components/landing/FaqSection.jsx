import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    question: 'How is PeerSync different from regular student groups?',
    answer:
      'Instead of random group chats, PeerSync focuses on reciprocal learning: pairing students whose strengths and weaknesses complement each other so both benefit equally.'
  },
  {
    question: 'How are compatibility scores calculated?',
    answer:
      'Scores are calculated strictly from saved profile, skill, and availability records using four transparent weights: 50% mutual skill match, 25% schedule overlap, 15% learning goals, and 10% common subjects.'
  },
  {
    question: 'Who can message me on PeerSync?',
    answer:
      'Only students whose connection request you have accepted (or who accepted yours) can open a real-time chat with you.'
  },
  {
    question: 'Can I choose online or on-campus study sessions?',
    answer:
      'Yes. During skill and availability setup, you choose your preferred days, time slots, and whether you prefer online, offline, or hybrid study.'
  }
];

/**
 * Interactive FAQ accordion for new students exploring PeerSync.
 */
function FaqSection() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <section id="faq" className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            FAQ
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Common questions from students
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-xl border border-indigo-100 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 sm:text-base"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-indigo-600 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
