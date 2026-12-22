# International editorial publishing

This phase makes the twenty legacy insight articles and seven legal-system guides CMS-managed. Service and case-study bodies, profile information and other globals still need reconciliation before launch.

## Editor workflow

Open **Insights** or **Legal Guides** in the CMS. Administrators and editors may create, revise, publish, unpublish and delete these records. Anonymous visitors can read published records only.

1. Review the full text, legal accuracy, author attribution, publication date, links and image rights.
2. Use **Save Draft** while editing. If the record was already published, its approved version remains public.
3. Use **Publish** or **Publish changes** to replace the public version. Check the page, archive, related links and sitemap.
4. Use **Unpublish** to withdraw it. The next public request must return 404 and remove its discovery links. Re-publish only after review.

Revisions are private; fifty versions are retained per record. Drafts still require title/slug and, for insights, category/date. Public pages always query without an authenticated request, including when an editor visits them. Uploaded media files remain public; private draft text does not make an uploaded file confidential.

Articles have an uploaded image, optional author/reading-time metadata and related articles/services. An uploaded image takes precedence over retained legacy artwork. Keep slugs stable. Contents links derive from headings; renaming headings changes fragment identifiers. Archives show twelve items per page and filter the audience before counting/pagination.

## Preserve and reconcile existing content

`scripts/legacy-editorial.json` preserves the previous source revision `995642e99a50efc5c18147a670deebfa50b09c63`, all twenty articles, seven guides, archive metadata and eight source hashes. Original TypeScript article files remain available for comparison but are no longer a public fallback. The divergent old `src/scripts/import-content.ts` seed is retired.

The following commands require an existing administrator identified by `APOLO_IMPORT_ADMIN_EMAIL`, the correct Payload secret and deliberately selected local or owner-approved bindings:

```text
node node_modules/payload/bin.js run scripts/import-legacy-editorial.mts
node node_modules/payload/bin.js run scripts/import-legacy-editorial.mts -- --apply
```

The first command reports a read-only plan. The second creates **missing records as drafts only**. Existing slugs are skipped, including unpublished drafts; compare their CMS copy with the snapshot manually. The importer reports unresolved relationships. It does not replace existing text, authors, images or relationships.

A repeat skips existing records. The multi-record import is not atomic: an interruption can leave private records with incomplete relationships. Retain the report and reconcile those records; do not delete or overwrite them automatically. Neither the import nor the migration verifies legal assertions or author/media authenticity. The captured court guide differs from the old seed and requires specific editorial review.

## Migration and rollback

The 20 October local source rehearsal restores all 156 planned rows and 135 CMS media files, then creates 27 private initial revisions. All twenty insight and seven guide slugs, titles and excerpts match the preserved source candidate; 21 bodies differ, including five capitalization-only differences. Both candidates remain intact. A private offline comparison is available under `.migration-private/international-rehearsal-S9ZZA8/editorial-review-private.html`; keep it outside public assets and version control. This is a review aid, not approval to publish. See the [restore evidence](../../../../docs/revival/international-restore.md). Test copies have been withdrawn.

Run the initial D1 migration before `20261019_164208_editorial_publication`. The latter performs an atomic additive batch: original tables, constraints and record IDs remain; private version tables and publication status are added. Existing insights/guides become drafts, with their original values, array IDs and guide relations retained in initial revisions.

**Before production cutover**, restore the source export into an isolated destination, compare counts/content/relationships/media, apply migrations, reconcile the snapshot and approve intended public records. Switching before approval would withdraw legacy URLs. This is a release gate.

Automatic destructive down migration is blocked. Rehearse a verified backup plus the matching application, or a forward correction, while preserving draft privacy and writes received after migration. Dynamic editorial/related/sitemap routes read current records; remote cache rules must not override this behavior.

## Validation

`npm run test:cloudflare` creates an isolated D1/R2 fixture and checks failed-batch rollback, source preservation, draft imports, permissions, version isolation and pagination. It explicitly publishes selected **disposable test fixtures**, never production records.

Build with `npm run build:cf`, start the local Worker with that fixture, then run:

```text
npm run test:worker -- http://127.0.0.1:8882 .wrangler/integration/<fixture-id>
```

The Worker suite checks public routes, original media, contacts, editorial API privacy and publish/revise/withdraw/republish/delete across pages, archives, related links and sitemap. Browser acceptance must also exercise native CMS buttons, mobile reading, image delivery and navigation without JavaScript.

Production account alignment, source/media restoration, legal review, durable email and all-site remote acceptance remain open. This document does not claim deployment.

## References

[Payload drafts](https://payloadcms.com/docs/versions/drafts) explains the distinction between saving a revision and publication status. [Cloudflare D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch) describes transactional batch execution. Local tests verify the behavior against this repository's pinned dependencies.
