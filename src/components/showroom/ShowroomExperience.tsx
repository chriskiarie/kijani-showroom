"use client";

import dynamic from "next/dynamic";
import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { shop } from "@/config/shop";
import { detectCapability, shouldUse3D, type Capability } from "@/lib/capability";
import { FallbackGrid } from "./FallbackGrid";
import { OPEN_PRODUCT_EVENT } from "./openProduct";
import { ProductPanel } from "./ProductPanel";
import { ShowroomLoader } from "./ShowroomLoader";
import type { Quality } from "./Scene";

const Scene = dynamic(() => import("./Scene").then((mod) => mod.Scene), {
  ssr: false,
  loading: () => null,
});

type Mode = "detecting" | "3d" | "fallback";

const CAPTIONS = [
  {
    index: "01 — Approach",
    title: "A room that asks you to slow down.",
    body: "Scroll to walk from the street to the threshold. The door is in no hurry.",
    cue: "Keep scrolling",
  },
  {
    index: "02 — The threshold",
    title: "The door is already open.",
    body: "A pivot of glass and bronze. Inside, the light turns warmer and the city falls away.",
    cue: "Step inside",
  },
  {
    index: "03 — Inside",
    title: "Take hold of the room.",
    body: "Drag to look around, pinch to zoom on touch, or shift-scroll on a laptop. Choose a view below.",
    cue: "Look around",
  },
];

