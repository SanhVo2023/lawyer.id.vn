# lawyer.id.vn

English-language legal website with embedded Payload CMS and Lexical content. Public routes live under `src/app/(frontend)/`; CMS models live in `src/collections/` and `src/globals/`.

## Cloudflare migration

Native D1/R2/OpenNext configuration and reviewed migrations are prepared. Local checks cover TypeScript, lint (zero errors), D1/R2 integration, Worker builds/HTTP, responsive reading and enquiries, navigation without JavaScript, and native CMS publication. The source restore rehearsal preserves 156 planned rows, 27 private editorial records and 135 CMS media objects. Production transfer, content/media review, real email delivery and remote acceptance remain pending. No deployment has been made by this migration. See [migration findings](../../../docs/cloudflare-embedded-findings.md) and the [restoration record](../../../docs/revival/international-restore.md).

Insights and legal-system guides now use CMS publication status, private revisions and dynamic public reads. Their archives, related links and sitemap exclude drafts and withdrawn records. See the [editorial workflow and migration guide](docs/editorial-publication.md) before importing legacy content or switching domains. Service/case-study bodies and profile/global content still require reconciliation; they remain source-backed.

The enquiry form verifies Turnstile and saves one private record per request identity, preserving country, matter and request attribution. An unchanged retry returns the same reference. D1 notification intent, Cron, Queue and administrator retry recover delivery. Follow [enquiry setup and recovery](docs/enquiries.md); run `npm run test:intake` and `npm run test:intake:worker -- http://127.0.0.1:8882` against disposable local state. These checks do not establish real email delivery or production readiness.

- `npm run dev`: run Next.js with local Cloudflare bindings.
- `npm run generate:types` / `npm run generate:importmap`: regenerate Payload files.
- `npm run db:migrate:create -- <name>`: generate a migration for review; development schema pushing stays disabled.
- `npm run test:contacts`: check the international contact input contract.
- `npm run build:cf`: generate binding types and build a preview Worker.
- `npm run preview:cf -- --local --cacheChunkSize 1`: run the Worker locally.
- `npm run test:cloudflare`: apply migrations to disposable D1/R2 state and verify content, contacts, and permissions.
- `npm run test:worker -- http://127.0.0.1:8882 <fixture-directory>`: verify the running local Worker.

For isolated acceptance, pass the directory printed by `test:cloudflare` to preview's `--persist-to` flag. The fixture initializes the D1 tag-cache table explicitly because OpenNext 1.20.12 populates default cache state independently of that flag. Use disposable local credentials.

Preview and production resources are separate. Media retains root-level object keys and imported variant fields. Contacts require email, preserve country/matter and request attribution in D1, and show success only after a confirmed saved record. The legacy contact mirror is retired. Contact reads and status updates remain admin-only.

Owner-run `scripts/export-source.mjs` snapshots legacy schema `lid` into ignored `.migration-private/`. Keep exports and environment values private. Production builds require a clean checkout without local environment files; provisioning, migrations, and publication follow the [owner-command workflow](../../../docs/workflow.md).

## Image delivery

The 34 retained artwork files and 21 country flags ship in `public/images/legacy/` and `public/images/flags/` through Workers Assets. `docs/static-asset-sources.json` records their original URLs, byte lengths and SHA-256 hashes. Run `node --import tsx scripts/verify-static-assets.mts` to verify files and flag rendering. CMS uploads and their recorded variants remain in the bound R2 bucket. Restore those 135 objects before switching production. These checks establish byte integrity, not image rights or the authenticity of depicted people. Keep new artwork and verified photography clearly distinguished.

## Editorial image workflow

Upload an approved original through **Media**, write its **Alt** description, and select it in an insight or legal guide's **Featured Image** or rich-text upload control. Inline raster images now use responsive Cloudflare image delivery instead of downloading every original at full size. Featured-image and SEO-image metadata use the actual CMS dimensions; images without known dimensions no longer advertise a guessed size. Missing, invalid or unsupported media is omitted safely. Keep alt text descriptive; this CMS does not have separate caption/credit fields.

Replace files through their existing Media record and review the new proportions on both article types. The previous original is removed from R2. Prepare crops before upload; historical variant fields remain readable, while new uploads keep originals. The phone CMS wraps dates and long breadcrumbs. See the [image acceptance record](../../../docs/revival/international-uploads.md) for local upload/replacement, thumbnail reload, reader and cleanup evidence. `scripts/verify-editorial-images.mts` checks invalid media, responsive rendering, social dimensions and all 27 restored bodies against a reviewed baseline.

## CMS password recovery

Native password-reset email uses the Cloudflare `EMAIL` binding and configured `EMAIL_FROM`. Links use the CMS origin, expire after 30 minutes and work once. Successful requests are spaced at least one minute apart; failed delivery can be retried. No console-email fallback is installed. Run `npm run test:cms-email` for isolated D1 and simulated delivery checks. Configure the real sender and verify the staff inbox before launch; see [owner recovery instructions](../../../docs/revival/cms-recovery.md).
