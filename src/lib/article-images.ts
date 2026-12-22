/**
 * Per-article hero images (23/12/2026 audit).
 *
 * In July every article reused one of two shared photographs
 * (`articleHeroInvestor` / `articleHeroExpat`). Each published article now has
 * its own editorial still life (generated, no people, no text), stored in
 * `public/images/articles/`. A new CMS article without its own uploaded image
 * falls back to the image of its category, so it still looks finished.
 */
export type ArticleCategory = 'investor' | 'expat' | 'lawfirm' | 'industry'

type ArticleImage = { src: string; alt: string }

const dir = '/images/articles/'

export const ARTICLE_IMAGES: Record<string, ArticleImage> = {
  'vietnam-foreign-investment-law-2026': {
    src: dir + 'vietnam-foreign-investment-law-2026.webp',
    alt: 'Bound statute volumes beside a brass desk lamp, Ho Chi Minh City skyline at dusk',
  },
  'protecting-ip-vietnam': {
    src: dir + 'protecting-ip-vietnam.webp',
    alt: 'Brass padlock on a leather portfolio beside rolled technical drawings',
  },
  'representative-office-vs-subsidiary-vietnam': {
    src: dir + 'representative-office-vs-subsidiary-vietnam.webp',
    alt: 'Two brass keys of different sizes on a marble desk in a city office',
  },
  'exit-strategies-foreign-investors-vietnam': {
    src: dir + 'exit-strategies-foreign-investors-vietnam.webp',
    alt: 'Office corridor leading to an open glass door and morning light',
  },
  'top-legal-risks-foreign-investors-vietnam': {
    src: dir + 'top-legal-risks-foreign-investors-vietnam.webp',
    alt: 'Chess board mid-game by a window over the Saigon River at dusk',
  },
  'due-diligence-checklist-vietnam': {
    src: dir + 'due-diligence-checklist-vietnam.webp',
    alt: 'Tabbed document binders with a magnifying glass and fountain pen',
  },
  'arrested-in-vietnam-foreign-national': {
    src: dir + 'arrested-in-vietnam-foreign-national.webp',
    alt: 'Travel document wallet and a key on a table in a quiet waiting room',
  },
  'prenuptial-agreements-vietnam': {
    src: dir + 'prenuptial-agreements-vietnam.webp',
    alt: 'Two gold wedding bands resting on a closed folder',
  },
  'child-custody-across-borders-vietnam': {
    src: dir + 'child-custody-across-borders-vietnam.webp',
    alt: "A child's backpack and soft toy on an airport bench by the window",
  },
  'getting-divorced-vietnam-foreigner-guide': {
    src: dir + 'getting-divorced-vietnam-foreigner-guide.webp',
    alt: 'A single coffee cup on a long empty table in a city apartment',
  },
  'buying-property-vietnam-foreigner': {
    src: dir + 'buying-property-vietnam-foreigner.webp',
    alt: 'New apartment keys on a window sill overlooking residential towers',
  },
  'enforcement-foreign-judgments-vietnam': {
    src: dir + 'enforcement-foreign-judgments-vietnam.webp',
    alt: "Judge's gavel on a conference table with a desk globe behind",
  },
  'vietnam-court-system-common-law-differences': {
    src: dir + 'vietnam-court-system-common-law-differences.webp',
    alt: 'Empty courtroom with wooden benches and tall shuttered windows',
  },
  'cross-border-service-of-process-vietnam': {
    src: dir + 'cross-border-service-of-process-vietnam.webp',
    alt: 'Sealed envelopes and a brass compass on an antique world map',
  },
  'enforcement-foreign-arbitral-awards-vietnam': {
    src: dir + 'enforcement-foreign-arbitral-awards-vietnam.webp',
    alt: 'Empty arbitration hearing room with a city view at dusk',
  },
  'instructing-local-counsel-vietnam': {
    src: dir + 'instructing-local-counsel-vietnam.webp',
    alt: 'Conference table set with notepads and pens for a two-party meeting',
  },
  'vietnam-real-estate-foreign-investment': {
    src: dir + 'vietnam-real-estate-foreign-investment.webp',
    alt: 'Tower crane over a high-rise under construction across the river in Ho Chi Minh City',
  },
  'vietnam-fintech-regulations': {
    src: dir + 'vietnam-fintech-regulations.webp',
    alt: 'A blank metal payment card and a smartphone on a marble counter at night',
  },
}

export const CATEGORY_IMAGES: Record<ArticleCategory, ArticleImage> = {
  investor: {
    src: dir + 'fallback-investor.webp',
    alt: "View over Ho Chi Minh City's financial district at blue hour",
  },
  expat: {
    src: dir + 'fallback-expat.webp',
    alt: 'Tree-lined colonial boulevard in central Ho Chi Minh City in the morning',
  },
  lawfirm: {
    src: dir + 'fallback-lawfirm.webp',
    alt: 'Law books on a wooden library shelf under a brass lamp',
  },
  industry: {
    src: dir + 'fallback-industry.webp',
    alt: 'Industrial park on the edge of Ho Chi Minh City at dawn',
  },
}
