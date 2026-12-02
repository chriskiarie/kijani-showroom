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
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { isProductSite } from "@/lib/site-mode";
import { shop } from "@/config/brand";
import { allProducts, findProduct, inspectFocus } from "@/config/catalog";
import type { KitId } from "@/config/kits";
import { defaultRoom, roomList, rooms, type RoomId } from "@/config/rooms";
import { detectCapability, shouldUse3D, type Capability } from "@/lib/capability";
import { FallbackGrid } from "./FallbackGrid";
import { ARROW_CODES, createInput, MOVE_CODES } from "./input";
import { track } from "@/lib/analytics";
import { OPEN_PRODUCT_EVENT, openProduct } from "./openProduct";
import type { InspectTarget, Presence, ZoneRequest } from "./PlayerRig";
import { ProductPanel } from "./ProductPanel";
import { formatPrice } from "@/lib/format";
import { ShowroomLoader } from "./ShowroomLoader";
import type { Quality } from "./Scene";

const Scene = dynamic(() => import("./Scene").then((mod) => mod.Scene), {
  ssr: false,
  loading: () => null,
});

type Mode = "detecting" | "3d" | "fallback";

const CAPTIONS: Record<KitId, { index: string; title: string; body: string; cue: string }[]> = {
  boutique: [
    {
      index: "01 — Approach",
      title: "A room that asks you to slow down.",
      body: "Walk from the street to the door with W A S D or the arrow keys. Hold Shift to hurry, drag to look around.",
      cue: "Keep walking",
    },
    {
      index: "02 — The threshold",
      title: "The door is already open.",
      body: "A pivot of glass and bronze. Inside, the light turns warmer and the city falls away.",
      cue: "Step inside",
    },
  ],
  "clothing-store": [
    {
      index: "01 — Approach",
      title: "Sound on. Doors open.",
      body: "Walk up to the glass door under the sign with W A S D or the arrow keys. Hold Shift to hurry, drag to look around.",
      cue: "Keep walking",
    },
    {
      index: "02 — The threshold",
      title: "Step in off the street.",
      body: "Rails left and right, the counter ahead, and a wall of posters behind it.",
      cue: "Step inside",
    },
  ],
};

const IDLE_PRESENCE: Presence = { phase: 0, inside: false, zone: 0, near: null };

