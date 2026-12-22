/**
 * Flag component — renders a packaged SVG served by this Worker.
 *
 * Why: emoji flags rely on the OS having a flag-emoji font. Windows, by default,
 * does not — so 🇺🇸 renders as the regional-indicator letters "US". This component
 * always renders a real flag image regardless of OS or browser.
 *
 * Accepts either:
 *  - `code` (lowercase ISO 3166-1 alpha-2, e.g. "us", "vn") — preferred
 *  - `emoji` (the flag emoji, e.g. "🇺🇸") — auto-converted
 */

interface FlagProps {
  code?: string
  emoji?: string
  alt?: string
  className?: string
  /**
   * Width of the scalable flag in CSS pixels. Default 40.
   */
  size?: number
  /** Style override for advanced cases (positioning, opacity, etc.). */
  style?: React.CSSProperties
}

const PACKAGED_FLAGS = new Set(["au", "ca", "ch", "cn", "de", "es", "fr", "gb", "in", "it", "jp", "kr", "my", "nl", "nz", "se", "sg", "th", "tw", "us", "vn"])

function emojiToCountryCode(emoji: string): string | null {
  // Each regional indicator is U+1F1E6 (= 'A') through U+1F1FF (= 'Z').
  // A flag emoji is exactly two such code points.
  const codePoints = Array.from(emoji).map((c) => c.codePointAt(0) ?? 0)
  if (codePoints.length !== 2) return null
  const [a, b] = codePoints
  if (a < 0x1f1e6 || a > 0x1f1ff) return null
  if (b < 0x1f1e6 || b > 0x1f1ff) return null
  const charA = String.fromCharCode(0x41 + (a - 0x1f1e6))
  const charB = String.fromCharCode(0x41 + (b - 0x1f1e6))
  return (charA + charB).toLowerCase()
}

export default function Flag({
  code,
  emoji,
  alt,
  className = '',
  size = 40,
  style,
}: FlagProps) {
  const resolvedCode = code?.toLowerCase() ?? (emoji ? emojiToCountryCode(emoji) : null)
  if (!resolvedCode || !PACKAGED_FLAGS.has(resolvedCode)) return null

  const src = `/images/flags/${resolvedCode}.svg`

  return (
    <img
      src={src}
      alt={alt ?? `${resolvedCode.toUpperCase()} flag`}
      className={className}
      style={{ width: size, height: 'auto', ...style }}
      loading="lazy"
      decoding="async"
    />
  )
}
