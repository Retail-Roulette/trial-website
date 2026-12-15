import { useState } from 'react';
import { Accessibility, ArrowRight, AtSign, CircleCheck, Mail } from 'lucide-react';
import { sanitizeText, validateEmail } from '../lib/validation.js';
import { NAV_LINKS } from './Navbar.jsx';
import { Logo } from './ui/Logo.jsx';

const SOCIAL_LINKS = [
  { platform: 'Instagram', handle: '@marlowbybox', href: 'https://www.instagram.com/' },
  { platform: 'TikTok', handle: '@marlowbybox', href: 'https://www.tiktok.com/' },
  { platform: 'Pinterest', handle: '/marlowby', href: 'https://www.pinterest.com/' },
];

/**
 * Footer with a validated newsletter form ("Guess Next Month's City"), quick links,
 * an accessibility statement, and social links.
 * @param {{ onSubscribe: () => void }} props
 */
export function Footer({ onSubscribe }) {
  return (
    <footer className="on-dark bg-ink text-cream" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Site footer
      </h2>

      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
          {/* Brand + accessibility statement */}
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/80">
              Explore your city, one box at a time. Local goods from independent U.S. makers, delivered monthly.
            </p>

            <details className="group mt-6 max-w-xs rounded-2xl border border-cream/20 p-4 text-sm">
              <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-cream [&::-webkit-details-marker]:hidden">
                <Accessibility className="h-5 w-5 shrink-0 text-sunny" aria-hidden="true" />
                Accessibility Statement
                <span className="ml-auto rounded-full bg-cream/10 px-2 py-0.5 text-xs">WCAG 2.1 AA</span>
              </summary>
              <p className="mt-3 leading-relaxed text-cream/80">
                Marlowby is designed to meet WCAG 2.1 Level AA. The site supports full keyboard navigation, screen
                readers, reduced-motion preferences and high-contrast text. If anything gets in your way, email{' '}
                <span className="font-semibold text-cream">access@marlowby.com</span> and we’ll fix it.
              </p>
            </details>
          </div>

          {/* Quick links */}
          <nav aria-labelledby="footer-explore">
            <h3 id="footer-explore" className="text-xs font-bold tracking-[0.18em] text-sunny uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-cream/85 transition hover:text-cream hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button type="button" onClick={onSubscribe} className="text-cream/85 transition hover:text-cream hover:underline">
                  Give a Gift Box
                </button>
              </li>
            </ul>
          </nav>

          {/* Social */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.18em] text-sunny uppercase">Follow Along</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-cream/85 transition hover:text-cream hover:underline"
                  >
                    <AtSign className="h-4 w-4 text-sunny" aria-hidden="true" />
                    {social.platform}
                    <span className="text-cream/70">{social.handle}</span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li className="inline-flex items-center gap-2 text-cream/85">
                <Mail className="h-4 w-4 text-sunny" aria-hidden="true" />
                hello@marlowby.com
              </li>
            </ul>
          </div>

          <NewsletterForm />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/15 pt-8 text-xs text-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Marlowby. All rights reserved.</p>
          <p>
            Marlowby is a concept brand created for a web design competition. Box makers, products and quotes are
            illustrative. “Local spots to try” are real independent businesses from OpenStreetMap, shown as
            recommendations only.
          </p>
        </div>
      </div>
    </footer>
  );
}

/** "Guess Next Month's City" newsletter signup with inline validation. */
function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [guess, setGuess] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const message = validateEmail(email);
    setError(message);
    if (message) {
      event.currentTarget.querySelector('#newsletter-email')?.focus();
      return;
    }
    setSubmitted({ email: sanitizeText(email, 254), guess: sanitizeText(guess, 40) });
  }

  return (
    <div>
      <h3 className="text-xs font-bold tracking-[0.18em] text-sunny uppercase">Guess Next Month’s City</h3>
      <p className="mt-4 text-sm leading-relaxed text-cream/80">
        Get city reveals, maker stories and members-only offers. Guess correctly and you’ll be entered to win a free box.
      </p>

      {submitted ? (
        <p role="status" className="mt-5 flex items-start gap-3 rounded-2xl bg-leaf p-4 text-sm text-cream">
          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            You’re on the list!{' '}
            {submitted.guess ? `We’ve logged your guess: “${submitted.guess}”. ` : ''}
            Watch your inbox at <strong className="break-all">{submitted.email}</strong> for the reveal on the 1st.
          </span>
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3">
          <div>
            <label htmlFor="newsletter-guess" className="block text-sm font-semibold text-cream">
              Your city guess <span className="font-normal text-cream/75">(optional)</span>
            </label>
            <input
              id="newsletter-guess"
              type="text"
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              maxLength={40}
              placeholder="e.g. Savannah, GA"
              className="mt-1.5 w-full rounded-xl border-2 border-cream/25 bg-cream/10 px-4 py-3 text-base text-cream placeholder:text-cream/60 focus:border-cream focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="newsletter-email" className="block text-sm font-semibold text-cream">
              Email address <span aria-hidden="true">*</span>
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError(validateEmail(event.target.value));
                }}
                maxLength={254}
                required
                aria-required="true"
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? 'newsletter-error' : undefined}
                placeholder="you@example.com"
                className={`min-w-0 flex-1 rounded-xl border-2 bg-cream/10 px-4 py-3 text-base text-cream placeholder:text-cream/60 focus:outline-none ${
                  error ? 'border-tomato-light' : 'border-cream/25 focus:border-cream'
                }`}
              />
              <button
                type="submit"
                className="btn-toy inline-flex items-center justify-center gap-2 rounded-xl bg-tomato px-5 py-3 font-semibold text-white transition hover:bg-tomato-dark"
              >
                Sign Up
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {error && (
              <p id="newsletter-error" className="mt-1.5 text-sm font-semibold text-sunny">
                <span aria-hidden="true">⚠ </span>
                {error}
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
