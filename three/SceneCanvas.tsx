"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Component, useEffect, useMemo, useRef, useState, type ErrorInfo, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { Beer } from "@/data/beers";

export type StoryStage = "hero" | "dive" | "read" | "flavour" | "cold" | "pour" | "range" | "shop" | "footer";
export type StoryRig = { stage: StoryStage; progress: number; scrollVelocity: number; active: number };

const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;

/** Artwork is authored here rather than fetched, so the product never depends on an unlicensed model or image. */
function makeLabel(beer: Beer) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const c = canvas.getContext("2d")!;
  c.fillStyle = beer.label;
  c.fillRect(0, 0, canvas.width, canvas.height);

  // Whole-number pattern repeats keep the artwork seamless around the cylinder.
  c.save();
  c.globalAlpha = .23;
  if (beer.motif === "waves") {
    c.strokeStyle = "#f8f2df";
    c.lineWidth = 23;
    for (let y = 40; y < 1100; y += 135) {
      c.beginPath();
      for (let x = 0; x <= 2048; x += 8) {
        const py = y + Math.sin(x / 2048 * Math.PI * 8) * 27;
        if (!x) c.moveTo(x, py); else c.lineTo(x, py);
      }
      c.stroke();
    }
  } else if (beer.motif === "rings") {
    c.strokeStyle = "#ffbfd8"; c.lineWidth = 12;
    for (let x = -256; x <= 2304; x += 512) for (let radius = 55; radius < 700; radius += 75) {
      c.beginPath(); c.arc(x, 580, radius, 0, Math.PI * 2); c.stroke();
    }
  } else if (beer.motif === "halftone") {
    c.fillStyle = "#ffdfb2";
    for (let y = 20; y < 1000; y += 48) for (let x = 0; x < 2048; x += 48) {
      c.beginPath(); c.arc(x + (y % 96 ? 24 : 0), y, 5 + (y / 48 % 4) * 1.5, 0, Math.PI * 2); c.fill();
    }
  } else if (beer.motif === "stars") {
    c.fillStyle = "#e8bd55";
    for (let x = 25; x < 2048; x += 116) for (let y = 30; y < 1000; y += 128) {
      const dx = x + (y % 256 ? 50 : 0);
      c.beginPath(); c.moveTo(dx, y - 12); c.lineTo(dx + 3, y - 3); c.lineTo(dx + 12, y); c.lineTo(dx + 3, y + 3); c.lineTo(dx, y + 12); c.lineTo(dx - 3, y + 3); c.lineTo(dx - 12, y); c.lineTo(dx - 3, y - 3); c.closePath(); c.fill();
    }
  } else {
    for (let x = -512; x < 2560; x += 512) {
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        c.fillStyle = i % 2 ? "#ffe2a6" : "#a21913";
        c.beginPath(); c.moveTo(x, 610); c.lineTo(x + Math.cos(a) * 1100, 610 + Math.sin(a) * 1100); c.lineTo(x + Math.cos(a + .19) * 1100, 610 + Math.sin(a + .19) * 1100); c.closePath(); c.fill();
      }
    }
  }
  c.restore();

  const centre = 1024;
  const light = beer.id === "golden-hour" || beer.id === "haze";
  const ink = light ? "#211610" : "#fff5dd";
  const shadow = beer.deep;
  c.textAlign = "center";
  c.fillStyle = ink;
  c.font = "800 35px 'Arial Narrow', sans-serif";
  c.letterSpacing = "9px";
  c.fillText("K I L N H O U S E", centre, 115);
  c.fillRect(centre - 375, 102, 70, 3);
  c.fillRect(centre + 305, 102, 70, 3);
  c.letterSpacing = "-2px";
  c.font = `900 ${beer.short.length > 9 ? 98 : 146}px Impact, 'Arial Narrow', sans-serif`;
  c.fillStyle = shadow; c.fillText(beer.short, centre + 7, 278, 770);
  c.fillStyle = ink; c.fillText(beer.short, centre, 270, 770);
  c.letterSpacing = "4px";
  c.font = "bold 27px Arial, sans-serif";
  c.fillText(beer.style.toUpperCase(), centre, 322);

  // A two-colour screen-printed illustration: each beer gets its own symbol.
  c.fillStyle = "#f4e6c6"; c.beginPath(); c.arc(centre, 570, 185, 0, Math.PI * 2); c.fill();
  c.strokeStyle = beer.deep; c.lineWidth = 5; c.beginPath(); c.arc(centre, 570, 170, 0, Math.PI * 2); c.stroke();
  c.save(); c.translate(centre, 570); c.rotate(-.2);
  if (beer.id === "nightjar") {
    c.fillStyle = beer.deep; c.beginPath(); c.arc(0, 0, 113, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#eec052"; c.beginPath(); c.arc(35, -30, 80, 0, Math.PI * 2); c.fill();
    c.fillStyle = beer.deep; c.beginPath(); c.arc(65, -55, 75, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#eec052"; c.font = "bold 100px Georgia, serif"; c.fillText("✦", -37, 85);
  } else if (beer.id === "golden-hour") {
    c.strokeStyle = "#ab6417"; c.lineWidth = 12; c.lineCap = "round";
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 27, 115); c.quadraticCurveTo(i * 28 + 12, 0, i * 18, -100); c.stroke();
      for (let y = -65; y < 65; y += 36) { c.beginPath(); c.moveTo(i * 23, y + 20); c.lineTo(i * 23 - 20, y); c.moveTo(i * 23, y + 20); c.lineTo(i * 23 + 20, y); c.stroke(); } }
  } else {
    const fruit = beer.id === "tide" ? "#a9c63c" : beer.id === "kokum" ? "#7e1954" : beer.id === "haze" ? "#e99c30" : "#d37a35";
    c.fillStyle = fruit; c.beginPath(); c.ellipse(0, 10, 104, beer.id === "haze" ? 123 : 102, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = beer.deep; c.lineWidth = 5; c.stroke();
    c.fillStyle = "#47804a"; c.beginPath(); c.moveTo(0, -90); c.quadraticCurveTo(12, -151, 87, -140); c.quadraticCurveTo(73, -80, 0, -90); c.fill();
    c.strokeStyle = "rgba(255,245,215,.5)"; c.lineWidth = 4; c.beginPath(); c.arc(-30, -20, 54, 2.6, 4.7); c.stroke();
  }
  c.restore();
  c.fillStyle = ink; c.font = "bold 25px Arial, sans-serif"; c.letterSpacing = "3px";
  c.fillText(`${beer.abv} ABV   •   ${beer.ibu} IBU   •   500 ML`, centre, 866);
  c.fillRect(centre - 330, 893, 660, 3);
  c.font = "bold 20px Arial, sans-serif"; c.letterSpacing = "4px";
  c.fillText("A LITTLE LOUDER BY DESIGN", centre, 929);
  // Back-label text appears when the same cylinder turns in the reading stage.
  c.textAlign = "left"; c.letterSpacing = "1px"; c.fillStyle = ink; c.font = "bold 26px Arial";
  for (const x of [65, 1600]) {
    c.fillText("KILNHOUSE", x, 180);
    c.font = "italic 26px Georgia, serif";
    const words = beer.description.split(" "); let line = ""; let y = 245;
    for (const word of words) { const next = `${line}${word} `; if (c.measureText(next).width > 340) { c.fillText(line, x, y); y += 38; line = `${word} `; } else line = next; }
    c.fillText(line, x, y); c.font = "bold 25px Arial"; c.fillText(`${beer.abv} ABV  /  ${beer.ibu} IBU`, x, 720);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function Drops({ rig }: { rig: RefObject<StoryRig> }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  useEffect(() => {
    if (!ref.current) return;
    const helper = new THREE.Object3D();
    for (let i = 0; i < 120; i++) {
      const angle = i * 2.39996;
      const y = -1.43 + ((i * 47) % 120) / 120 * 2.86;
      const radius = .792;
      helper.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
      const size = .018 + ((i * 19) % 9) * .0035;
      helper.scale.set(size, size * 1.3, size * .55);
      helper.lookAt(helper.position.x * 2, y, helper.position.z * 2);
      helper.updateMatrix(); ref.current.setMatrixAt(i, helper.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((_, delta) => {
    if (!ref.current || !material.current) return;
    const visible = rig.current.stage === "cold" || rig.current.stage === "pour";
    material.current.opacity = THREE.MathUtils.damp(material.current.opacity, visible ? .8 : 0, 4, delta);
    ref.current.visible = material.current.opacity > .01;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, 120]} visible={false}>
    <sphereGeometry args={[1, 8, 6]} />
    <meshPhysicalMaterial ref={material} color="#fff" transparent opacity={0} roughness={.12} metalness={.1} clearcoat={1} />
  </instancedMesh>;
}

function Can({ beer, rig, canRef }: { beer: Beer; rig: RefObject<StoryRig>; canRef: RefObject<THREE.Group | null> }) {
  const { size } = useThree();
  const label = useMemo(() => makeLabel(beer), [beer]);
  const target = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => () => label.dispose(), [label]);
  useFrame(({ clock }, rawDelta) => {
    const node = canRef.current; if (!node) return;
    const delta = Math.min(rawDelta, .05);
    const { stage, progress, scrollVelocity } = rig.current;
    const phone = size.width < 768;
    let scale = .88; let rx = .04; let ry = -.12 + Math.sin(clock.elapsedTime * .55) * .045; let rz = -.12;
    target.set(0, .05 + Math.sin(clock.elapsedTime * 1.1) * .035, 0);
    if (stage === "dive") { target.set(phone ? .34 : 1.05, -.08 + progress * .18, 0); scale = .92; rx = .3; ry = .22; rz = -.34; }
    if (stage === "read") { target.set(phone ? .78 : 2.4, phone ? -1.12 : -.12, 0); scale = phone ? .7 : 1.1; ry = Math.PI; rx = 0; rz = .04; }
    if (stage === "flavour") { target.set(0, .03, 0); scale = .95; ry = -.06; rz = Math.sin(clock.elapsedTime * .7) * .025; }
    if (stage === "cold") { target.set(0, .1, 0); scale = .94; ry = .05; rz = 0; }
    if (stage === "pour") { target.set(phone ? .73 : 1.25, phone ? .65 : 1.18, 0); scale = phone ? .3 : .75; ry = -.1; rz = smooth(progress, .04, .38) * 1.18; }
    if (stage === "range") { target.set(0, -8, -3); scale = .3; ry = 0; rz = 0; }
    if (stage === "shop" || stage === "footer") { target.set(0, -8, -5); scale = .1; }
    if (phone && stage !== "pour") { scale *= .7; if (stage === "hero") target.y = -.34; }
    const rate = 1 - Math.exp(-5.5 * delta);
    node.position.lerp(target, rate);
    node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, scale, 5.5, delta));
    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, rx + clamp(Math.abs(scrollVelocity) * .00005, 0, .07), 5.5, delta);
    node.rotation.y = THREE.MathUtils.damp(node.rotation.y, ry, 5.5, delta);
    node.rotation.z = THREE.MathUtils.damp(node.rotation.z, rz, 5.5, delta);
  });
  return <group ref={canRef}>
    <mesh rotation={[0, Math.PI, 0]}><cylinderGeometry args={[.79, .79, 3.06, 64, 1, true]} /><meshPhysicalMaterial map={label} metalness={.22} roughness={.27} clearcoat={.65} clearcoatRoughness={.16} /></mesh>
    <mesh position={[0, 1.64, 0]}><cylinderGeometry args={[.65, .79, .22, 64]} /><meshStandardMaterial color="#d5d2cb" metalness={.95} roughness={.23} /></mesh>
    <mesh position={[0, -1.62, 0]}><cylinderGeometry args={[.79, .72, .18, 64]} /><meshStandardMaterial color="#c5c3bc" metalness={.95} roughness={.25} /></mesh>
    <mesh position={[0, 1.77, 0]}><cylinderGeometry args={[.66, .66, .055, 64]} /><meshStandardMaterial color="#e0ddd4" metalness={.95} roughness={.23} /></mesh>
    <mesh position={[0, 1.805, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[.625, .025, 12, 64]} /><meshStandardMaterial color="#f6f2e6" metalness={1} roughness={.16} /></mesh>
    <mesh position={[0, 1.81, .01]} rotation={[-Math.PI / 2, 0, -.12]}><torusGeometry args={[.19, .035, 10, 28]} /><meshStandardMaterial color="#aeaca6" metalness={1} roughness={.24} /></mesh>
    <mesh position={[0, -1.72, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[.71, .025, 10, 64]} /><meshStandardMaterial color="#e8e3d9" metalness={1} roughness={.2} /></mesh>
    <Drops rig={rig} />
  </group>;
}

function Pour({ rig, color, canRef }: { rig: RefObject<StoryRig>; color: string; canRef: RefObject<THREE.Group | null> }) {
  const { size } = useThree();
  const glass = useRef<THREE.Group>(null);
  const liquid = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Mesh>(null);
  const stream = useRef<THREE.Mesh>(null);
  const positions = useMemo(() => new Float32Array((33) * (9) * 3), []);
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry(); const index: number[] = [];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 8; x++) { const a = y * 9 + x; const b = a + 9; index.push(a, b, a + 1, b, b + 1, a + 1); }
    geo.setIndex(index); geo.setAttribute("position", new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
    return geo;
  }, [positions]);
  const lip = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }, rawDelta) => {
    if (!glass.current || !liquid.current || !head.current || !stream.current || !canRef.current) return;
    const delta = Math.min(rawDelta, .05); const p = rig.current.progress;
    const on = rig.current.stage === "pour";
    const fill = on ? smooth(p, .18, .85) : 0;
    const phone = size.width < 768;
    glass.current.visible = on;
    stream.current.visible = on && p > .12 && p < .93;
    glass.current.position.set(phone ? .76 : -.2, phone ? -.75 : -1.25, 0);
    glass.current.scale.setScalar(phone ? .32 : .86);
    liquid.current.scale.y = Math.max(.01, fill);
    liquid.current.position.y = -1.06 + fill * .88;
    const headProgress = clamp((p - .45) / .55, 0, 1);
    head.current.scale.y = Math.max(.001, headProgress);
    head.current.position.y = -1.06 + fill * 1.76 + headProgress * .07;
    head.current.visible = fill > .025 && headProgress > .005;
    if (stream.current.visible) {
      canRef.current.updateWorldMatrix(true, false);
      lip.set(0, 1.8, 0).applyMatrix4(canRef.current.matrixWorld);
      const endX = glass.current.position.x; const endY = glass.current.position.y + (-1.06 + fill * 1.76) * glass.current.scale.y;
      for (let row = 0; row <= 32; row++) {
        const u = row / 32; const x = THREE.MathUtils.lerp(lip.x, endX, u) + Math.sin(Math.PI * u) * -.12;
        const y = THREE.MathUtils.lerp(lip.y, endY, u) - Math.sin(Math.PI * u) * .18;
        const radius = .035 + .008 * Math.sin(u * 20 - clock.elapsedTime * 9);
        for (let col = 0; col <= 8; col++) { const a = col / 8 * Math.PI * 2; const idx = (row * 9 + col) * 3; positions[idx] = x + Math.cos(a) * radius; positions[idx + 1] = y; positions[idx + 2] = Math.sin(a) * radius + .12; }
      }
      geometry.attributes.position.needsUpdate = true; geometry.computeVertexNormals();
    }
  });
  return <>
    <group ref={glass} visible={false}>
      <mesh><cylinderGeometry args={[.82, .66, 2.25, 48, 1, true]} /><meshPhysicalMaterial color="#e7f5ff" transparent opacity={.24} metalness={.1} roughness={.06} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, -1.13, 0]}><cylinderGeometry args={[.66, .66, .06, 48]} /><meshPhysicalMaterial color="#d9edfa" transparent opacity={.5} metalness={.1} roughness={.15} /></mesh>
      <mesh ref={liquid}><cylinderGeometry args={[.76, .61, 1.76, 48]} /><meshPhysicalMaterial color={color} transparent opacity={.87} roughness={.18} metalness={.08} /></mesh>
      <mesh ref={head}><cylinderGeometry args={[.77, .76, .14, 48]} /><meshStandardMaterial color="#fff2ce" roughness={.7} /></mesh>
      <mesh position={[0, 1.125, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[.82, .018, 8, 48]} /><meshBasicMaterial color="#e5f6ff" transparent opacity={.8} /></mesh>
    </group>
    <mesh ref={stream} geometry={geometry} frustumCulled={false} visible={false}><meshPhysicalMaterial color={color} roughness={.16} metalness={.1} transparent opacity={.9} side={THREE.DoubleSide} /></mesh>
  </>;
}

