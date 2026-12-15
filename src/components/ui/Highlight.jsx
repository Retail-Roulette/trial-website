/** Escapes characters that have special meaning in regular expressions, so user input is matched literally. */
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Wraps the parts of `text` that match the search `query` in a <mark>, so users can see why a result appeared.
 * React renders each piece as plain text, so this can never inject HTML.
 */
export function Highlight({ text, query }) {
  const trimmed = query.trim();
  if (!trimmed) return text;

  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, 'gi'));
  return parts.map((part, index) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark key={index} className="rounded bg-terracotta-light px-0.5 text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
