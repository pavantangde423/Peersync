import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import HeroSection from '../components/landing/HeroSection.jsx';
import HowItWorksSection from '../components/landing/HowItWorksSection.jsx';
import MatchingFactorsSection from '../components/landing/MatchingFactorsSection.jsx';
import FeaturesSection from '../components/landing/FeaturesSection.jsx';
import FaqSection from '../components/landing/FaqSection.jsx';
import CtaSection from '../components/landing/CtaSection.jsx';

/**
 * Main PeerSync Landing Page composing modular section components.
 */
function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <MatchingFactorsSection />
        <FeaturesSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;
