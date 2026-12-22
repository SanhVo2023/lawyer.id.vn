# International counsel revival

The homepage retains the navy/teal identity and English-language focus. A compact introduction, conceptual Vietnamese riverfront artwork, three audience journeys and eight visible practice links replace the full-screen animated promotion. The enquiry preparation section explains what to send and how time zones affect contact.

Navigation, FAQ and service disclosures use native HTML. Shared introductions render their text immediately; the page-loading boundary no longer replaces content with a spinner when JavaScript is unavailable. The contact form remains disabled until its submit handler is attached and provides an email fallback without JavaScript. Failed requests retain inputs. A successful response must include a positive saved record ID before displaying an LID reference; it does not claim an appointment or email delivery.

## Artwork

- Tool: built-in `image_gen.imagegen`, new opaque image.
- Original retained: `C:/Users/thach/.codex/generated_images/01a145ae-210a-7ab3-b320-0198f5e01627/exec-be0d3508-1987-49ba-b7d2-81825b66baa8.png`.
- App asset: `public/images/revival/vietnam-riverfront-v1.webp`, 1536 × 1024, 470,338 bytes.
- Processing: WebP quality 84; no semantic edits. Caption identifies the image as illustration.
- Full prompt and usage record: workspace `docs/revival/international-asset-prompts.json`.

## Validation and release

Run `npm run test:contacts`, `npm run lint`, `npx tsc --noEmit`, `npm run test:cloudflare` and `npm run build:cf`. Use the isolated fixture printed by the CMS suite for the local Worker preview and `scripts/verify-worker.mjs`. Check 320–1440px layouts, native navigation and disclosures, no-JavaScript reading, saved enquiry receipts and retained inputs after failures. Detailed evidence and screenshots are recorded in workspace `docs/revival/`.

This is a local interface revision. Public content still comes from source files while CMS records are separate; CMS edits do not yet publish those pages. Legacy portraits, credentials, case outcomes and substantive legal content still need verification and publication controls. Data/media restoration, intake abuse controls, durable email, account identity and remote acceptance are separate release gates. No production resources or DNS are changed by this revision.

The hydration gate follows React's [server snapshot contract](https://react.dev/reference/react/useSyncExternalStore#adding-support-for-server-rendering): the initial server and hydration states agree before the client enables submission.
