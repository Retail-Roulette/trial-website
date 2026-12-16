import { useState } from 'react';
import { ArrowRight, AtSign, CircleCheck, Mail } from 'lucide-react';
import { sanitizeText, validateEmail } from '../lib/validation.js';
import { NAV_LINKS } from './Navbar.jsx';
import { Logo } from './ui/Logo.jsx';

/** Marlowby is a concept brand with no real accounts, so these are labeled as example links to each platform. */
const SOCIAL_LINKS = [
  { platform: 'Instagram', href: 'https://www.instagram.com/' },
  { platform: 'TikTok', href: 'https://www.tiktok.com/' },
  { platform: 'Pinterest', href: 'https://www.pinterest.com/' },
];

/**
 * Footer with a validated newsletter form ("Suggest Our Next City"), quick links,
 * and social links.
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
          {/* Brand */}
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/80">
              Explore your city, one box at a time. Local goods from independent U.S. makers, delivered monthly.
            </p>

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
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li className="inline-flex items-center gap-2 text-cream/85">
                <Mail className="h-4 w-4 text-sunny" aria-hidden="true" />
                hello@marlowby.com
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-cream/75">
              Example links: Marlowby is a concept brand, so these open each platform’s homepage and the email address is
              a sample.
            </p>
          </div>

          <NewsletterForm />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/15 pt-8 text-xs text-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Marlowby. All rights reserved.</p>
          <p>
            Marlowby is a concept brand created for a web design competition. The businesses shown in each city
            box are real independent businesses listed on OpenStreetMap. They aren’t affiliated with Marlowby and
            haven’t endorsed this project.
          </p>
        </div>
      </div>
    </footer>
  );
}

/** "Suggest Our Next City" newsletter signup with inline validation. */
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
      <h3 className="text-xs font-bold tracking-[0.18em] text-sunny uppercase">Suggest Our Next City</h3>
      <p className="mt-4 text-sm leading-relaxed text-cream/80">
        Get local business spotlights, new-city news and members-only offers. Tell us where we should go next.
      </p>

      {submitted ? (
        <p role="status" className="mt-5 flex items-start gap-3 rounded-2xl bg-leaf p-4 text-sm text-cream">
          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            You’re on the list!{' '}
            {submitted.guess ? `Thanks for suggesting “${submitted.guess}”. ` : ''}
            Watch your inbox at <strong className="break-all">{submitted.email}</strong> for local business spotlights and new-city news.
          </span>
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3">
          <div>
            <label htmlFor="newsletter-guess" className="block text-sm font-semibold text-cream">
              City you’d like us to add <span className="font-normal text-cream/75">(optional)</span>
            </label>
            <input
              id="newsletter-guess"
              type="text"
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              maxLength={40}
              placeholder="e.g. Tucson, AZ"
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
