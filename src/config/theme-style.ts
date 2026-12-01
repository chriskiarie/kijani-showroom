import type { CSSProperties } from "react";
import { shop } from "./brand";
import { product } from "./product";

type ShopTheme = typeof shop.theme;

/** CSS variables for a shop's colours (used by the demo shops and client sites). */
export function themeStyle(theme: ShopTheme): CSSProperties {
  return {
    "--color-bg": theme.bg,
    "--color-surface": theme.surface,
    "--color-ink": theme.ink,
    "--color-ink-muted": theme.muted,
    "--color-line": theme.line,
    "--color-accent": theme.accent,
    "--color-accent-deep": theme.accentDeep,
    "--color-olive": theme.olive,
    "--color-brass": theme.brass,
    "--color-cream": theme.cream,
    "--color-glass": theme.glass,
  } as CSSProperties;
}

/** CSS variables for the RX Engine product website. */
export function productThemeStyle(): CSSProperties {
  const t = product.theme;
  return {
    "--rx-paper": t.paper,
    "--rx-paper-deep": t.paperDeep,
    "--rx-ink": t.ink,
    "--rx-muted": t.muted,
    "--rx-line": t.line,
    "--rx-accent": t.accent,
    "--rx-accent-ink": t.accentInk,
    "--color-bg": t.paper,
    "--color-ink": t.ink,
    "--color-surface": t.paper,
    "--color-ink-muted": t.muted,
    "--color-line": t.line,
    "--color-accent": t.accent,
  } as CSSProperties;
}