function Scene({ beer, rig }: { beer: Beer; rig: RefObject<StoryRig> }) {
  const canRef = useRef<THREE.Group>(null);
  return <>
    <ambientLight intensity={.8} />
    <directionalLight position={[4, 6, 6]} intensity={2.4} color="#fff4dd" />
    <directionalLight position={[-5, 1, 4]} intensity={1.1} color="#e6f1ff" />
    <pointLight position={[4, 0, -2]} intensity={16} color={beer.accent} distance={10} />
    <Environment resolution={128}><Lightformer form="rect" position={[0, 5, 4]} scale={[8, 5, 1]} intensity={3} /><Lightformer form="rect" position={[-5, 0, 3]} scale={[1.5, 8, 1]} intensity={2} /><Lightformer form="rect" position={[5, 1, 3]} scale={[2, 8, 1]} intensity={3} /></Environment>
    <Can beer={beer} rig={rig} canRef={canRef} />
    <Pour rig={rig} color={beer.liquid} canRef={canRef} />
  </>;
}

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { /* DOM story remains usable when WebGL is unavailable. */ }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function StaticCan({ beer, hidden }: { beer: Beer; hidden: boolean }) {
  return <div style={{ position: "absolute", top: "25%", left: "50%", width: "min(24vw, 220px)", minWidth: 130, aspectRatio: ".43", transform: "translateX(-50%) rotate(-8deg)", border: "5px solid #d4d0c7", borderRadius: "12% 12% 8% 8%", background: `linear-gradient(110deg,rgba(255,255,255,.4),transparent 25%,${beer.label} 30%,${beer.deep})`, boxShadow: "0 25px 35px #24120e35", color: "#fff4df", display: hidden ? "none" : "grid", placeContent: "center", textAlign: "center", fontFamily: "Arial, sans-serif", fontWeight: 900 }}><span style={{ fontSize: 12, letterSpacing: 3 }}>KILNHOUSE</span><strong style={{ fontSize: "clamp(20px, 4vw, 42px)" }}>{beer.short}</strong><span style={{ fontSize: 11 }}>{beer.style.toUpperCase()}</span></div>;
}

