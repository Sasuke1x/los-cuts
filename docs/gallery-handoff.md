# Carlos’s gallery

Public gallery: `/gallery`. Photo manager: `/admin/gallery`.

## Editing

Sign in with ChatGPT using an authorized email. The production editor allowlist is configured in the server-only `GALLERY_EDITOR_EMAILS` environment entry for Monty’s account and `Los90@loscuts.com`. Carlos must use a ChatGPT account with that email, or the site owner must update the allowlist to his actual account email. No public registration grants editing access.

Upload JPG, PNG, or WebP images up to 10 MB. Give each a title and one or more categories. “Show in public gallery” controls publication. “Use in homepage rotation” selects hero favorites; hidden images never enter that rotation. Save edits to an existing tile to change its title, categories, visibility, or featured status. No destructive deletion is exposed.

The initial 15 client-supplied photographs are optimized WebP assets backed by `content/gallery.json`. D1 stores their editable overrides and all new photo records. New photo bytes are stored in R2. Original attachments remain unchanged. The three client-supplied clips are H.264 MP4s without shop audio, with play-on-demand controls. The HDR clip was converted to SDR for consistent playback. These clips are curated assets rather than editable uploads.

Empty categories remain visible with honest empty states; no before-and-after or age classifications were invented. Category tags are initial visual classifications that Carlos can refine.

The original campaign video is still available from “Watch the film.” The separately generated Connect introduction remains until Carlos supplies his own replacement introduction.

## Pricing and Instagram

The user explicitly confirmed keeping custom event/group quotes until prices arrive. Existing mobile prices remain $120, $165, and $200. Location-dependent negotiation text is included. The verified Instagram URL remains `https://www.instagram.com/los_cuts90/`; it opens separately, and Connect displays an account-handle fallback. Instagram’s upstream “try again” error could not be reproduced or confirmed resolved.

## Verification

TypeScript passed. All public routes plus admin sign-in route returned 200 locally. API tests verify anonymous denial, cross-origin rejection, image signature checks, category validation, upload persistence, protected hidden files, public visibility changes, and initial-photo overrides. Test artifacts are local only. The CUA browser service has been unavailable in this session, so these checks do not constitute iPhone/Safari visual QA.

Local API test: `node tests/gallery-api.mjs` with the local simulated editor configured and the D1 migration applied. Do not run this test against production.