const ZONE_PRODUCT: Record<string, string> = {
  entrance: "loom-pouf",
  "display-a": "nyota-vase",
  counter: "mara-chair",
  atelier: "ember-candles",
};

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ShowroomExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const orbitRef = useRef(false);

  const [capability, setCapability] = useState<Capability | null>(null);
  const [mode, setMode] = useState<Mode>("detecting");
  const [loaded, setLoaded] = useState(false);
  const [minTime, setMinTime] = useState(false);
  const [assetProgress, setAssetProgress] = useState(0);
  const [phase, setPhase] = useState(0);
  const [orbitActive, setOrbitActive] = useState(false);
  const [zoneIndex, setZoneIndex] = useState(0);
  const [interiorStarted, setInteriorStarted] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [degraded, setDegraded] = useState(false);
  const [crashed, setCrashed] = useState(false);

  const selected = useMemo(
    () => shop.products.find((product) => product.slug === selectedSlug) ?? null,
    [selectedSlug],
  );

  const quality: Quality = useMemo(
    () => ({
      shadows: !degraded,
      maxDpr: degraded ? 1 : 2,
      antialias: true,
      shadowMap: degraded ? 1024 : 2048,
    }),
    [degraded],
  );

  /* ---------------------------------------------------------- capability */
  useEffect(() => {
    const result = detectCapability();
    setCapability(result);
    setMode(shouldUse3D(result) ? "3d" : "fallback");
  }, []);

  useEffect(() => {
    if (mode !== "fallback" || !crashed) return;
    setCapability((current) =>
      current ? { ...current, reason: "no-webgl" } : { webgl: false, lowEnd: false, reducedMotion: false, reason: "no-webgl" },
    );
  }, [mode, crashed]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("perf") === "low") setDegraded(true);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setMinTime(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (mode !== "3d") return;
    const timeout = window.setTimeout(() => setLoaded(true), 14000);
    return () => window.clearTimeout(timeout);
  }, [mode]);

  const loaderDone = mode === "fallback" || (loaded && minTime);

  /* ------------------------------------------------------- scroll driving */
  useEffect(() => {
    if (mode !== "3d") return;
    let trigger: { kill: () => void } | undefined;
    let cancelled = false;

    async function setup() {
      const [gsapModule, stModule] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      const gsap = gsapModule.gsap ?? gsapModule.default;
      const ScrollTrigger = stModule.ScrollTrigger ?? stModule.default;
      gsap.registerPlugin(ScrollTrigger);

      trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          sectionRef.current?.style.setProperty("--experience-progress", String(p));

          const nextPhase = p < 0.16 ? 0 : p < 0.4 ? 1 : p < 0.66 ? 2 : 3;
          setPhase((current) => (current === nextPhase ? current : nextPhase));

          if (p > 0.26) setInteriorStarted((current) => current || true);

          const nextOrbit = p >= 0.7;
          if (nextOrbit !== orbitRef.current) {
            orbitRef.current = nextOrbit;
            setOrbitActive(nextOrbit);
          }
        },
      });

      // Fonts and hero images can change the track height by a few pixels.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    }

    setup();

    return () => {
      cancelled = true;
      trigger?.kill();
    };
  }, [mode]);

  // Capture wheel events while orbiting: plain scroll belongs to the page,
  // shift-scroll belongs to the camera. This keeps the scroll journey usable.
  useEffect(() => {
    if (mode !== "3d") return;
    const node = canvasWrapRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      if (!orbitRef.current) return;
      if (!event.shiftKey) event.stopPropagation();
    };
    node.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => node.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
  }, [mode]);

  /* ------------------------------------------------------------- keyboard */
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (typing || selectedSlug) return;

      if (orbitActive && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        setZoneIndex((current) => (current + direction + shop.zones.length) % shop.zones.length);
        return;
      }

      if (orbitActive && event.key === "Enter") {
        if (target?.closest("button, a, input, select, textarea")) return;
        const slug = ZONE_PRODUCT[shop.zones[zoneIndex]?.id ?? "entrance"];
        if (slug) {
          event.preventDefault();
          setSelectedSlug(slug);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [orbitActive, selectedSlug, zoneIndex]);

  /* ------------------------------------------------------ cross-page opens */
  useEffect(() => {
    function onOpen(event: Event) {
      const slug = (event as CustomEvent<string>).detail;
      if (shop.products.some((product) => product.slug === slug)) setSelectedSlug(slug);
    }
    window.addEventListener(OPEN_PRODUCT_EVENT, onOpen as EventListener);
    return () => window.removeEventListener(OPEN_PRODUCT_EVENT, onOpen as EventListener);
  }, []);

  const closePanel = useCallback(() => setSelectedSlug(null), []);
  const handleSceneError = useCallback(() => {
    setCrashed(true);
    setMode("fallback");
  }, []);

  const selectZone = (index: number) => setZoneIndex(index);

  return (
    <section
      ref={sectionRef}
      id="showroom-experience"
      className={`experience${mode === "fallback" ? " experience--fallback" : ""}`}
      aria-labelledby="showroom-heading"
      style={{ "--experience-progress": 0 } as CSSProperties}
    >
      <h2 id="showroom-heading" className="sr-only">
        The Kijani House 3D showroom
      </h2>

      <div className="experience__track">
        <div className="experience__sticky">
          <div className="experience__canvas" ref={canvasWrapRef}>
            {mode === "3d" ? (
              <SceneBoundary onError={handleSceneError}>
                <Scene
                  progress={progressRef}
                  orbit={orbitRef}
                  orbitActive={orbitActive}
                  zoneIndex={zoneIndex}
                  interiorStarted={interiorStarted}
                  quality={quality}
                  onProgress={setAssetProgress}
                  onReady={() => setLoaded(true)}
                  onDegrade={() => setDegraded(true)}
                  onOpen={(slug) => setSelectedSlug(slug)}
                />
              </SceneBoundary>
            ) : null}

            {mode === "fallback" ? (
              <FallbackGrid reason={capability?.reason} onOpen={(slug) => setSelectedSlug(slug)} />
            ) : null}
          </div>

          {mode === "3d" ? (
            <>
              <div className="experience__vignette" aria-hidden="true" />

              <div className="stage-ui">
                <div className="stage-badge">
                  <span className="stage-badge__dot" aria-hidden="true" />
                  <span>3D showroom · interactive</span>
                </div>

                <a className="stage-skip" href="#collection">
                  Skip to collection <span aria-hidden="true">↓</span>
                </a>

                <div className="scroll-rail" aria-hidden="true">
                  {["Approach", "Threshold", "Interior", "Look around"].map((label, index) => (
                    <span
                      className="scroll-rail__item"
                      key={label}
                      data-active={index === Math.min(phase, 3)}
                    >
                      {label}
                    </span>
                  ))}
                </div>

                {phase < 3 ? (
                  <div className="stage-caption" key={phase}>
                    <p className="stage-caption__index">{CAPTIONS[phase].index}</p>
                    <h3>{CAPTIONS[phase].title}</h3>
                    <p>{CAPTIONS[phase].body}</p>
                    <span className="stage-caption__scroll">
                      <i aria-hidden="true" />
                      {CAPTIONS[phase].cue}
                    </span>
                  </div>
                ) : (
                  <div className="stage-caption stage-caption--inside">
                    <p className="stage-caption__index">04 — Inside</p>
                    <h3>{shop.zones[zoneIndex].label}</h3>
                    <p>{shop.zones[zoneIndex].description}</p>
                  </div>
                )}

                {orbitActive ? (
                  <>
                    <div className="stage-hint">
                      Drag to look · pinch to zoom
                      <span aria-hidden="true">·</span> shift + scroll
                    </div>
                    <div className="zone-nav" role="group" aria-label="Showroom views">
                      {shop.zones.map((zone, index) => (
                        <button
                          key={zone.id}
                          type="button"
                          aria-pressed={index === zoneIndex}
                          onClick={() => selectZone(index)}
                        >
                          {zone.label}
                        </button>
                      ))}
                    </div>
                    <p className="sr-only" aria-live="polite">
                      {`Inside the showroom, ${shop.zones[zoneIndex].label} view. Use the left and right arrow keys to move between views, and Enter to open a piece.`}
                    </p>
                  </>
                ) : null}
              </div>
            </>
          ) : null}

          {mode === "detecting" || (mode === "3d" && !loaderDone) ? (
            <Suspense fallback={null}>
              <ShowroomLoader
                progress={mode === "detecting" ? 8 : Math.max(assetProgress, 6)}
                done={loaderDone}
                label={mode === "detecting" ? "Checking your device" : "Lighting the room"}
              />
            </Suspense>
          ) : null}
        </div>
      </div>

      <ProductPanel product={selected} onClose={closePanel} />
    </section>
  );
}
