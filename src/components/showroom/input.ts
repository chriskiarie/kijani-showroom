/**
 * Shared, mutable input state. It lives in a ref (never React state) so the
 * render loop can read it every frame without re-rendering anything.
 */
export type InputState = {
  /** `KeyboardEvent.code` values currently held. */
  keys: Set<string>;
  /** Virtual joystick, each axis -1…1 (y is negative when pushed up). */
  joy: { x: number; y: number };
  /** Pointer-drag deltas in px, consumed by the camera every frame. */
  lookX: number;
  lookY: number;
  /** Wheel / pinch zoom accumulated since the last frame (inspect mode). */
  zoom: number;
};

export function createInput(): InputState {
  return { keys: new Set(), joy: { x: 0, y: 0 }, lookX: 0, lookY: 0, zoom: 0 };
}

/** Keys that drive the camera. Anything else is left to the browser. */
export const MOVE_CODES = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyQ",
  "KeyE",
  "KeyR",
  "KeyF",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "ShiftRight",
]);

/** Arrow keys also scroll the page, so they are only claimed once armed. */
export const ARROW_CODES = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

export function axis(keys: Set<string>, positive: string[], negative: string[]) {
  const pos = positive.some((code) => keys.has(code)) ? 1 : 0;
  const neg = negative.some((code) => keys.has(code)) ? 1 : 0;
  return pos - neg;
}
