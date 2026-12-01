/**
 * One codebase, two kinds of deployment.
 *
 *  - NEXT_PUBLIC_CLIENT unset  -> the RX Engine product website at "/", with the
 *    two demo stores under /demo/.
 *  - NEXT_PUBLIC_CLIENT=<id>   -> that client's own store at "/".
 */
export const isProductSite = !process.env.NEXT_PUBLIC_CLIENT;

/** Contact details for the product site. Set on the deploy; nothing is invented. */
export const productContact = {
  whatsapp: process.env.NEXT_PUBLIC_RX_WHATSAPP ?? "",
  email: process.env.NEXT_PUBLIC_RX_EMAIL ?? "",
};

export const productUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
