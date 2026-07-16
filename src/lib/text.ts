/**
 * Text-excerpt helpers shared by listing cards and meta descriptions.
 *
 * `firstSentence` exists because naive `split('.')[0]` cut monetary figures at
 * their decimal point — "The contractor recovered USD 3.8M" became
 * "The contractor recovered USD 3." on the flagship Experience listing
 * (QA-LID-006/012). A sentence boundary is a period followed by whitespace or
 * end-of-string — never a period followed by a digit.
 */
export function firstSentence(text: string): string {
  // Excerpt contexts are plain text — drop any `**bold**` markers.
  const trimmed = text.replace(/\*\*/g, '').trim()
  // First "." that is followed by whitespace or end of string (decimals like
  // "3.8M" have a digit after the dot, so they never match).
  const match = trimmed.match(/^[\s\S]*?\.(?=\s|$)/)
  return match ? match[0].trim() : trimmed
}

/**
 * Convert the `**bold**` markers used throughout the static article data into
 * <strong> HTML. The section renderer already did this; intros, author notes,
 * and experience bodies rendered the raw asterisks to readers
 * (QA-LID-034/037/043). Keep in sync with the section-body renderer.
 */
export function inlineBoldToHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-primary">$1</strong>')
    .replace(/\n/g, '<br />')
}

/**
 * Truncate at a word boundary within `max` chars, appending an ellipsis —
 * replaces hard `.slice(0, 160)` cuts that chopped meta descriptions mid-word
 * ("...final order incorporat") (QA-LID-041).
 */
export function truncateAtWord(text: string, max = 155): string {
  const trimmed = text.trim()
  if (trimmed.length <= max) return trimmed
  const cut = trimmed.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  const base = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.–—-]+$/, '')
  return `${base}…`
}
