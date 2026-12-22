type Variant = 'thumbnail' | 'card' | 'og'

/**
 * Only populated, usable images from this CMS are rendered.
 *
 * Media URLs are stored with the canonical origin (https://lawyer.id.vn/...).
 * Sending that absolute URL through /_next/image makes the optimizer fetch the
 * canonical domain, which fails whenever the Worker is served from another host
 * (workers.dev, previews) or the domain is not yet pointed at the Worker. The
 * origin is therefore stripped so the browser requests the file from whichever
 * host served the page, and the image is rendered unoptimized: OpenNext resolves
 * relative optimizer URLs against static Assets only, where /api/media does not
 * exist. Payload's own resized variants keep cards light.
 */
export function cmsImage(value: unknown, variant?: Variant) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const media = value as Record<string, unknown>
  if (typeof media.url !== 'string' || typeof media.mimeType !== 'string' ||
      !/^image\/(jpeg|png|webp|avif|gif)$/.test(media.mimeType)) return null
  if (!isDimension(media.width) || !isDimension(media.height)) return null
  const alt = typeof media.alt === 'string' ? media.alt : ''
  const original = sameSitePath(media.url)
  if (!original) return null
  const sized = variant ? pickVariant(media.sizes, variant) : null
  if (sized) return { ...sized, alt, unoptimized: true as const }
  return { src: original, width: media.width as number, height: media.height as number, alt, unoptimized: true as const }
}

function isDimension(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function sameSitePath(value: string) {
  try {
    const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://lawyer.id.vn')
    const url = new URL(value, origin)
    if (url.origin !== origin.origin || !url.pathname.startsWith('/api/media/file/')) return null
    return url.pathname + url.search
  } catch {
    return null
  }
}

function pickVariant(sizes: unknown, variant: Variant) {
  if (!sizes || typeof sizes !== 'object') return null
  const size = (sizes as Record<string, unknown>)[variant]
  if (!size || typeof size !== 'object') return null
  const { url, width, height } = size as Record<string, unknown>
  if (typeof url !== 'string' || !isDimension(width) || !isDimension(height)) return null
  const src = sameSitePath(url)
  return src ? { src, width, height } : null
}
