export type Capability = {
  webgl: boolean;
  lowEnd: boolean;
  reducedMotion: boolean;
  /** Populated when the browser can name its renderer. */
  renderer?: string;
  reason?: "no-webgl" | "low-end" | "reduced-motion" | "forced";
};

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl");
    if (!gl) return { ok: false as const };
    let renderer = "";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { ok: true as const, renderer };
  } catch {
    return { ok: false as const };
  }
}

export function detectCapability(): Capability {
  if (typeof window === "undefined") {
    return { webgl: false, lowEnd: false, reducedMotion: false };
  }

  const params = new URLSearchParams(window.location.search);
  const forced = params.get("view");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const webgl = hasWebGL();

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const smallViewport = window.matchMedia("(max-width: 480px)").matches;
  const renderer = webgl.ok ? webgl.renderer : undefined;

  // Software rasterisers are deliberately *not* treated as low-end. Demos and
  // CI often run on SwiftShader, and they still render the scene (slowly).
  // Only touch devices are held back. A 4-core laptop or desktop renders the room fine,
  // and PerformanceGuard drops shadows if it ever struggles.
  const touchDevice = window.matchMedia("(pointer: coarse)").matches;
  const lowEnd = touchDevice && (cores <= 4 || memory <= 4 || (smallViewport && cores <= 6));

  if (forced === "2d") {
    return { webgl: webgl.ok, lowEnd, reducedMotion, renderer, reason: "forced" };
  }
  if (forced === "3d") {
    return { webgl: webgl.ok, lowEnd, reducedMotion, renderer };
  }
  if (!webgl.ok) {
    return { webgl: false, lowEnd, reducedMotion, renderer, reason: "no-webgl" };
  }
  if (reducedMotion) {
    return { webgl: true, lowEnd, reducedMotion, renderer, reason: "reduced-motion" };
  }
  if (lowEnd) {
    return { webgl: true, lowEnd, reducedMotion, renderer, reason: "low-end" };
  }
  return { webgl: true, lowEnd, reducedMotion, renderer };
}

export function shouldUse3D(cap: Capability) {
  return cap.webgl && !cap.reason;
}
