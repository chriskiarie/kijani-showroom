"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { RoomConfig } from "@/config/rooms";
import { allProducts } from "@/config/catalog";
import { clamp } from "@/lib/format";
import { axis, type InputState } from "./input";

export type Presence = {
  /** 0 approach, 1 threshold, 2 inside */
  phase: 0 | 1 | 2;
  inside: boolean;
  /** index into room.zones that the player is closest to */
  zone: number;
  /** slug of the product the player is standing next to and facing */
  near: string | null;
};

export type ZoneRequest = { index: number; nonce: number } | null;

/** What the camera should orbit while a piece is being inspected. */
export type InspectTarget = {
  slug: string;
  focus: [number, number, number];
  view?: { theta?: number; dist?: number };
} | null;

type Pose = { x: number; z: number; y: number; yaw: number; pitch: number };

type Glide = { start: number; duration: number; from: Pose; to: Pose };

const WALK_SPEED = 2.4;
const RUN_SPEED = 4.4;
const STREET_BOOST = 1.5;
const TURN_RATE = 1.7;
const DRAG_YAW = 0.0042;
const DRAG_PITCH = 0.0032;
const MAX_PITCH = 0.62;

const ORBIT_RATE = 1.5; // rad/s
const ZOOM_RATE = 1.3; // m/s
const HEIGHT_RATE = 0.7; // m/s
const MIN_DIST = 0.75;
const MAX_DIST = 3.4;
const MIN_H = -0.15;
const MAX_H = 1.1;

const sCamPos = new THREE.Vector3();
const sCamTarget = new THREE.Vector3();
const sDir = new THREE.Vector3();
const sWalkPos = new THREE.Vector3();
const sWalkTarget = new THREE.Vector3();

const inRect = (r: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) =>
  x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

type Rect = { x0: number; x1: number; z0: number; z1: number };

function walkable(room: RoomConfig, x: number, z: number, door: Rect | null) {
  if (door && inRect(door, x, z)) return false;
  return room.walk.some((r) => inRect(r, x, z)) && !room.blockers.some((r) => inRect(r, x, z));
}

/** Slide along walls: try the full move, then each axis on its own. */
function moveWithCollision(
  room: RoomConfig,
  p: { x: number; z: number },
  dx: number,
  dz: number,
  door: Rect | null,
) {
  if (walkable(room, p.x + dx, p.z + dz, door)) {
    p.x += dx;
    p.z += dz;
    return;
  }
  if (walkable(room, p.x + dx, p.z, door)) p.x += dx;
  else if (walkable(room, p.x, p.z + dz, door)) p.z += dz;
}

