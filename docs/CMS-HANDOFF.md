# Carlos’s website editor

Sign in at `/admin/login` using the existing website password, then open `/admin`.

Choose a page. Expand a section to edit its text, destinations, photo descriptions, and images. Save draft keeps edits private. Preview saved draft opens a protected preview. Publish changes updates the public website. Save before leaving the editor or uploading a photo.

Move section up/down changes section order. Show this section controls visibility. Lists, packages, tools, social links, and photo collections have Add item, Remove item, and Move up/down controls. Add a section inserts text, a photo, a photo collection, or links. Create a page starts an unpublished page; add its address to Navigation & footer when it is ready.

Upload a website photo accepts JPEG, PNG, or WebP under 10 MB. Choose the uploaded image in a photo selector and publish the page. Gallery & slideshow opens the existing gallery manager for photo categories, visibility, hero favorites, and gallery order. Existing gallery visibility still applies to gallery photos selected in page content. Welcome video and legacy events/cover slots remain in Website photos & video within the gallery manager.

Search & social sharing edits the title, description, share image, alt text, and search visibility. Canonical URLs follow the page address and configured SITE_URL. Search engines refresh on their own schedule.

Reset draft to live discards unpublished page edits. The latest 20 previous published versions can be restored as drafts, previewed, and republished.

All content, history, and uploads use the existing persistent Railway volume and existing protected sessions. Keep one replica and back up the entire volume. No new credentials are needed. Shopify continues to own product inventory, actual prices, checkout, payments, and shipping. Update displayed website prices and Shopify prices together.

Validation: `node --test tests/cms.mjs` on Node 24+. Production compilation: `npm ci` then `npm run build`. Verify login, private preview, photo upload, draft/publish, SEO, restore, and mobile/desktop layouts before deployment.
