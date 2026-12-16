import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CircleCheck, Lock, PartyPopper } from 'lucide-react';
import { cities, featuredCity, getCity } from '../data/citiesData.js';
import { billingCycles, plans } from '../data/plans.js';
import { formatPrice, getQuote } from '../lib/pricing.js';
import { sanitizeText, validateEmail, validateName, validateZip } from '../lib/validation.js';
import { Modal } from './ui/Modal.jsx';

/** Form fields: each has a validator, a sanitizing length limit, and input hints for browsers and phones. */
const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 60, validate: validateName },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 254, validate: validateEmail },
  {
    name: 'zip',
    label: 'Shipping ZIP code',
    type: 'text',
    autoComplete: 'postal-code',
    inputMode: 'numeric',
    maxLength: 10,
    validate: validateZip,
  },
];

/** A short, readable order number such as "MB-4K7Q2D". */
function createOrderNumber() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) code += chars[Math.floor(Math.random() * chars.length)];
  return `MB-${code}`;
}

/**
 * Sign-up / checkout dialog. It has two states: the form, then a confirmation screen.
 * No real payment happens: the "submit" is simulated so the site works without a backend.
 *
 * @param {{ initialPlanId: string, initialCycleId: string, initialCityId?: string, onClose: () => void }} props
 */