function shortestAngle(from: number, to: number) {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export function PlayerRig({
  room,
  input,
  enabled,
  doorOpen,
  zoneRequest,
  inspect,
  onPresence,
}: {
  room: RoomConfig;
  input: RefObject<InputState>;
  /** False while a dialog is open: the camera keeps its pose but ignores input. */
  enabled: boolean;
  doorOpen: RefObject<number>;
  zoneRequest: ZoneRequest;
  inspect: InspectTarget;
  onPresence: (presence: Presence) => void;
}) {
  const { camera } = useThree();

  const player = useRef({
    x: room.spawn.x,
    z: room.spawn.z,
    yaw: room.spawn.yaw,
    pitch: -0.02,
    vx: 0,
    vz: 0,
    bob: 0,
    eye: room.eye,
  });
  const glide = useRef<Glide | null>(null);
  const ins = useRef({
    mode: "walk" as "walk" | "toInspect" | "inspect" | "toWalk",
    slug: null as string | null,
    focus: new THREE.Vector3(),
    theta: 0,
    d: 1.8,
    dEff: 1.8,
    h: 0.3,
    start: 0,
    duration: 900,
    fromPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
  });
  const lastPresence = useRef<Presence | null>(null);
  const handledNonce = useRef<number | null>(null);
  const lockedZone = useRef<{ index: number; x: number; z: number; yaw: number } | null>(null);
  const reducedMotion = useRef(false);

  const debug = useRef(false);
  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    debug.current = new URLSearchParams(window.location.search).has("debug");
  }, []);

  // Fresh room → fresh spawn.
  useEffect(() => {
    const p = player.current;
    p.x = room.spawn.x;
    p.z = room.spawn.z;
    p.yaw = room.spawn.yaw;
    p.pitch = -0.02;
    p.eye = room.eye;
    p.vx = 0;
    p.vz = 0;
    glide.current = null;
    ins.current.mode = "walk";
    ins.current.slug = null;
    doorOpen.current = 0;
    lastPresence.current = null;
  }, [room, doorOpen]);

  const products = allProducts.filter((product) => room.productSlugs.includes(product.slug));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = player.current;
    const inp = input.current;
    const ctrl = enabled && inp;

    /* ------------------------------------------------ quick-glide request */
    if (zoneRequest && zoneRequest.nonce !== handledNonce.current) {
      handledNonce.current = zoneRequest.nonce;
      const zone = room.zones[zoneRequest.index];
      if (zone) {
        const [cx, cy, cz] = zone.camera;
        const [tx, ty, tz] = zone.target;
        const dx = tx - cx;
        const dz = tz - cz;
        glide.current = {
          start: performance.now(),
          duration: reducedMotion.current ? 1 : 950,
          from: { x: p.x, z: p.z, y: camera.position.y, yaw: p.yaw, pitch: p.pitch },
          to: {
            x: cx,
            z: cz,
            y: cy,
            yaw: Math.atan2(-dx, -dz),
            pitch: Math.atan2(ty - cy, Math.hypot(dx, dz)),
          },
        };
        p.vx = 0;
        p.vz = 0;
        lockedZone.current = { index: zoneRequest.index, x: cx, z: cz, yaw: Math.atan2(-dx, -dz) };
      }
    }

    /* ------------------------------------------------- inspect transitions */
    const st = ins.current;
    const wantSlug = inspect?.slug ?? null;
    if (wantSlug !== st.slug) {
      st.slug = wantSlug;
      st.fromPos.copy(camera.position);
      camera.getWorldDirection(sDir);
      st.fromTarget.copy(camera.position).addScaledVector(sDir, 3);
      st.start = performance.now();
      st.duration = reducedMotion.current ? 1 : 900;
      if (wantSlug && inspect) {
        st.focus.set(inspect.focus[0], inspect.focus[1], inspect.focus[2]);
        const dx = p.x - st.focus.x;
        const dz = p.z - st.focus.z;
        st.theta = inspect.view?.theta ?? Math.atan2(dx, dz);
        st.d = inspect.view?.dist ?? clamp(Math.hypot(dx, dz), 1.3, 2.4);
        st.dEff = st.d;
        st.h = 0.3;
        st.mode = "toInspect";
        glide.current = null;
        p.vx = 0;
        p.vz = 0;
      } else if (st.mode !== "walk") {
        st.mode = "toWalk";
      }
    }

    const inspectActive = st.mode !== "walk";
    if (inspectActive) {
      if (st.mode === "inspect" && ctrl) {
        const orbit = axis(inp.keys, ["KeyD", "ArrowRight"], ["KeyA", "ArrowLeft"]) + inp.joy.x;
        const zoom = axis(inp.keys, ["KeyS", "ArrowDown"], ["KeyW", "ArrowUp"]) + inp.joy.y;
        const lift = axis(inp.keys, ["KeyR"], ["KeyF"]);
        st.theta += orbit * ORBIT_RATE * dt - inp.lookX * 0.006;
        st.d = clamp(st.d + zoom * ZOOM_RATE * dt + inp.zoom * 0.0022, MIN_DIST, MAX_DIST);
        st.h = clamp(st.h + lift * HEIGHT_RATE * dt + inp.lookY * 0.004, MIN_H, MAX_H);
      }
      if (inp) {
        inp.lookX = 0;
        inp.lookY = 0;
        inp.zoom = 0;
      }

      // Pull the camera in when the orbit would otherwise leave the room.
      let fit = st.d;
      while (fit > MIN_DIST) {
        const cx = st.focus.x + Math.sin(st.theta) * fit;
        const cz = st.focus.z + Math.cos(st.theta) * fit;
        if (room.walk.some((r) => inRect(r, cx, cz))) break;
        fit -= 0.1;
      }
      st.dEff += (fit - st.dEff) * (1 - Math.exp(-9 * dt));
      sCamPos.set(
        st.focus.x + Math.sin(st.theta) * st.dEff,
        st.focus.y + st.h,
        st.focus.z + Math.cos(st.theta) * st.dEff,
      );

      if (st.mode === "toInspect" || st.mode === "toWalk") {
        const t = clamp((performance.now() - st.start) / st.duration, 0, 1);
        const e = smooth(t);
        if (st.mode === "toInspect") {
          sWalkPos.copy(sCamPos);
          sWalkTarget.copy(st.focus);
        } else {
          sWalkPos.set(p.x, p.eye, p.z);
          sWalkTarget
            .set(
              -Math.sin(p.yaw) * Math.cos(p.pitch),
              Math.sin(p.pitch),
              -Math.cos(p.yaw) * Math.cos(p.pitch),
            )
            .multiplyScalar(3)
            .add(sWalkPos);
        }
        sCamPos.lerpVectors(st.fromPos, sWalkPos, e);
        sCamTarget.lerpVectors(st.fromTarget, sWalkTarget, e);
        if (t >= 1) st.mode = st.mode === "toInspect" ? "inspect" : "walk";
      } else {
        sCamTarget.copy(st.focus);
      }
      camera.position.copy(sCamPos);
      camera.lookAt(sCamTarget);
    }

    // The walking controller only runs when no inspect move is in progress.
    walk: {
      if (inspectActive && st.mode !== "walk") break walk;
    let eye = p.eye;

    if (glide.current) {
      const g = glide.current;
      const t = clamp((performance.now() - g.start) / g.duration, 0, 1);
      const e = smooth(t);
      p.x = g.from.x + (g.to.x - g.from.x) * e;
      p.z = g.from.z + (g.to.z - g.from.z) * e;
      p.yaw = g.from.yaw + shortestAngle(g.from.yaw, g.to.yaw) * e;
      p.pitch = g.from.pitch + (g.to.pitch - g.from.pitch) * e;
      p.eye = g.from.y + (g.to.y - g.from.y) * e;
      eye = p.eye;
      if (t >= 1) {
        glide.current = null;
        // Settle the eye height back to normal over the next frames.
        p.pitch = clamp(p.pitch, -MAX_PITCH, MAX_PITCH);
      }
    } else if (ctrl) {
      p.eye += (room.eye - p.eye) * (1 - Math.exp(-4 * dt));
      eye = p.eye;

      /* ----------------------------------------------------------- look */
      const turn = axis(inp.keys, ["KeyQ"], ["KeyE"]);
      p.yaw += turn * TURN_RATE * dt - inp.lookX * DRAG_YAW;
      p.pitch = clamp(p.pitch - inp.lookY * DRAG_PITCH, -MAX_PITCH, MAX_PITCH);
      inp.lookX = 0;
      inp.lookY = 0;

      /* ----------------------------------------------------------- move */
      const forward =
        axis(inp.keys, ["KeyW", "ArrowUp"], ["KeyS", "ArrowDown"]) - inp.joy.y;
      const strafe = axis(inp.keys, ["KeyD", "ArrowRight"], ["KeyA", "ArrowLeft"]) + inp.joy.x;
      const magnitude = Math.min(1, Math.hypot(forward, strafe));
      const running = inp.keys.has("ShiftLeft") || inp.keys.has("ShiftRight");
      const outside = p.z > room.insideZ + 0.4;
      const speed = (running ? RUN_SPEED : WALK_SPEED) * (outside ? STREET_BOOST : 1);

      const sin = Math.sin(p.yaw);
      const cos = Math.cos(p.yaw);
      const len = Math.hypot(forward, strafe) || 1;
      const wishX = ((-sin * forward + cos * strafe) / len) * speed * magnitude;
      const wishZ = ((-cos * forward - sin * strafe) / len) * speed * magnitude;

      const k = 1 - Math.exp(-9 * dt);
      p.vx += (wishX - p.vx) * k;
      p.vz += (wishZ - p.vz) * k;
      // A door that has not swung open yet is solid.
      const doorBlock: Rect | null =
        doorOpen.current < 0.8
          ? { x0: room.door.x - 1.4, x1: room.door.x + 1.4, z0: room.door.z - 0.45, z1: room.door.z + 0.4 }
          : null;
      moveWithCollision(room, p, p.vx * dt, p.vz * dt, doorBlock);

      const moving = Math.hypot(p.vx, p.vz);
      if (!reducedMotion.current) {
        p.bob += moving * dt * 2.6;
        eye += Math.sin(p.bob * 2) * 0.016 * Math.min(1, moving / WALK_SPEED);
      }
    } else {
      p.vx = 0;
      p.vz = 0;
      if (inp) {
        inp.lookX = 0;
        inp.lookY = 0;
      }
    }

    camera.position.set(p.x, eye, p.z);
    camera.rotation.set(p.pitch, p.yaw, 0, "YXZ");
    }

    /* ------------------------------------------------------- proximity door */
    const inside = p.z < room.insideZ;
    const distToDoor = Math.hypot(p.x - room.door.x, p.z - room.door.z);
    const wantOpen = inside || distToDoor < 7.5 ? 1 : distToDoor > 9.5 ? 0 : doorOpen.current > 0.5 ? 1 : 0;
    const dk = 1 - Math.exp(-3.4 * dt);
    doorOpen.current += (wantOpen - doorOpen.current) * dk;

    /* --------------------------------------------------------------- presence */
    const phase: 0 | 1 | 2 = inside ? 2 : p.z > room.approachZ ? 0 : 1;

    let zone = 0;
    if (inside && p.z < -2.6) {
      let best = Infinity;
      room.zones.forEach((z, index) => {
        if (index === 0) return;
        const d = Math.hypot(z.target[0] - p.x, z.target[2] - p.z);
        if (d < best) {
          best = d;
          zone = index;
        }
      });
    }

    let near: string | null = null;
    if (inside) {
      const fx = -Math.sin(p.yaw);
      const fz = -Math.cos(p.yaw);
      let best = 2.3;
      for (const product of products) {
        const dx = product.hotspot[0] - p.x;
        const dz = product.hotspot[2] - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist > best) continue;
        const facing = (dx * fx + dz * fz) / (dist || 1);
        if (facing < 0.35) continue;
        best = dist;
        near = product.slug;
      }
    }

    if (debug.current) {
      (window as unknown as { __kijani?: unknown }).__kijani = {
        x: p.x,
        z: p.z,
        yaw: p.yaw,
        pitch: p.pitch,
        door: doorOpen.current,
      };
    }

    const lock = lockedZone.current;
    if (lock) {
      const moved = Math.hypot(p.x - lock.x, p.z - lock.z) > 0.7;
      const turned = Math.abs(shortestAngle(lock.yaw, p.yaw)) > 0.6;
      if (!glide.current && (moved || turned)) lockedZone.current = null;
      else zone = lock.index;
    }

    const last = lastPresence.current;
    if (!last || last.phase !== phase || last.zone !== zone || last.near !== near || last.inside !== inside) {
      const next = { phase, inside, zone, near };
      lastPresence.current = next;
      onPresence(next);
    }

  });

  return null;
}
