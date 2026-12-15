import { useCallback, useState } from 'react';
import { AboutMission } from './components/AboutMission.jsx';
import { CityBoxExplorer } from './components/CityBoxExplorer.jsx';
import { Footer } from './components/Footer.jsx';
import { Hero } from './components/Hero.jsx';
import { HowItWorks } from './components/HowItWorks.jsx';
import { MakerSpotlight } from './components/MakerSpotlight.jsx';
import { Navbar } from './components/Navbar.jsx';
import { PricingPlans } from './components/PricingPlans.jsx';
import { SkipLink } from './components/SkipLink.jsx';
import { SubscribeModal } from './components/SubscribeModal.jsx';

/**
 * Root component. It owns the sign-up modal state so that any button on the page
 * (navbar, explorer, pricing cards, footer) can open it, optionally with a plan pre-selected.
 */
export default function App() {
  // null = closed; otherwise the plan and billing cycle the modal should open with.
  const [checkout, setCheckout] = useState(null);

  const openSubscribe = useCallback((planId = 'explorer', cycleId = 'monthly') => {
    setCheckout({ planId, cycleId });
  }, []);
  const closeSubscribe = useCallback(() => setCheckout(null), []);

  // Buttons that don't pick a plan open the modal with the most popular plan.
  const openDefault = useCallback(() => openSubscribe(), [openSubscribe]);

  return (
    <>
      <SkipLink />
      <Navbar onSubscribe={openDefault} />

      {/* tabIndex={-1} lets the skip link move keyboard focus here, not just scroll. */}
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <HowItWorks />
        <CityBoxExplorer onSubscribe={openDefault} />
        <MakerSpotlight />
        <PricingPlans onSelectPlan={openSubscribe} />
        <AboutMission />
      </main>

      <Footer onSubscribe={() => openSubscribe('weekender', 'monthly')} />

      {/* Rendering the modal only while open means its form state resets each time it opens. */}
      {checkout && (
        <SubscribeModal initialPlanId={checkout.planId} initialCycleId={checkout.cycleId} onClose={closeSubscribe} />
      )}
    </>
  );
}