export function SubscribeModal({ initialPlanId, initialCycleId, initialCityId, onClose }) {
  // Every city box is available, so the shopper picks which one arrives first.
  const [cityId, setCityId] = useState(getCity(initialCityId)?.id ?? featuredCity.id);
  const city = getCity(cityId);
  const [planId, setPlanId] = useState(initialPlanId);
  const [cycleId, setCycleId] = useState(initialCycleId);
  const [values, setValues] = useState({ name: '', email: '', zip: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('form'); // 'form' | 'submitting' | 'success'
  const [order, setOrder] = useState(null);

  const inputRefs = useRef({});
  const successHeadingRef = useRef(null);
  const submitTimer = useRef(null);

  const quote = getQuote(planId, cycleId);

  // Cancel the simulated network request if the dialog closes mid-submit.
  useEffect(() => () => clearTimeout(submitTimer.current), []);

  // Move focus to the confirmation heading so screen-reader users hear the success message.
  useEffect(() => {
    if (status === 'success') successHeadingRef.current?.focus();
  }, [status]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    // Once a field has shown an error, re-check it as the user types so the message clears right away.
    if (errors[name]) {
      const field = FIELDS.find((f) => f.name === name);
      setErrors((current) => ({ ...current, [name]: field.validate(value) }));
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    if (!value) return; // Don't show errors just for tabbing past an empty field.
    const field = FIELDS.find((f) => f.name === name);
    setErrors((current) => ({ ...current, [name]: field.validate(value) }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    FIELDS.forEach((field) => {
      const message = field.validate(values[field.name]);
      if (message) nextErrors[field.name] = message;
    });
    setErrors(nextErrors);

    // Send focus to the first invalid field. Its error is linked with aria-describedby, so it's read aloud.
    const firstInvalid = FIELDS.find((field) => nextErrors[field.name]);
    if (firstInvalid) {
      inputRefs.current[firstInvalid.name]?.focus();
      return;
    }

    setStatus('submitting');
    submitTimer.current = setTimeout(() => {
      setOrder({
        number: createOrderNumber(),
        name: sanitizeText(values.name, 60),
        email: sanitizeText(values.email, 254),
        zip: sanitizeText(values.zip, 10),
        quote,
        city,
      });
      setStatus('success');
    }, 900);
  }

  return (
    <Modal onClose={onClose} labelledBy="subscribe-title" describedBy="subscribe-description">
      {status === 'success' && order ? (
        <Confirmation order={order} headingRef={successHeadingRef} onClose={onClose} />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr]">
          {/* Left: plan + details */}
          <div className="p-6 sm:p-8">
            <h2 id="subscribe-title" className="pr-10 font-display text-3xl font-semibold text-ink">
              Get your first box
            </h2>
            <p id="subscribe-description" className="mt-2 text-sm text-ink-soft">
              Choose a plan and tell us where to ship. Fields marked <span aria-hidden="true">*</span>
              <span className="sr-only">with an asterisk</span> are required.
            </p>

            <fieldset className="mt-6">
              <legend className="text-sm font-bold text-ink">Plan</legend>
              <div className="mt-2 grid gap-2">
                {plans.map((plan) => (
                  <label
                    key={plan.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato ${
                      plan.id === planId ? 'border-tomato bg-white' : 'border-sand-dark bg-cream hover:border-ink/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="plan"
                      value={plan.id}
                      checked={plan.id === planId}
                      onChange={() => setPlanId(plan.id)}
                      className="sr-only"
                    />
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                        plan.id === planId ? 'border-tomato bg-tomato text-white' : 'border-ink/30'
                      }`}
                      aria-hidden="true"
                    >
                      {plan.id === planId && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{plan.name}</span>
                      <span className="block text-xs text-ink-soft">{plan.label}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-ink">
                      {formatPrice(plan.basePrice)}
                      <span className="font-normal text-ink-soft">{plan.recurring ? '/mo' : ''}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {quote.plan.recurring ? (
              <fieldset className="mt-5">
                <legend className="text-sm font-bold text-ink">Billing</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {billingCycles.map((cycle) => (
                    <label
                      key={cycle.id}
                      className={`cursor-pointer rounded-full border-2 px-3.5 py-2 text-sm font-semibold transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato ${
                        cycle.id === cycleId ? 'border-ink bg-ink text-cream' : 'border-sand-dark text-ink-soft hover:border-ink/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="billing"
                        value={cycle.id}
                        checked={cycle.id === cycleId}
                        onChange={() => setCycleId(cycle.id)}
                        className="sr-only"
                      />
                      {cycle.label}
                      {cycle.discount > 0 && ` (−${Math.round(cycle.discount * 100)}%)`}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p className="mt-5 rounded-2xl bg-leaf-light p-3 text-sm text-leaf">
                The Weekender is a one-time purchase, so there’s no subscription and no billing cycle.
              </p>
            )}

            <div className="mt-6">
              <label htmlFor="field-city" className="block text-sm font-bold text-ink">
                {quote.plan.recurring ? 'First box city' : 'Box city'}
              </label>
              <select
                id="field-city"
                value={cityId}
                onChange={(event) => setCityId(event.target.value)}
                className="mt-1.5 w-full rounded-xl border-2 border-sand-dark bg-white px-4 py-3 text-base text-ink focus:border-ink focus:outline-none"
              >
                {cities.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}, {option.state}: {option.theme}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 space-y-4">
              {FIELDS.map((field) => {
                const error = errors[field.name];
                const errorId = `${field.name}-error`;
                return (
                  <div key={field.name}>
                    <label htmlFor={`field-${field.name}`} className="block text-sm font-bold text-ink">
                      {field.label} <span aria-hidden="true" className="text-tomato-dark">*</span>
                    </label>
                    <input
                      ref={(element) => {
                        inputRefs.current[field.name] = element;
                      }}
                      id={`field-${field.name}`}
                      name={field.name}
                      type={field.type}
                      inputMode={field.inputMode}
                      autoComplete={field.autoComplete}
                      maxLength={field.maxLength}
                      value={values[field.name]}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      required
                      aria-required="true"
                      aria-invalid={error ? 'true' : 'false'}
                      aria-describedby={error ? errorId : undefined}
                      className={`mt-1.5 w-full rounded-xl border-2 bg-white px-4 py-3 text-base text-ink transition focus:outline-none ${
                        error ? 'border-tomato-dark' : 'border-sand-dark focus:border-ink'
                      }`}
                    />
                    {error && (
                      <p id={errorId} className="mt-1.5 text-sm font-semibold text-tomato-dark">
                        <span aria-hidden="true">⚠ </span>
                        {error}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: order summary */}
          <div className="flex flex-col bg-sand p-6 sm:p-8 md:rounded-r-3xl">
            <h3 className="font-display text-xl font-semibold text-ink">Order summary</h3>
            <OrderLines quote={quote} />

            <p className="mt-4 text-xs leading-relaxed text-ink-soft">
              {quote.plan.recurring ? 'Your first box' : 'Your box'}:{' '}
              <strong className="text-ink">
                {city.name}, {city.state}
              </strong>
              , shipping within 5 business days.{quote.plan.recurring && ' Pick any city for the months after.'}
            </p>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-toy mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-tomato px-6 py-4 font-semibold text-white transition hover:bg-tomato-dark disabled:cursor-wait disabled:opacity-80"
            >
              {status === 'submitting' ? (
                'Processing…'
              ) : (
                <>
                  {quote.plan.recurring ? 'Start Subscription' : 'Order Gift Box'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-soft">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Demo checkout. No payment is collected.
            </p>
          </div>
        </form>
      )}
    </Modal>
  );
}

/** Itemized price breakdown, used in both the form and the confirmation. */
function OrderLines({ quote }) {
  const rows = [
    [quote.plan.name, quote.plan.recurring ? quote.cycle.label : 'One-time'],
    [`${quote.boxes} ${quote.boxes === 1 ? 'box' : 'boxes'} × ${formatPrice(quote.plan.basePrice)}`, formatPrice(quote.subtotal)],
  ];
  if (quote.savings > 0) rows.push([`Prepaid discount (${Math.round(quote.cycle.discount * 100)}%)`, `−${formatPrice(quote.savings)}`]);
  rows.push(['Shipping', quote.shipping > 0 ? formatPrice(quote.shipping) : 'Free']);

  return (
    <>
      <dl className="mt-4 space-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-semibold text-ink tabular-nums">{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-sand-dark pt-3 text-base">
          <dt className="font-bold text-ink">Due today</dt>
          <dd className="font-display text-xl font-semibold text-ink tabular-nums">{formatPrice(quote.total)}</dd>
        </div>
      </dl>
      {quote.plan.recurring && (
        <p className="mt-2 text-xs text-ink-soft">
          Renews at {formatPrice(quote.total - quote.shipping)} every {quote.cycle.shortLabel}. Cancel anytime.
        </p>
      )}
    </>
  );
}

/** Success screen shown after a valid submission. */
function Confirmation({ order, headingRef, onClose }) {
  const firstName = order.name.split(' ')[0];
  return (
    <div className="p-6 text-center sm:p-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf text-cream">
        <PartyPopper className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2 id="subscribe-title" ref={headingRef} tabIndex={-1} className="mt-5 font-display text-3xl font-semibold text-ink focus:outline-none sm:text-4xl">
        Welcome to the Marlowby Community!
      </h2>
      <p id="subscribe-description" className="mx-auto mt-3 max-w-md text-ink-soft">
        Thanks, {firstName}! Your {order.quote.plan.name} order is confirmed. We’ve sent a receipt to{' '}
        <strong className="break-all text-ink">{order.email}</strong>.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-3xl bg-sand p-6 text-left">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-ink">Order {order.number}</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-leaf-light px-2.5 py-1 text-xs font-bold text-leaf">
            <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" /> Confirmed
          </span>
        </div>
        <OrderLines quote={order.quote} />
        <p className="mt-4 border-t border-sand-dark pt-4 text-sm text-ink-soft">
          Shipping to ZIP <strong className="text-ink">{order.zip}</strong>. Your box,{' '}
          <strong className="text-ink">
            {order.city.name}: “{order.city.theme}”
          </strong>
          , ships within 5 business days.
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-8 rounded-full bg-ink px-8 py-3.5 font-semibold text-cream transition hover:bg-ink/85"
      >
        Back to exploring
      </button>
    </div>
  );
}
