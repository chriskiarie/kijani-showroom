"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { roomForKit } from "@/config/rooms";

const stone = "#cfc3ae";
const { sign, theme: boutiqueTheme } = roomForKit("boutique");
const { facade: stucco, ink, accentDeep: bronze } = boutiqueTheme;

function drawSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  spacing: number,
) {
  const widths = [...text].map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + spacing * (text.length - 1);
  let cursor = centerX - total / 2;
  ctx.textAlign = "left";
  [...text].forEach((char, index) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[index] + spacing;
  });
}

function useSignTexture() {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#211f1b";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = "#f3eadc";
    ctx.font = "500 84px Georgia, 'Times New Roman', serif";
    ctx.textBaseline = "middle";
    drawSpaced(ctx, sign.text, 512, 105, 6);

    ctx.fillStyle = "#c08a52";
    ctx.font = "600 24px Arial, Helvetica, sans-serif";
    drawSpaced(ctx, sign.sub, 512, 192, 5);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    setTexture(tex);
    return () => tex.dispose();
  }, []);

  return texture;
}

function Shrub({
  position,
  scale = 1,
  tone = "#5f6a4f",
}: {
  position: [number, number, number];
  scale?: number;
  tone?: string;
}) {
  return (
    <group position={position} scale={scale}>
      {[
        [0, 0.38, 0, 0.42],
        [0.32, 0.5, 0.08, 0.34],
        [-0.28, 0.46, -0.1, 0.3],
        [0.05, 0.68, -0.24, 0.26],
        [-0.12, 0.6, 0.26, 0.24],
      ].map(([x, y, z, r], index) => (
        <mesh key={index} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? tone : "#6d775a"}
            roughness={0.92}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 2.4, 8]} />
        <meshStandardMaterial color="#5b4a37" roughness={0.9} />
      </mesh>
      {[
        [0, 2.9, 0, 1.25],
        [0.8, 2.4, 0.3, 0.85],
        [-0.7, 2.5, -0.2, 0.78],
        [0.15, 3.5, -0.45, 0.7],
      ].map(([x, y, z, r], index) => (
        <mesh key={index} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color="#67704f" roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function Exterior() {
  const sign = useSignTexture();

  const slabs = useMemo(
    () => Array.from({ length: 10 }, (_, index) => 1.4 + index * 1.5),
    [],
  );

  return (
    <group>
      {/* ground + approach */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 6]} receiveShadow>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial color="#8f8778" roughness={1} metalness={0} />
      </mesh>

      {slabs.map((z, index) => (
        <mesh key={z} position={[index % 2 === 0 ? 0 : 0.045, 0.02, z]} receiveShadow>
          <boxGeometry args={[2.5, 0.06, 1.34]} />
          <meshStandardMaterial color={stone} roughness={0.9} />
        </mesh>
      ))}

      {/* low garden walls */}
      {[-3.05, 3.05].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.32, 8.2]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.64, 14.5]} />
            <meshStandardMaterial color={stucco} roughness={0.95} />
          </mesh>
          <mesh position={[x, 0.66, 8.2]} castShadow>
            <boxGeometry args={[0.42, 0.06, 14.6]} />
            <meshStandardMaterial color={ink} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* facade */}
      {[-4.15, 4.15].map((x) => (
        <mesh key={x} position={[x, 2.2, 0.15]} castShadow receiveShadow>
          <boxGeometry args={[5.7, 4.4, 0.34]} />
          <meshStandardMaterial color={stucco} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 3.53, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 1.74, 0.34]} />
        <meshStandardMaterial color={stucco} roughness={0.95} />
      </mesh>
      {/* parapet cap */}
      <mesh position={[0, 4.44, 0.15]} castShadow>
        <boxGeometry args={[14.2, 0.1, 0.44]} />
        <meshStandardMaterial color={ink} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* fluted bronze fins on the facade */}
      {[-6.4, -5.2, -3.2, 3.2, 5.2, 6.4].map((x) => (
        <mesh key={x} position={[x, 2.2, 0.34]} castShadow>
          <boxGeometry args={[0.08, 4.1, 0.08]} />
          <meshStandardMaterial color={bronze} roughness={0.45} metalness={0.6} />
        </mesh>
      ))}

      {/* canopy */}
      <mesh position={[0, 3.34, 0.72]} castShadow>
        <boxGeometry args={[3.5, 0.1, 1.5]} />
        <meshStandardMaterial color={ink} roughness={0.45} metalness={0.3} />
      </mesh>
      {[-1.55, 1.55].map((x) => (
        <mesh key={x} position={[x, 3.0, 1.36]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.7, 8]} />
          <meshStandardMaterial color={bronze} roughness={0.4} metalness={0.8} />
        </mesh>
      ))}

      {/* sign */}
      {sign ? (
        <mesh position={[0, 2.98, 0.325]}>
          <planeGeometry args={[2.5, 0.625]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
      ) : null}

      {/* planters + planting */}
      {[
        [-2.35, 1.55, 1],
        [2.35, 1.55, 1.1],
      ].map(([x, z, s], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.44, 0.36, 0.84, 20]} />
            <meshStandardMaterial color="#38352f" roughness={0.8} />
          </mesh>
          <Shrub position={[0, 0.78, 0]} scale={s as number} />
        </group>
      ))}

      <Shrub position={[-4.4, 0, 2.6]} scale={1.5} />
      <Shrub position={[4.5, 0, 3.1]} scale={1.7} />

      {/* bollards */}
      {[4.2, 7.2, 10.2].map((z) => (
        <group key={z}>
          {[-2.85, 2.85].map((x) => (
            <group key={x} position={[x, 0, z]}>
              <mesh position={[0, 0.36, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.08, 0.72, 10]} />
                <meshStandardMaterial color={ink} roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.73, 0]}>
                <sphereGeometry args={[0.07, 10, 8]} />
                <meshStandardMaterial
                  color="#ffe3bb"
                  emissive="#ffcf99"
                  emissiveIntensity={2.4}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      <Tree position={[8.5, 0, 8.5]} scale={1.3} />
      <Tree position={[-9.5, 0, 13]} scale={1.55} />
      <Tree position={[11, 0, 18]} scale={1.1} />

      {/* distant neighbours, softened by fog */}
      {[
        [-16, 26, 8, 12, 7],
        [16, 30, 9, 14, 8],
        [-28, 34, 7, 10, 10],
        [27, 38, 8, 12, 12],
        [0, 42, 18, 9, 14],
      ].map(([x, z, w, h, d], index) => (
        <mesh key={index} position={[x, h / 2, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color="#b6ac9c" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
