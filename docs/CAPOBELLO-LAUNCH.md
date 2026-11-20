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
