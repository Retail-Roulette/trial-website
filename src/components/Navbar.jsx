import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { Logo } from './ui/Logo.jsx';

/** In-page anchor links. Shared with the footer so the two menus never drift apart. */
export const NAV_LINKS = [
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#explore', label: 'Explore Boxes' },
  { href: '#makers', label: 'Local Makers' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#mission', label: 'Our Mission' },
];

/**
 * Sticky site header with desktop links, a primary CTA, and an accessible mobile drawer.
 * @param {{ onSubscribe: () => void }} props
 */
export function Navbar({ onSubscribe }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Traps focus inside the drawer, closes it on Escape, and returns focus to the hamburger button afterward.
  const drawerRef = useFocusTrap(menuOpen, closeMenu);

  // On scroll: add a subtle shadow under the bar so it separates from the content.
  useEffect(() => {
    let frame = null;
    const update = () => {
      frame = null;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  // Scroll-spy: highlight the nav link for whichever section is in the middle of the screen.
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.querySelector(link.href)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveHref(`#${entry.target.id}`);
        });
      },
      // A thin band across the middle of the viewport decides which section is "current".
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    // Clear the highlight when scrolled back up to the hero.
    const hero = document.querySelector('#top');
    const heroObserver = new IntersectionObserver(([entry]) => entry.isIntersecting && setActiveHref(null), {
      rootMargin: '-45% 0px -50% 0px',
    });
    if (hero) heroObserver.observe(hero);
    return () => {
      observer.disconnect();
      heroObserver.disconnect();
    };
  }, []);

  // If the window is widened past the mobile breakpoint, close the drawer automatically.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1280px)');
    const handleChange = (event) => event.matches && setMenuOpen(false);
    desktop.addEventListener('change', handleChange);
    return () => desktop.removeEventListener('change', handleChange);
  }, []);

  function handleMobileCta() {
    setMenuOpen(false);
    onSubscribe();
  }

  return (
    <header
      className={`sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled ? 'bg-cream/95 shadow-[0_1px_0_rgba(28,25,23,0.1)] backdrop-blur-md' : 'bg-cream'
      }`}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8" aria-label="Main navigation">
        <a href="#top" className="rounded-lg" aria-label="Marlowby home">
          <Logo />
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((link) => {
            const active = link.href === activeHref;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={active ? 'location' : undefined}
                  className={`rounded-full px-3.5 py-2 text-sm font-bold transition duration-300 ${
                    active ? 'bg-sunny text-ink' : 'text-ink-soft hover:bg-sunny-light hover:text-ink'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSubscribe}
            className="btn-toy hidden items-center gap-2 rounded-full bg-tomato px-5 py-2.5 text-sm font-bold text-white hover:bg-tomato-dark sm:inline-flex"
          >
            Get Your First Box
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-full p-2.5 text-ink transition hover:bg-sand xl:hidden"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 animate-fade-in bg-ink/50" onClick={closeMenu} aria-hidden="true" />
          <div
            ref={drawerRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-sm animate-slide-in flex-col overflow-y-auto bg-cream p-6 shadow-2xl focus:outline-none"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={closeMenu}
                className="rounded-full p-2.5 transition hover:bg-sand"
                aria-label="Close navigation menu"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="mt-10">
              <ul className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={closeMenu}
                      className="block rounded-xl px-4 py-3 font-display text-2xl text-ink transition hover:bg-sand"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <button
              type="button"
              onClick={handleMobileCta}
              className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-tomato px-6 py-4 font-semibold text-white transition hover:bg-tomato-dark"
            >
              Get Your First Box
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
