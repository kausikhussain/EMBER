"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Beer } from "@/data/beers";

export type StoryStage = "hero" | "dive" | "read" | "flavour" | "cold" | "pour" | "range" | "shop" | "footer";
export type StoryRig = { stage: StoryStage; progress: number; scrollVelocity: number; active: number };

function makeLabel(beer: Beer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024; canvas.height = 1024;
  const context = canvas.getContext("2d")!;
  const gradient = context.createLinearGradient(0, 0, 1024, 1024);
  gradient.addColorStop(0, beer.label); gradient.addColorStop(0.58, beer.accent); gradient.addColorStop(1, beer.deep);
  context.fillStyle = gradient; context.fillRect(0, 0, 1024, 1024);
  context.globalAlpha = 0.26;
  context.strokeStyle = "#ffe8bd"; context.lineWidth = 18;
  for (let index = -5; index < 10; index += 1) {
    context.beginPath();
    if (beer.motif === "waves") context.arc(512, index * 110, 600, 0, Math.PI);
    else { context.moveTo(index * 140, 0); context.lineTo(index * 140 + 520, 1024); }
    context.stroke();
  }
  context.globalAlpha = 1;
  context.fillStyle = "#fff5e4";
  context.textAlign = "center";
  context.font = "800 44px Arial";
  context.letterSpacing = "12px";
  context.fillText("KILNHOUSE", 512, 132);
  context.fillStyle = "#17120e";
  context.beginPath(); context.arc(512, 620, 210, 0, Math.PI * 2); context.fill();
  context.fillStyle = "#fff5e4";
  context.font = `900 ${beer.short.length > 8 ? 70 : 112}px Impact, Arial Black, sans-serif`;
  context.fillText(beer.short, 512, 420);
  context.font = "700 32px Arial"; context.letterSpacing = "6px";
  context.fillText(`${beer.style.toUpperCase()}  •  ${beer.abv} ABV`, 512, 890);
  context.fillStyle = beer.accent;
  for (let i = 0; i < 18; i += 1) { context.beginPath(); context.arc(512 + Math.cos(i * 0.35) * 128, 620 + Math.sin(i * 0.35) * 128, 8 + (i % 3) * 5, 0, Math.PI * 2); context.fill(); }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Can({ beer, rig }: { beer: Beer; rig: React.MutableRefObject<StoryRig> }) {
  const group = useRef<THREE.Group>(null);
  const { size } = useThree();
  const label = useMemo(() => makeLabel(beer), [beer]);
  const metal = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#d7d4c9", metalness: 1, roughness: 0.18, clearcoat: 0.65 }), []);
  const labelMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ map: label, metalness: 0.18, roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: 0.12 }), [label]);
  useFrame(({ clock }, delta) => {
    const node = group.current; if (!node) return;
    const { stage, progress, scrollVelocity } = rig.current;
    const isPhone = size.width < 768;
    const target = new THREE.Vector3(0, 0.05, 0);
    let scale = 1;
    let rotationX = 0.08;
    let rotationY = -0.22 + Math.sin(clock.elapsedTime * 0.7) * 0.08;
    let rotationZ = -0.14;
    if (stage === "dive") { target.set(0.55, -0.15 + progress * 0.22, 0); scale = 1.06; rotationX = 0.58; rotationZ = -0.48; }
    if (stage === "read") { target.set(1.7, 0, 0.1); scale = 1.58; rotationY = Math.PI + 0.08; rotationX = 0; rotationZ = 0; }
    if (stage === "flavour") { target.set(0, 0.02, 0); scale = 1.15; rotationY = -0.12; rotationZ = Math.sin(clock.elapsedTime) * 0.035; }
    if (stage === "cold") { target.set(0, 0.1, 0); scale = 1.1; rotationY = 0.05; rotationZ = 0; }
    if (stage === "pour") { target.set(1.45, 1.18, 0); scale = 0.94; rotationY = -0.2; rotationZ = -1.27 * Math.min(1, progress * 1.35); }
    if (stage === "range") { target.set(0, 0.35, -1); scale = 0.66; rotationY = 0; rotationZ = 0; }
    if (stage === "shop" || stage === "footer") { target.set(0, -8, -5); scale = 0.1; }
    if (isPhone) {
      scale *= stage === "hero" ? 0.61 : 0.76;
      if (stage === "hero") target.y = -0.42;
    }
    const ease = 1 - Math.exp(-6 * delta);
    node.position.lerp(target, ease);
    node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, scale, 6, delta));
    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, rotationX + Math.min(0.16, Math.abs(scrollVelocity) * 0.00005), 6, delta);
    node.rotation.y = THREE.MathUtils.damp(node.rotation.y, rotationY, 6, delta);
    node.rotation.z = THREE.MathUtils.damp(node.rotation.z, rotationZ, 6, delta);
  });
  return <group ref={group}>
    <mesh material={labelMaterial} rotation={[0, Math.PI, 0]} castShadow receiveShadow><cylinderGeometry args={[0.88, 0.88, 3.35, 64, 1, true]} /></mesh>
    <mesh position={[0, 1.82, 0]} material={metal}><cylinderGeometry args={[0.72, 0.88, 0.27, 64]} /></mesh>
    <mesh position={[0, -1.82, 0]} material={metal}><cylinderGeometry args={[0.88, 0.82, 0.2, 64]} /></mesh>
    <mesh position={[0, 1.98, 0]} rotation={[0, 0, 0]} material={metal}><cylinderGeometry args={[0.71, 0.71, 0.06, 64]} /></mesh>
    <mesh position={[0.05, 2.04, 0]} rotation={[0, 0.2, 0]} material={metal}><torusGeometry args={[0.24, 0.045, 12, 32]} /></mesh>
    <mesh position={[0, -2.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.05, 64]} /><meshBasicMaterial color="#000000" transparent opacity={0.2} /></mesh>
  </group>;
}

