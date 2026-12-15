/**
 * Client-side input sanitizing and validation.
 *
 * Security note: React already escapes any text it renders, so typed input can't inject HTML.
 * We still sanitize as a second layer of defense, so the data would be safe to send to a server later:
 *   1. strip characters used in HTML/script injection ( < > ` ) and invisible control characters
 *   2. collapse repeated whitespace and trim
 *   3. cap the length
 */

// Matches ASCII control characters (except tab/newline) and the "<", ">" and "`" characters.
const UNSAFE_CHARS = /[<>`\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeText(value, maxLength = 100) {
  return value.replace(UNSAFE_CHARS, '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

/** Letters (including accented ones like "é"), spaces, apostrophes, hyphens and periods. */
const NAME_PATTERN = /^[\p{L}][\p{L} .'-]*$/u;
/** A practical email check: something@domain.tld with no spaces. */
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
/** U.S. ZIP code: 12345 or 12345-6789. */
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;

/** Each validator returns an error message, or an empty string when the value is valid. */
export function validateName(value) {
  const name = sanitizeText(value, 60);
  if (!name) return 'Please enter your full name.';
  if (name.length < 2) return 'Name must be at least 2 characters.';
  if (!NAME_PATTERN.test(name)) return 'Name can only include letters, spaces, apostrophes, hyphens and periods.';
  return '';
}

export function validateEmail(value) {
  const email = sanitizeText(value, 254);
  if (!email) return 'Please enter your email address.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address, like name@example.com.';
  return '';
}

export function validateZip(value) {
  const zip = sanitizeText(value, 10);
  if (!zip) return 'Please enter your shipping ZIP code.';
  if (!ZIP_PATTERN.test(zip)) return 'Enter a valid 5-digit U.S. ZIP code, like 97214.';
  return '';
}
