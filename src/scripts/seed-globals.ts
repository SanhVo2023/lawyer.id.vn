/**
 * Seed the Payload `footer` global from the site's hardcoded footer values so it
 * shows up populated and editable in the admin (owner request 2026-06-01).
 *
 * Idempotent + non-destructive: only writes when the footer global is still
 * empty (no `copyright` set), so it never clobbers later edits made in the admin.
 *
 * Run:  npx tsx src/scripts/seed-globals.ts
 * Needs: .env (DATABASE_URI, PAYLOAD_SECRET) + the loadEnv.js namespace-import
 *        patch — see import-content.ts header.
 */
import 'dotenv/config'

async function main() {
  const { getPayload } = await import('payload')
  const { default: config } = await import('@payload-config')
  const { IDENTITY } = await import('@/data/identity')

  const payload = await getPayload({ config })

  const existing = await payload.findGlobal({ slug: 'footer', depth: 0 })
  if (existing && (existing as { copyright?: string }).copyright) {
    console.log('footer global already populated — leaving as-is (copyright set)')
    process.exit(0)
  }

  const year = new Date().getFullYear()
  const data = {
    description:
      "Managing Partner at Jurion & Partners. Helping foreign clients, expatriates, and international businesses navigate Vietnam's legal system with clarity and confidence.",
    ecosystemLinks: [
      { label: IDENTITY.firmShort, url: IDENTITY.firmUrl, description: 'Our firm' },
      { label: 'Lawyers in Vietnam', url: 'https://lawyersinvietnam.com', description: 'Find lawyers' },
      { label: 'Vo Thien Hien (Vietnamese)', url: 'https://vothienhien.com', description: 'Profile in Vietnamese' },
    ],
    address1: `${IDENTITY.offices[0].label}: ${IDENTITY.offices[0].name}, ${IDENTITY.offices[0].lines.join(', ')}`,
    // Branch restored by the brand standard of 24/11/2026.
    address2: `${IDENTITY.offices[1].label}: ${IDENTITY.offices[1].name}, ${IDENTITY.offices[1].lines.join(', ')}`,
    copyright: `© ${year} Vo Thien Hien — ${IDENTITY.firmShort}. All rights reserved.`,
  }

  const updated = await payload.updateGlobal({ slug: 'footer', data: data as never })
  console.log('footer global seeded:')
  console.log('  description:', (updated as { description?: string }).description?.slice(0, 60), '...')
  console.log('  ecosystemLinks:', ((updated as { ecosystemLinks?: unknown[] }).ecosystemLinks || []).length)
  console.log('  address1:', (updated as { address1?: string }).address1)
  console.log('  address2:', (updated as { address2?: string }).address2)
  console.log('  copyright:', (updated as { copyright?: string }).copyright)
  console.log('SEED_GLOBALS_DONE')
  process.exit(0)
}

main().catch((err) => {
  console.error('SEED_GLOBALS_FAIL', err)
  process.exit(1)
})