export function SceneCanvas({ beer, rig }: { beer: Beer; rig: RefObject<StoryRig> }) {
  const [lost, setLost] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [pastStory, setPastStory] = useState(false);
  useEffect(() => {
    let sleepTimer = 0;
    let previouslyPast = false;
    const update = () => {
      const range = document.getElementById("range");
      const past = !!range && window.scrollY >= range.offsetTop - window.innerHeight * .05;
      if (past !== previouslyPast) {
        previouslyPast = past;
        setPastStory(past);
        window.clearTimeout(sleepTimer);
        if (past) sleepTimer = window.setTimeout(() => setAsleep(true), 1300);
        else setAsleep(false);
      }
      if (document.hidden) setAsleep(true);
      else if (!past) setAsleep(false);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => { window.clearTimeout(sleepTimer); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); document.removeEventListener("visibilitychange", update); };
  }, []);
  const fallback = <StaticCan beer={beer} hidden={pastStory} />;
  return <div className="scene-canvas" aria-hidden="true"><SceneErrorBoundary fallback={fallback}>{lost ? fallback : <Canvas frameloop={asleep ? "never" : "always"} dpr={[1, 1.5]} camera={{ position: [0, .15, 10], fov: 31 }} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }} fallback={fallback} onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); setLost(true); }, { once: true }); }}>
    <Scene beer={beer} rig={rig} />
  </Canvas>}</SceneErrorBoundary></div>;
}