function Glass({ rig, color }: { rig: React.MutableRefObject<StoryRig>; color: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const shown = rig.current.stage === "pour" ? 1 : 0;
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, shown ? -1.4 : -7, 7, delta);
    ref.current.visible = shown > 0.01;
  });
  return <group ref={ref} position={[-0.1, -7, 0]}>
    <mesh><cylinderGeometry args={[0.93, 0.78, 2.4, 48, 1, true]} /><meshPhysicalMaterial color="#eff8ff" transparent opacity={0.22} roughness={0.03} transmission={0.25} /></mesh>
    <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.84, 0.72, 1.55, 48]} /><meshPhysicalMaterial color={color} transparent opacity={0.82} roughness={0.15} /></mesh>
    <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.86, 0.82, 0.2, 48]} /><meshStandardMaterial color="#fff6d7" roughness={0.75} /></mesh>
  </group>;
}

function Scene({ beer, rig }: { beer: Beer; rig: React.MutableRefObject<StoryRig> }) {
  return <>
    <ambientLight intensity={1.35} />
    <directionalLight position={[4, 6, 6]} intensity={2.8} color="#fff3da" castShadow />
    <pointLight position={[-5, 1, 4]} intensity={36} color={beer.accent} distance={12} />
    <pointLight position={[4, 0, -2]} intensity={28} color="#ffd083" distance={10} />
    <Environment preset="city" />
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.25}><Can beer={beer} rig={rig} /></Float>
    <Glass rig={rig} color={beer.liquid} />
    <Sparkles count={90} scale={[9, 8, 3]} size={2} speed={0.3} color={beer.accent} />
  </>;
}

export function SceneCanvas({ beer, rig }: { beer: Beer; rig: React.MutableRefObject<StoryRig> }) {
  return <div className="scene-canvas" aria-hidden="true"><Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0.3, 10], fov: 31 }} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}>
    <Scene beer={beer} rig={rig} />
  </Canvas></div>;
}