function JoystickPad({ onMove, raised }: { onMove: (x: number, y: number) => void; raised: boolean }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeId = useRef<number | null>(null);
  const RADIUS = 42;

  const update = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / RADIUS, dy / RADIUS);
  };

  const end = () => {
    activeId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={baseRef}
      className={`joystick${raised ? " joystick--raised" : ""}`}
      role="presentation"
      onPointerDown={(event) => {
        activeId.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event) => {
        if (activeId.current === event.pointerId) update(event);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span className="joystick__knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}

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

export function ShowroomExperience({ initialRoom }: { initialRoom?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const input = useRef(createInput());
  const doorOpen = useRef(0);
  const visibleRef = useRef(false);
  const armedRef = useRef(false);
  const presenceRef = useRef<Presence>(IDLE_PRESENCE);
  const selectedRef = useRef<string | null>(null);
  const inspectRef = useRef<string | null>(null);
  const zoneNonce = useRef(0);

  const [roomId, setRoomId] = useState<RoomId>(initialRoom && rooms[initialRoom] ? initialRoom : defaultRoom);
  const [roomLoading, setRoomLoading] = useState(false);
  const room = rooms[roomId];
  const isStore = room.kit === "clothing-store";
  const captions = CAPTIONS[room.kit];
  const [capability, setCapability] = useState<Capability | null>(null);
  const [mode, setMode] = useState<Mode>("detecting");
  const [loaded, setLoaded] = useState(false);
  const [minTime, setMinTime] = useState(false);
  const [assetProgress, setAssetProgress] = useState(0);
  const [presence, setPresence] = useState<Presence>(IDLE_PRESENCE);
  const [interiorStarted, setInteriorStarted] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [inspectSlug, setInspectSlug] = useState<string | null>(null);
  const [zoneRequest, setZoneRequest] = useState<ZoneRequest>(null);
  const [touch, setTouch] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const [crashed, setCrashed] = useState(false);

  const selected = useMemo(() => findProduct(selectedSlug), [selectedSlug]);
  const nearProduct = useMemo(() => findProduct(presence.near), [presence.near]);

  const inspected = useMemo(() => findProduct(inspectSlug), [inspectSlug]);
  const inspectTarget: InspectTarget = useMemo(
    () =>
      inspected
        ? { slug: inspected.slug, focus: inspectFocus(inspected), view: inspected.inspectView }
        : null,
    [inspected],
  );

  // On the product site, switching rooms keeps the address bar honest so a copied link opens the same room.
  useEffect(() => {
    if (!isProductSite || !window.location.pathname.startsWith("/demo/")) return;
    const path = roomId === "store" ? "/demo/store/" : "/demo/boutique/";
    if (window.location.pathname !== path) window.history.replaceState(null, "", `${path}${window.location.search}`);
  }, [roomId]);

  useEffect(() => {
    selectedRef.current = selectedSlug;
  }, [selectedSlug]);

  useEffect(() => {
    inspectRef.current = inspectSlug;
  }, [inspectSlug]);

  const quality: Quality = useMemo(
    () => ({
      shadows: !degraded,
      // Phones: cap the pixel ratio hard (it is the biggest GPU cost) and
      // use smaller shadow maps. Desktops keep the full-quality tier.
      maxDpr: degraded ? 1 : touch ? (isStore ? 1.25 : 1.5) : isStore ? 1.5 : 2,
      antialias: !touch,
      shadowMap: degraded || touch ? 1024 : 2048,
    }),
    [degraded, isStore, touch],
  );

  /* ---------------------------------------------------------- capability */
  useEffect(() => {
    const result = detectCapability();
    setCapability(result);
    setMode(shouldUse3D(result) ? "3d" : "fallback");
    track("mode_detected", { mode: shouldUse3D(result) ? "3d" : "2d" });
    setTouch(window.matchMedia("(pointer: coarse)").matches);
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

  /* ------------------------------------------------------ in-view tracking */
  useEffect(() => {
    if (mode !== "3d") return;
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= 0.5;
        visibleRef.current = visible;
        if (!visible) {
          armedRef.current = false;
          input.current.keys.clear();
          input.current.joy = { x: 0, y: 0 };
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mode]);

  /* ------------------------------------------------------------- keyboard */
  useEffect(() => {
    if (mode !== "3d") return;

    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return (
        el?.tagName === "INPUT" ||
        el?.tagName === "TEXTAREA" ||
        el?.tagName === "SELECT" ||
        Boolean(el?.isContentEditable)
      );
    };

    function onKeyDown(event: KeyboardEvent) {
      // The product panel handles (and cancels) Escape while it is open.
      if (event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target) || selectedRef.current) return;

      if (event.code === "Escape" && inspectRef.current) {
        event.preventDefault();
        setInspectSlug(null);
        return;
      }

      if (!visibleRef.current) return;

      if (MOVE_CODES.has(event.code)) {
        // Arrow keys also scroll the page, so only claim them once the visitor
        // has started walking (W A S D or a click in the room).
        if (ARROW_CODES.has(event.code) && !armedRef.current) return;
        event.preventDefault();
        if (!ARROW_CODES.has(event.code)) armedRef.current = true;
        input.current.keys.add(event.code);
        return;
      }

      if (event.code === "Enter") {
        const target = event.target as HTMLElement | null;
        if (target?.closest("button, a, input, select, textarea")) return;
        if (inspectRef.current) {
          // Already looking at a piece: Enter opens its details.
          event.preventDefault();
          setSelectedSlug(inspectRef.current);
          return;
        }
        const slug = presenceRef.current.near;
        if (slug) {
          event.preventDefault();
          setInspectSlug(slug);
        }
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      input.current.keys.delete(event.code);
    }

    function onBlur() {
      input.current.keys.clear();
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [mode]);

  /* ------------------------------------------------- wheel zoom (inspecting) */
  useEffect(() => {
    if (mode !== "3d" || !inspectSlug || selectedSlug) return;
    const node = canvasWrapRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      input.current.zoom += event.deltaY;
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [mode, inspectSlug, selectedSlug]);

  /* ----------------------------------------------------------- drag to look */
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button, a")) return;
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    armedRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    input.current.lookX += event.clientX - drag.x;
    input.current.lookY += event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
  };

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  /* ------------------------------------------- shared links: /?product=slug */
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("product");
    if (!slug) return;
    const timer = window.setTimeout(() => openProduct(slug), 600);
    return () => window.clearTimeout(timer);
  }, []);

  /* ------------------------------------------------------ cross-page opens */
  useEffect(() => {
    function onOpen(event: Event) {
      const slug = (event as CustomEvent<string>).detail;
      if (allProducts.some((product) => product.slug === slug)) setSelectedSlug(slug);
    }
    window.addEventListener(OPEN_PRODUCT_EVENT, onOpen as EventListener);
    return () => window.removeEventListener(OPEN_PRODUCT_EVENT, onOpen as EventListener);
  }, []);

  const closePanel = useCallback(() => setSelectedSlug(null), []);
  const handleSceneError = useCallback(() => {
    setCrashed(true);
    setMode("fallback");
  }, []);

  const handlePresence = useCallback((next: Presence) => {
    presenceRef.current = next;
    setPresence(next);
    if (next.phase >= 1) setInteriorStarted((current) => current || true);
  }, []);

  const handleJoystick = useCallback((x: number, y: number) => {
    input.current.joy = { x, y };
    armedRef.current = true;
  }, []);

  const switchRoom = (next: RoomId) => {
    if (next === roomId || roomLoading) return;
    presenceRef.current = IDLE_PRESENCE;
    setPresence(IDLE_PRESENCE);
    setInspectSlug(null);
    setSelectedSlug(null);
    setZoneRequest(null);
    setInteriorStarted(false);
    input.current.keys.clear();
    input.current.joy = { x: 0, y: 0 };
    setRoomLoading(true);
    setRoomId(next);
    track("room_switch", { room: next });
  };

  const goToZone = (index: number) => {
    zoneNonce.current += 1;
    setZoneRequest({ index, nonce: zoneNonce.current });
  };

  const zone = room.zones[presence.zone] ?? room.zones[0];

  return (
    <section
      ref={sectionRef}
      id="showroom-experience"
      className={`experience${mode === "fallback" ? " experience--fallback" : ""}`}
      aria-labelledby="showroom-heading"
    >
      <h2 id="showroom-heading" className="sr-only">
        The {shop.name} 3D showroom
      </h2>

      <div className="experience__track">
        <div className="experience__sticky">
          <div
            className="experience__canvas"
            ref={canvasWrapRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            {mode === "3d" ? (
              <SceneBoundary onError={handleSceneError}>
                <Scene
                  room={room}
                  input={input}
                  enabled={!selectedSlug}
                  doorOpen={doorOpen}
                  zoneRequest={zoneRequest}
                  inspect={inspectTarget}
                  showHotspots={presence.inside && !inspectSlug}
                  interiorStarted={interiorStarted}
                  quality={quality}
                  onPresence={handlePresence}
                  onProgress={setAssetProgress}
                  onReady={() => {
                    setLoaded(true);
                    setRoomLoading(false);
                  }}
                  onDegrade={() => setDegraded(true)}
                  onOpen={(slug) => setInspectSlug(slug)}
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
                  <span>3D room · walk it</span>
                </div>

                <div className="room-switch" role="group" aria-label="Choose a room to walk through">
                  {roomList.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={r.id === roomId}
                      disabled={roomLoading}
                      onClick={() => switchRoom(r.id)}
                    >
                      <span>{r.label}</span>
                      <small>{r.blurb}</small>
                    </button>
                  ))}
                </div>

                <a className="stage-skip" href="#collection">
                  Skip to collection <span aria-hidden="true">↓</span>
                </a>

                <div className="engine-mark" aria-label="Powered by RX Engine">
                  <span>Powered by</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/rx-mark.png" alt="" width={20} height={20} />
                  <strong>RX Engine</strong>
                </div>

                <div className="scroll-rail" aria-hidden="true">
                  {["Approach", "Threshold", "Inside"].map((label, index) => (
                    <span className="scroll-rail__item" key={label} data-active={index === presence.phase}>
                      {label}
                    </span>
                  ))}
                </div>

                {inspected ? null : presence.phase < 2 ? (
                  <div className="stage-caption" key={presence.phase}>
                    <p className="stage-caption__index">{captions[presence.phase].index}</p>
                    <h3>{captions[presence.phase].title}</h3>
                    <p>{captions[presence.phase].body}</p>
                    <span className="stage-caption__scroll">
                      <i aria-hidden="true" />
                      {captions[presence.phase].cue}
                    </span>
                  </div>
                ) : (
                  <div className="stage-caption stage-caption--inside" key={zone.id}>
                    <p className="stage-caption__index">03 — Inside</p>
                    <h3>{zone.label}</h3>
                    <p>{zone.description}</p>
                  </div>
                )}

                {nearProduct && !selectedSlug && !inspected ? (
                  <div className="stage-prompt" role="status">
                    <button type="button" onClick={() => setInspectSlug(nearProduct.slug)}>
                      <kbd>Enter</kbd>
                      <span>{nearProduct.name}</span>
                      <small>Look closer</small>
                    </button>
                  </div>
                ) : null}

                {inspected ? (
                  <div className="inspect-bar" role="group" aria-label={`Inspecting ${inspected.name}`}>
                    <div className="inspect-bar__meta">
                      <small>{inspected.category}</small>
                      <strong>{inspected.name}</strong>
                      <span>{formatPrice(inspected.price)}</span>
                    </div>
                    <button type="button" className="inspect-bar__primary" onClick={() => setSelectedSlug(inspected.slug)}>
                      Details &amp; enquiry <kbd>Enter</kbd>
                    </button>
                    <button type="button" onClick={() => setInspectSlug(null)}>
                      Back <kbd>Esc</kbd>
                    </button>
                  </div>
                ) : null}

                <div className="stage-hint">
                  {inspected ? (
                    <span className="stage-hint__keys">
                      <kbd>W</kbd>
                      <kbd>S</kbd> closer / further<span aria-hidden="true">·</span>
                      <kbd>A</kbd>
                      <kbd>D</kbd> orbit<span aria-hidden="true">·</span>
                      <kbd>R</kbd>
                      <kbd>F</kbd> height<span aria-hidden="true">·</span>scroll to zoom
                    </span>
                  ) : (
                    <span className="stage-hint__keys">
                      <kbd>W</kbd>
                      <kbd>A</kbd>
                      <kbd>S</kbd>
                      <kbd>D</kbd> / arrows move<span aria-hidden="true">·</span>Shift run
                      <span aria-hidden="true">·</span>drag to look
                    </span>
                  )}
                  <span className="stage-hint__touch">
                    {inspected ? "Joystick to orbit and zoom · drag to look around" : "Joystick to walk · drag to look"}
                  </span>
                </div>

                {presence.inside && !inspected ? (
                  <div className="zone-nav" role="group" aria-label="Jump to a part of the showroom">
                    {room.zones.map((z, index) => (
                      <button
                        key={z.id}
                        type="button"
                        aria-pressed={index === presence.zone}
                        onClick={() => goToZone(index)}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                ) : null}

                {touch ? <JoystickPad onMove={handleJoystick} raised={Boolean(inspected)} /> : null}

                <p className="sr-only" aria-live="polite">
                  {presence.inside
                    ? `Inside ${room.label}, ${zone.label}. Walk with W A S D or the arrow keys, and press Enter next to a piece to open its details. The buttons below jump to each area.`
                    : `Outside ${room.label}. Walk with W A S D or the arrow keys, or use Skip to collection to browse without the 3D view.`}
                </p>
              </div>
            </>
          ) : null}

          {mode === "detecting" || (mode === "3d" && (!loaderDone || roomLoading)) ? (
            <Suspense fallback={null}>
              <ShowroomLoader
                progress={mode === "detecting" ? 8 : roomLoading ? 60 : Math.max(assetProgress, 6)}
                done={loaderDone && !roomLoading}
                label={
                  mode === "detecting"
                    ? "Checking your device"
                    : roomLoading
                      ? "Walking over"
                      : "Lighting the room"
                }
                title={isStore ? rooms[roomId].label : undefined}
                mark={!isStore}
              />
            </Suspense>
          ) : null}
        </div>
      </div>

      <ProductPanel product={selected} onClose={closePanel} />
    </section>
  );
}
