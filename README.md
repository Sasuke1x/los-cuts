# Los Cuts — Railway

Next.js website with a password-protected [page editor](docs/CMS-HANDOFF.md) at `/admin` and a gallery manager at `/admin/gallery`. Production deploys from `capobello-shopify-handoff`.

## Railway setup

1. Deploy this repository as a Railway service. The Dockerfile uses Node 24 and a standalone Next.js build.
2. Attach a persistent volume at `/data`. Keep **one replica**: SQLite and uploaded photos share this volume.
3. Add `GALLERY_ADMIN_PASSWORD` (a unique password, at least 16 characters).
4. Generate the Railway domain and set `SITE_URL` to its exact HTTPS origin. `DATA_DIR=/data` is already set in the Dockerfile.
5. Enable Railway volume backups. Retain the current Sites URL until this deployment and login are verified.

Carlos signs in at `/admin/login`, uploads JPEG/PNG/WebP photos up to 10 MB, chooses categories, toggles public visibility and homepage favorites, and uses Move up / Move down to reorder. Order is persisted immediately and drives both the gallery and featured rotation. Changing the configured password invalidates existing sessions. Sign-out invalidates the active session. No ChatGPT or Supabase account is needed.

The 51 existing photos are seeded on first launch. Subsequent restarts do not overwrite edits. Original seed files remain public assets; hiding a seeded photo removes it from the gallery but does not delete its URL. New uploads are served through a visibility-checked route. Back up the entire volume, including SQLite and uploads.

## Local development

Use Node 24+. `npm ci`, set a local `GALLERY_ADMIN_PASSWORD`, then `npm run dev`. The default local data directory is `.data` (ignored by Git). `npm run build` verifies production compilation.

## Migration notes

The old Sites hosting configuration is archived in `docs/sites-archive/`; it is not used by Railway. The existing Sites deployment is unchanged. Any photos uploaded or metadata edited in the old manager after the repository snapshot must be exported before domain cutover.

No passwords or credentials belong in Git. Configure the variables in `.env.example` through Railway.

## Website media

The gallery manager also includes “Website photos & video” controls for the events/packages image, welcome video, and welcome cover image. Photos accept JPG/PNG/WebP up to 10 MB; videos accept MP4/WebM up to 100 MB. Use an H.264/AAC MP4 for broad phone compatibility. Uploads and slot assignments live on the persistent volume. Replacements take effect on a page refresh; older upload files are retained on disk but no longer served by their prior slot URL. The homepage slideshow still uses visible featured gallery photos, labeled “Homepage slideshow”.

The homepage Featured Work preview shows the first three public gallery photos. Scrolling reveals the remaining photos in the exact same saved order as the Gallery page. Homepage slideshow selection only controls the large rotating hero image.
