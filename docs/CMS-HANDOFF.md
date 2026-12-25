# Editing Los Cuts

Use the [website login](https://www.loscuts.com/admin/login) and your existing password. In the editor, search for a phrase from the page or choose the page by name. Open a section and edit the heading, text, links or photos. The section name is for your own reference.

## Save and publish

- **Save draft** keeps the page private until you publish. Save before switching pages, closing the browser or signing out. The editor warns about unsaved changes. It does not automatically save them.
- **Save & preview** saves your latest edits and opens the private preview. **Preview saved draft** opens a draft you already saved. Check the preview on your phone. Links within it may lead to live pages.
- **Publish changes** updates that page for visitors. If you get a link error, correct it on the same screen. Use a full https:// address or a local path such as /services. Use tel:, sms: and mailto: for calls, texts and email.
- **Discard unsaved edits** goes back to your last save. **Reset draft to live** replaces the draft with the current public version. To recover a previous publication, pick one of the last 20 versions under **Restore an earlier published version**, restore as a draft, preview and publish.
- When a page has changed in another tab, open the latest version in a new tab and copy over any edits you want to keep.

## Photos and video

Tap **Browse photos** in any photo field to search thumbnails. **Upload here** attaches a JPG, PNG or WebP up to 10 MB to that field. Add an accurate photo description, save and preview. **Upload a website photo** adds a reusable photo without selecting it. Save the page before leaving.

Use [Gallery & slideshow](https://www.loscuts.com/admin/gallery) for haircut photos and homepage slides. Gallery changes take effect immediately. Check both **Show in public gallery** and **Homepage slideshow** to include a photo in the rotation. Use **Move to first** or move one place at a time. The first three visible photos lead Featured Work.

**Website photos & video** in the gallery manager controls the default events photo, welcome video and cover. An explicit photo or video URL on Events or Connect takes priority. Clear it and publish the page to use the gallery manager default. Other video fields take a direct video URL.

## Where to edit

- **Shop CAPOBELLO** controls the product, price shown on the website, main photo, and optional photos in Kit contents. **CAPOBELLO updates** controls the launch page. Shopify manages checkout prices, inventory, payment and shipping. Keep both displayed prices in sync.
- **Explore** has its own menu, photo cards, reviews, FAQs and footer. Edit the main site's menu in **Navigation & footer**. Its preview shows the draft around the published home page.
- Use **Show this section** to hide a section without removing it. Add text, photos, collections or links under **Add a section**. Move sections and list items, then save. **Add back** recreates a missing built-in section with the original content.
- **Create a page** starts an unpublished page. Publish it before linking to its address in Navigation & footer. Search titles, descriptions, share photos and page names are under **Search & social sharing**.

## Deployment notes

The production branch is capobello-shopify-handoff. Keep one Railway replica, the existing password and the persistent /data volume. Back up the entire volume before upgrades. Stored documents and revisions receive defaults for new fields on read. Use Node 24, npm ci, npm run build and node --test tests/cms.mjs tests/commerce-config.mjs. Run the browser checks with a fresh, isolated DATA_DIR as in the CMS checks workflow.
