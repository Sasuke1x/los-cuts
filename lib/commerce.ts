// Enable only after the corresponding customer flow has been tested in Shopify.
function httpsUrl(value: string | undefined): string | null {
  if (!value) return null;
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null; }
  catch { return null; }
}
export function commerceLinks() {
  return {
    kit: process.env.CAPOBELLO_CHECKOUT_ENABLED === 'true' ? httpsUrl(process.env.CAPOBELLO_KIT_URL) : null,
    email: process.env.CAPOBELLO_EMAIL_ENABLED === 'true' ? httpsUrl(process.env.CAPOBELLO_EMAIL_SIGNUP_URL) : null,
  };
}
