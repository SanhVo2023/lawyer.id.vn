import type { Media } from '@/payload-types'
import { IMAGES, type ImageId } from './images'
import { cmsImage } from './cms-image'
import { FALLBACK_IMAGE } from './fallback-image'

export function editorialImage(media?: number | Media | null, legacyId?: string | null, variant?: 'card') {
  const image = cmsImage(media, variant)
  if (image) return image
  if (legacyId && Object.hasOwn(IMAGES, legacyId)) return { src: IMAGES[legacyId as ImageId].cdn, alt: '', unoptimized: false }
  return { src: FALLBACK_IMAGE, alt: '', unoptimized: false }
}
