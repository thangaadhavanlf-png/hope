import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';
import { themeState, PALETTES } from '../lib/themeStore';

extend({ UnrealBloomPass });

declare module '@react-three/fiber' {
  interface ThreeElements {
    unrealBloomPass: object;
  }
}

/**
 * Multi-simulator particle background — one instanced mesh, three fields:
 *  0 Singularity     — relativistic accretion disk (black hole)
 *  1 Chronos Ribbon  — hyper-dimensional harmonic attractor ("Woppy")
 *  2 Matrix Rain     — cascading code columns with hot heads & fading tails
 * All colour-graded by the active palette; drag to spin; scroll orbits.
 */
const COUNT = 14000;

type DragState = {
  active: boolean;
  lastX: number;
  lastY: number;
  velX: number;
  velY: number;
  offX: number;
  offY: number;
  influence: number;
};

/* Matrix rain layout constants */
const COLS = 60;
const PER_COL = Math.floor(COUNT / COLS);
const RAIN_H = 160;
const RAIN_W = 190;

function ParticleField({
  scrollRef,
  monoRef,
  drag,
}: {
  scrollRef: React.MutableRefObject<number>;
  monoRef: React.MutableRefObject<number>;
  drag: React.MutableRefObject<DragState>;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const monoNow = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const pColor = useMemo(() => new THREE.Color(), []);
  const fogColor = useMemo(() => new THREE.Color('#000000'), []);

  const positions = useMemo(() => {
    const pos: THREE.Vector3[] = [];
    for (let i = 0; i < COUNT; i++)
      pos.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 100,
          (Math.random() - 0.5) * 100,
          (Math.random() - 0.5) * 100
        )
      );
    return pos;
  }, []);

  // per-column speeds / phases for matrix rain
  const colMeta = useMemo(
    () =>
      Array.from({ length: COLS }, () => ({
        speed: 14 + Math.random() * 30,
        phase: Math.random() * RAIN_H,
        z: (Math.random() - 0.5) * 90,
        jitter: Math.random() * 10,
      })),
    []
  );

  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: 0xffffff }), []);
  const geometry = useMemo(() => new THREE.TetrahedronGeometry(0.25), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = state.clock.getElapsedTime();

    // fog follows the backdrop tint
    fogColor.set(themeState.inkColor);
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) fog.color.copy(fogColor);

    monoNow.current += (monoRef.current - monoNow.current) * 0.06;
    const mono = monoNow.current;

    const pal = PALETTES[themeState.palette];
    const sim = themeState.sim;
    const prm = themeState.params;
    const simTime = time * prm.speed;

    for (let i = 0; i < COUNT; i++) {
      let heat = 0;

      if (sim === 1) {
        /* ---- CHRONOS RIBBON (hyper-dimensional attractor) ---- */
        const speed = prm.temporalFlow, dimension = prm.hyperDimension, radius = prm.coreRadius, turbulence = prm.quantumTurbulence;
        const t = simTime * speed;
        const pct = i / COUNT;
        const theta = pct * Math.PI * 2 * 180.0;
        const phi = pct * Math.PI;
        const ringHarmonic = Math.sin(theta * 0.02 + t) * Math.cos(theta * 0.05 - t * 0.5);
        const crossHarmonic = Math.sin(phi * dimension + t * 1.2);
        const r = radius * (0.6 + 0.4 * Math.sin(theta * 0.01 + t)) + ringHarmonic * turbulence;
        const x = Math.cos(theta) * r + Math.sin(phi * dimension) * turbulence * 2.0;
        const y = Math.sin(theta) * r + Math.cos(phi * dimension) * turbulence * 2.0;
        const z = Math.sin(theta * 0.05 + t) * (r * 0.5) + crossHarmonic * turbulence * 3.0;
        target.set(x, y, z);
        heat = (pct * 0.4 + t * 0.03 + Math.abs(crossHarmonic) * 0.1) % 1.0;
      } else if (sim === 2) {
        /* ---- MATRIX RAIN (code cascade) ---- */
        const col = i % COLS;
        const row = Math.floor(i / COLS) % PER_COL;
        const m = colMeta[col];
        const gap = RAIN_H / PER_COL;
        // column falls; head is row 0
        let y = ((m.phase + simTime * m.speed + row * gap) % RAIN_H) - RAIN_H / 2;
        y = -y; // fall downward
        const x = (col / COLS - 0.5) * RAIN_W + Math.sin(row * 3.7) * 0.6;
        const z = m.z + Math.sin(simTime * 0.4 + col) * m.jitter;
        target.set(x, y, z);
        // heat = proximity to the head of the stream (brightest at head)
        const streamPos = ((m.phase + simTime * m.speed + row * gap) % RAIN_H) / RAIN_H;
        heat = Math.pow(1 - streamPos, 2.2);
      } else if (sim === 3) {
        /* ---- DODECAHEDRON (golden ratio solid) ---- */
        const size = prm.coreRadius + 5, rotSpeed = prm.rotation;
        const phi = (1 + Math.sqrt(5)) * 0.5;
        const tt = i / COUNT;
        const face = Math.floor(tt * 12);
        const u = (tt * 1000) % 1;
        const v = (tt * 1618) % 1;
        const angle = face * ((Math.PI * 2) / 12) + simTime * 1.4 * rotSpeed;
        const r = size * (0.8 + 0.2 * Math.sin(v * Math.PI));
        const x = r * Math.cos(angle) + (u - 0.5) * size * 0.6;
        const y = r * Math.sin(angle) + (v - 0.5) * size * 0.6;
        const z = size * Math.sin(face * phi) + (u - 0.5) * size * 0.4;
        target.set(x, y, z);
        heat = (face / 12 + simTime * 0.07) % 1.0;
      } else {
        /* ---- SINGULARITY (accretion disk) ---- */
        const scale = prm.coreRadius + 15, spin = 3 * prm.rotation, accretion = 1, warp = 1.2;
        const u = (i + 0.5) / COUNT;
        const ga = 2.399963229728653;
        const a = i * ga;
        const t = simTime * 0.35;
        const band = u * 24.0 - 12.0;
        const disk = 1.0 - Math.abs(Math.sin(band * 0.5));
        const radius = scale * (0.08 + 1.9 * u * u);
        const swirl = a + spin * Math.log(radius + 1.0) - t * (2.0 + 3.0 * (1.0 - u));
        const grav = 1.0 / (1.0 + radius * 0.015);
        const bend = warp * grav * grav;
        const x0 = radius * Math.cos(swirl);
        const z0 = radius * Math.sin(swirl);
        const x = x0 + bend * z0;
        const z = z0 - bend * x0;
        const y = scale * 0.22 * disk * Math.sin(a * 0.17 + t * 4.0) * accretion;
        target.set(x, y, z);
        heat = 1.0 - Math.min(1.0, radius / (scale * 2.0));
      }

      /* ---- palette grade (shared across sims) ---- */
      const hue = pal.hueA + (pal.hueB - pal.hueA) * (1.0 - heat);
      const sat = (0.8 + 0.2 * heat) * pal.sat * (1 - mono);
      const colorLight = 0.15 + 0.55 * Math.pow(heat, 1.5);
      const monoLight = 0.06 + 0.94 * Math.pow(heat, 1.6);
      const monoMix = Math.max(mono, 1 - pal.sat);
      const light = colorLight + (monoLight - colorLight) * monoMix;
      pColor.setHSL(((hue % 1) + 1) % 1, sat, light);

      positions[i].lerp(target, 0.1);
      dummy.position.copy(positions[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, pColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    /* ---- orientation: scroll orbit + free drag ---- */
    const d = drag.current;
    if (!d.active) {
      d.offY += d.velX;
      d.offX += d.velY;
      d.velX *= 0.95;
      d.velY *= 0.95;
      d.influence *= 0.99;
    }
    const s = scrollRef.current;
    // matrix rain stays mostly upright; others orbit fully
    const orbitAmt = sim === 2 ? 0.15 : 1;
    const baseY = (time * 0.05 * prm.rotation + s * Math.PI * 1.4) * orbitAmt;
    const baseX = (0.5 + Math.sin(s * Math.PI) * 0.45) * orbitAmt;
    const g = mesh.parent!;
    g.rotation.y = baseY + d.offY;
    g.rotation.x = baseX * (1 - d.influence * 0.4) + d.offX;
  });

  return (
    <group>
      <instancedMesh ref={meshRef} args={[geometry, material, COUNT]} />
    </group>
  );
}

