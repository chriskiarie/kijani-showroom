import type { Product } from "@/config/shop";
import { formatPrice } from "./format";

/** Digits only, with a Kenyan 07xx / 01xx local number turned into 254… */
export function whatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  return digits;
}

/** Link that opens a WhatsApp chat with the order message already typed. */
export function orderLink({
  number,
  product,
  shopName,
  siteUrl,
}: {
  number: string;
  product: Product;
  shopName: string;
  siteUrl: string;
}): string {
  const to = whatsappNumber(number);
  const text =
    `Hi ${shopName}, I'd like to order the ${product.name} (${formatPrice(product.price)}).\n` +
    `${siteUrl.replace(/\/$/, "")}/?product=${product.slug}`;
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}
