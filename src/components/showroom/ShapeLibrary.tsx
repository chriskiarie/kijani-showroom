"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { ShapeName } from "@/config/shapes";

/**
 * Procedural stand-ins, each roughly 0.2 to 0.45 m tall, origin at the base.
 * Built from primitives so they cost almost nothing to download.
 */
function Body({ shape, colour }: { shape: ShapeName; colour: string }) {
  const c = useMemo(() => new THREE.Color(colour), [colour]);
  const dark = useMemo(() => c.clone().multiplyScalar(0.55), [c]);
  const mat = <meshStandardMaterial color={c} roughness={0.55} metalness={0.05} />;
  const matDark = <meshStandardMaterial color={dark} roughness={0.7} />;
  switch (shape) {
    case "vase":
      return (
        <group>
          <mesh castShadow position={[0, 0.17, 0]}><sphereGeometry args={[0.15, 24, 16]} />{mat}</mesh>
          <mesh castShadow position={[0, 0.34, 0]}><cylinderGeometry args={[0.05, 0.08, 0.2, 20]} />{mat}</mesh>
        </group>
      );
    case "bowl":
      return (
        <mesh castShadow position={[0, 0.1, 0]} rotation={[Math.PI, 0, 0]}>
          <sphereGeometry args={[0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={c} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      );
    case "mug":
      return (
        <group>
          <mesh castShadow position={[0, 0.07, 0]}><cylinderGeometry args={[0.065, 0.06, 0.14, 24]} />{mat}</mesh>
          <mesh castShadow position={[0.085, 0.07, 0]}><torusGeometry args={[0.04, 0.012, 10, 20]} />{mat}</mesh>
        </group>
      );
    case "bottle":
      return (
        <group>
          <mesh castShadow position={[0, 0.14, 0]}><cylinderGeometry args={[0.06, 0.06, 0.28, 24]} />{mat}</mesh>
          <mesh castShadow position={[0, 0.34, 0]}><cylinderGeometry args={[0.022, 0.05, 0.12, 20]} />{mat}</mesh>
          <mesh castShadow position={[0, 0.41, 0]}><cylinderGeometry args={[0.026, 0.026, 0.03, 16]} />{matDark}</mesh>
        </group>
      );
    case "jar":
      return (
        <group>
          <mesh castShadow position={[0, 0.1, 0]}><cylinderGeometry args={[0.09, 0.09, 0.2, 28]} />{mat}</mesh>
          <mesh castShadow position={[0, 0.22, 0]}><cylinderGeometry args={[0.095, 0.095, 0.04, 28]} />{matDark}</mesh>
        </group>
      );
    case "book":
      return (
        <group rotation={[0, 0.3, 0]}>
          <mesh castShadow position={[0, 0.03, 0]}><boxGeometry args={[0.22, 0.06, 0.3]} />{mat}</mesh>
          <mesh position={[0.005, 0.03, 0]}><boxGeometry args={[0.205, 0.045, 0.285]} /><meshStandardMaterial color="#f1ebde" roughness={0.9} /></mesh>
          <mesh castShadow position={[0, 0.075, 0]}><boxGeometry args={[0.22, 0.03, 0.3]} />{mat}</mesh>
        </group>
      );
    case "box":
      return (
        <group>
          <mesh castShadow position={[0, 0.09, 0]}><boxGeometry args={[0.3, 0.18, 0.22]} />{mat}</mesh>
          <mesh position={[0, 0.09, 0]}><boxGeometry args={[0.04, 0.185, 0.225]} />{matDark}</mesh>
        </group>
      );
    case "lamp":
      return (
        <group>
          <mesh castShadow position={[0, 0.02, 0]}><cylinderGeometry args={[0.1, 0.11, 0.04, 24]} />{matDark}</mesh>
          <mesh castShadow position={[0, 0.2, 0]}><cylinderGeometry args={[0.015, 0.015, 0.36, 12]} />{matDark}</mesh>
          <mesh castShadow position={[0, 0.42, 0]}><cylinderGeometry args={[0.09, 0.15, 0.2, 28, 1, true]} /><meshStandardMaterial color={c} roughness={0.8} side={THREE.DoubleSide} emissive={c} emissiveIntensity={0.18} /></mesh>
        </group>
      );
    case "cushion":
      return (
        <mesh castShadow position={[0, 0.1, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.22, 24, 16]} />{mat}</mesh>
      );
    case "basket":
      return (
        <group>
          <mesh castShadow position={[0, 0.12, 0]}><cylinderGeometry args={[0.2, 0.15, 0.24, 28, 1, true]} /><meshStandardMaterial color={c} roughness={0.95} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.15, 0.15, 0.02, 28]} />{matDark}</mesh>
          <mesh castShadow position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.012, 8, 32]} />{matDark}</mesh>
        </group>
      );
  }
}

export function Shape({ shape, colour }: { shape: ShapeName; colour: string }) {
  return <Body shape={shape} colour={colour} />;
}
