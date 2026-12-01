/**
 * Privacy-friendly analytics. No cookies, no personal data: events carry a
 * product slug or a room id, never a name, email or phone number.
 *
 * Providers (set per client in the environment, both optional):
 *   NEXT_PUBLIC_PLAUSIBLE_DOMAIN  e.g. shop.co.ke   (+ NEXT_PUBLIC_PLAUSIBLE_SRC for self-hosted)
 *   NEXT_PUBLIC_UMAMI_ID          website id        (+ NEXT_PUBLIC_UMAMI_SRC for self-hosted)
 * With neither set, track() does nothing.
 */
export type EventName =
  | "mode_detected"
  | "room_switch"
  | "product_view"
  | "whatsapp_click"
  | "enquiry_sent"
  | "demo_open"
  | "preview_request";

type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Props }) => void;
    umami?: { track: (event: string, props?: Props) => void };
  }
}

export function track(event: EventName, props?: Props) {
  if (typeof window === "undefined") return;
  try {
    // Plausible's script loads after the first events fire; its documented queue
    // stub lets it replay them once it arrives.
    if (process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && !window.plausible) {
      const queue: unknown[] = [];
      const stub = ((...args: unknown[]) => queue.push(args)) as unknown as Window["plausible"] & { q?: unknown[] };
      stub!.q = queue;
      window.plausible = stub;
    }
    window.plausible?.(event, props ? { props } : undefined);
    window.umami?.track(event, props);
  } catch {
    /* analytics must never break the shop */
  }
}
