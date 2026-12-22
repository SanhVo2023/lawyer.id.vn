/**
 * Single source of truth for the identity facts referenced across the site.
 * Used by: CredentialsBlock, JurisdictionsRow, MeetCounsel, contact pages,
 * SEO metadata helpers, and JSON-LD generators.
 *
 * Address block is post-2025 administrative-merger official EN canonical text
 * sourced from workspace-root `address.txt`. Contact info (phone, hours, direct
 * email, credentials, jurisdictions) reflects Round 2 owner-review revisions
 * (Feedback round 2.xlsx sheet `3.-lawyer.id.vn`, 17/5/2026). Do not paraphrase.
 */

export const IDENTITY = {
  name: 'Vo Thien Hien',
  // Kept exactly as on the approved July 2026 site (port of 15/12/2026). The
  // November version showed 'Võ Thiện Hiển' here; that is an open owner decision.
  vietnameseName: 'Vo Thien Hien',
  title: 'Managing Partner',
  // Brand standard 24/11/2026 (docs/jurion-brand-standard.md). The former name is
  // used once only: the succession statement in the career ledger on /about.
  firm: 'Jurion & Partners',
  firmShort: 'Jurion & Partners',
  firmFormerName: 'Apolo Lawyers',
  firmUrl: 'https://jurionpartners.com',
  firmWebsiteDisplay: 'jurionpartners.com',
  // Official logo (file 06, transparent), site-hosted; used in JSON-LD `logo`.
  firmLogoPath: '/asset/jurion/jurion-logo-transparent.png',
  managingPartnerSince: 2018,

  yearsExperience: 20,
  casesHandled: 500,
  countriesServed: 20,

  credentials: [
    { label: 'Vietnam Bar Federation', detail: 'Member' },
    { label: 'VIAC Arbitration', detail: 'Arbitration counsel experience' },
    { label: 'Association of European Attorneys', detail: 'Member of AEA' },
    { label: 'Ho Chi Minh City University of Law', detail: 'Legal education' },
  ],

  jurisdictions: ['VIAC', 'SIAC', 'ICC', 'Vietnam Courts'],

  languages: ['Vietnamese', 'English'],

  // Firm-routing email (footer firm-info block, both offices).
  email: 'contact@jurionpartners.com',
  // Direct partner email (contact-page Direct Contact card).
  directEmail: 'hien.vo@jurionpartners.com',

  // Every call-to-action that invites a call uses the Legal Consultation Center
  // (shared line, several staff). A Hotline appears only inside its own
  // location's details. WhatsApp goes to (+84) 979 053 086 as in the standard.
  callCenterLabel: 'Legal Consultation Center',
  callCenterDisplay: '(+84) 903 419 479',
  callCenterTel: '+84903419479',
  // JSON-LD telephone form of the Legal Consultation Center.
  callCenterSchema: '+84 903 419 479',
  callCenterWhatsApp: '84979053086',
  whatsappDisplay: '(+84) 979 053 086',
  zaloUrl: 'https://zalo.me/128393222682996881',

  officeHours: 'Mon–Fri · 8:30 AM – 6:00 PM (GMT+7)',

  // Head office and branch, English column of the standard's tables, exactly.
  // Each location keeps its own Tel numbers and its own Hotline.
  offices: [
    {
      label: 'Head Office',
      name: 'Jurion & Partners',
      lines: [
        '108 Tran Dinh Xu, Cau Ong Lanh Ward',
        'Ho Chi Minh City, Vietnam',
      ],
      address: {
        streetAddress: '108 Tran Dinh Xu, Cau Ong Lanh Ward',
        addressLocality: 'Ho Chi Minh City',
        addressCountry: 'VN',
      },
      tel: [
        { display: '(+8428) 66 701 709', tel: '+842866701709' },
        { display: '(+84) 908 043 086', tel: '+84908043086' },
      ],
      hotline: { display: '(+84) 979 053 086', tel: '+84979053086' },
    },
    {
      label: 'Branch Office',
      name: 'Jurion & Partners Branch',
      lines: [
        '9th/F, Tower K&M Building, 33 Ung Van Khiem St.',
        'Thanh My Tay Ward, Ho Chi Minh City, Vietnam',
      ],
      address: {
        streetAddress: '9th/F, Tower K&M Building, 33 Ung Van Khiem St., Thanh My Tay Ward',
        addressLocality: 'Ho Chi Minh City',
        addressCountry: 'VN',
      },
      tel: [
        { display: '(+8428) 35 059 349', tel: '+842835059349' },
        { display: '(+84) 908 097 068', tel: '+84908097068' },
      ],
      hotline: { display: '(+84) 903 600 347', tel: '+84903600347' },
    },
  ],
} as const

// True only when the second name differs from `name` (open owner decision B).
// July showed "Vo Thien Hien / Vo Thien Hien"; the second line and the JSON-LD
// alternateName appear again as soon as `vietnameseName` gets a different value.
export const HAS_SECOND_NAME = (IDENTITY.vietnameseName as string) !== (IDENTITY.name as string)

export type IdentityCredential = (typeof IDENTITY)['credentials'][number]
export type IdentityOffice = (typeof IDENTITY)['offices'][number]
