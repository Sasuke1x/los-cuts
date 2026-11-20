# CAPOBELLO developer-kit implementation


## Implemented locally


- `/items`: $34.99 USD 3-Piece Styling Kit with 250 mL spray, texture powder, comb; shipping separate. No unapproved individual or bundle prices.
- `/capobello`: next-drop page, signup action above artwork on mobile, links to Items and Connect.
- `/Capbello` (including lowercase typo) redirects to `/capobello`. `/products` redirects to `/items`. Preserve printed QR destinations; scan the actual printed card before launch.
- `/recommended-tools`: 11 supplied products, category filters, disclosure before affiliate links, sponsored link attributes, and explicit white-Saber/black-listing distinction.
- Header retains booking/navigation and includes Items and Tools. Expanded navigation collapses below 1200px.


## Shopify activation


No customer details are collected by the local app. No pretend signup success or local shadow subscriber list is used.


1. Obtain collaborator access after Los reactivates Shopify.
2. Configure the kit at $34.99 with the correct spray size. Use Shopify component inventory/bundles so kits and individual stock stay synchronized. Confirm in-person inventory workflow.
3. Configure payments, shipping rates approved by Los, notifications and tracking. Place a mobile test order and verify component deductions and confirmation.
4. Set `CAPOBELLO_KIT_URL` to the real HTTPS product/purchase URL. Set `CAPOBELLO_CHECKOUT_ENABLED=true` only after the above checks. Otherwise the shop displays Coming soon.
5. Build a Shopify-hosted signup page that accepts email alone, records marketing consent, applies `CAPOBELLO-QR`, and sends the configured welcome email. This initial implementation links to that hosted form rather than collecting personal data on Los Cuts.
6. Test email signup, existing subscriber handling, consent, source tag, errors and welcome email. Set `CAPOBELLO_EMAIL_SIGNUP_URL` to that HTTPS page and `CAPOBELLO_EMAIL_ENABLED=true` only when verified. Until then visitors can follow Instagram; no email form is falsely presented as active.
7. Add SMS separately once the marketing provider is selected and final consent/opt-out wording is available. It needs a separate, unchecked opt-in; email must remain independent. SMS is not implemented or enabled in this draft.


These environment variables are server-side and evaluated at request time. Do not put Shopify Admin credentials in client code. The hosted flow needs no Admin token in this app.


## Assets and launch checks still needed


- Replace the existing teaser artwork with actual supplied CAPOBELLO photos when available. The PDF shop and packaging renders are illustrative; they are not presented as real inventory photos.
- Tool thumbnails were extracted unchanged from page 6 of the supplied developer kit, in reading order. Confirm they are cleared for the live website as required by the kit before publishing.
- Supplied short Amazon links are preserved. This environment could not resolve their destinations; verify each model/color and `loscuts90-20` on the destination before launch. The full Saber URL contains the supplied affiliate tag and targets black SC403B; the displayed white SC421W is explicitly distinguished.
- Do not advertise discounts, rewards, or prices for singles/two-piece bundles until approved.
- Build and config/redirect tests pass locally. Browser testing and publication require an environment that permits local servers and network access; the current sandbox blocks listening sockets and outbound CLI DNS.


## Checks


`npm run build`


`node --experimental-strip-types --test tests/commerce-config.mjs`


Before launch, visually test mobile and desktop, all category filters, header menu, Booksy, QR redirects, signup and purchase flows. Existing visitors may have cached the previous permanent `/capobello` → `/Capbello` redirect; clear that redirect cache if a browser reports a loop after migration.


## Shopify connection status — November 19, 2026

- Confirmed access to Shopify and Railway. Shopify Bundles and Shopify Forms are installed.
- The kit is now a **component-linked Shopify Bundle**, product `15492043604102`, priced at **$34.99 USD**, and remains **Draft**. URL: `https://capobello.myshopify.com/products/capobello-3-piece-styling-kit`. It includes one each of the 250 mL MADE MAN spray (`15442262720646`), named EL CAPO texture powder (`15442263179398`), and styling comb (`15492039278726`).
- The comb is a draft inventory component at zero stock until the real count is confirmed. No standalone comb price has been approved or published. Shopify calculates kit availability as zero. Selling when out of stock remains off. The earlier non-bundle setup draft (`15492007788678`) was archived and its handle changed to `capobello-kit-setup-draft`.
- Existing spray and named powder listings each show 40 units. A second active, untitled texture-powder listing (`15444056539270`) also shows 40. Existing stock/listings were not changed. Confirm the named powder is the authoritative stock and confirm in-person deductions before enabling checkout.
- Created and activated **CAPOBELLO QR Email Signup**, Shopify Forms ID `1265714`, at `https://capobello.myshopify.com/pages/capobello-updates`. The form requests email only, records marketing consent through a separate checkbox with **no preselected regions**, applies `CAPOBELLO-QR` plus Shopify’s form tag, and has no Shop sign-in or SMS field. No discount was added.
- Verified the live form, unchecked consent, and rejection of malformed/empty email. Inspected the form in Shopify’s theme-editor mobile preview. A valid signup, existing-subscriber handling, backend consent/tag persistence and welcome-email delivery still need a controlled test address. The current Shopify theme has a storefront section in its global header; use the page’s `#MainContent` anchor to jump directly to the form.
- Messaging authorization is complete. Prepared the welcome-email draft `81370468` in automation `42474832006`, subject **You’re on the CAPOBELLO list**, from the existing `los90@loscuts.com` sender. Removed the discount, bestseller and product-price blocks; retained the unsubscribe link and business address. It remains **Draft** (all changes saved), and no welcome email has been sent or automation turned on. A controlled signup and delivery test is still required.
- Staged four Railway service variables: the kit URL, the signup-page URL, `CAPOBELLO_CHECKOUT_ENABLED=false`, and `CAPOBELLO_EMAIL_ENABLED=false`. Production is still connected to `main`; these staged changes have not been deployed. Deploy the tested handoff branch after the relevant activation checks. No Admin token is needed.
- Existing US shipping: Standard **$8** (free **$70+**, 3–5 business days); Express **$15** (1–2 business days). Confirm with Los and enter measured kit weight/package dimensions before testing checkout.
- Shopify Payments showed **Complete setup**; owner payment onboarding, notification/tracking checks and a test order with component deductions remain required. No real purchase was placed.
- Activation flags must stay off until their corresponding handoff checks pass. Browser validation above supplements the earlier local build/config checks; no new local build or automated-test run was possible because CLI DNS and ZIP-download access are blocked.