export default function Swarm({
  scrollRef,
  monoRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  monoRef: React.MutableRefObject<number>;
}) {
  const drag = useRef<DragState>({
    active: false,
    lastX: 0,
    lastY: 0,
    velX: 0,
    velY: 0,
    offX: 0,
    offY: 0,
    influence: 0,
  });

  useEffect(() => {
    const isInteractive = (el: EventTarget | null) =>
      el instanceof Element && !!el.closest('a, button, input, textarea, [data-no-drag]');

    const down = (e: PointerEvent) => {
      if (e.button !== 0 || isInteractive(e.target)) return;
      const d = drag.current;
      d.active = true;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.velX = 0;
      d.velY = 0;
      d.influence = 1;
      document.body.style.userSelect = 'none';
      document.documentElement.style.cursor = 'grabbing';
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      const dx = (e.clientX - d.lastX) * 0.005;
      const dy = (e.clientY - d.lastY) * 0.004;
      d.offY += dx;
      d.offX += dy;
      d.velX = dx;
      d.velY = dy;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
    };
    const up = () => {
      drag.current.active = false;
      document.body.style.userSelect = '';
      document.documentElement.style.cursor = '';
    };

    window.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <Canvas camera={{ position: [0, 0, 100], fov: 60 }} gl={{ antialias: false }} dpr={[1, 1.6]}>
      <fog attach="fog" args={['#000000', 0.01]} />
      <ParticleField scrollRef={scrollRef} monoRef={monoRef} drag={drag} />
      <Effects disableGamma>
        <unrealBloomPass threshold={0} strength={1.8} radius={0.4} />
      </Effects>
    </Canvas>
  );
}
