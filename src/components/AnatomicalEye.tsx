import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

// ============================================================================
// Anatomical structure registry — names, colors, functions, clinical notes
// ============================================================================

type StructureId =
  | 'cornea' | 'sclera' | 'iris' | 'pupil' | 'anterior' | 'posterior'
  | 'lens' | 'ciliary' | 'zonules' | 'trabecular' | 'schlemm'
  | 'vitreous' | 'retina' | 'choroid' | 'optic';

interface StructureInfo {
  id: StructureId;
  name: string;
  color: string;
  emissive?: string;
  opacity: number;
  transmission?: number;
  roughness: number;
  metalness?: number;
  side?: THREE.Side;
  function: string;
  clinical: string;
}

const STRUCTURES: Record<StructureId, StructureInfo> = {
  cornea: {
    id: 'cornea', name: 'Cornea', color: '#dbeafe', emissive: '#93c5fd', opacity: 0.42,
    transmission: 0.92, roughness: 0.05, side: THREE.DoubleSide,
    function: 'Transparent anterior surface that refracts light onto the lens; the eye\'s primary focusing element (~40% of total power).',
    clinical: 'Corneal abrasions, keratitis, keratoconus, and corneal ulcers. Corneal transplant (DMEK/DSEK) replaces diseased tissue.',
  },
  sclera: {
    id: 'sclera', name: 'Sclera', color: '#f1f5f9', opacity: 0.5, roughness: 0.4, side: THREE.DoubleSide,
    function: 'Tough, white outer fibrous coat that maintains the eyeball\'s shape and protects intraocular structures.',
    clinical: 'Scleritis and episcleritis present with pain/redness; scleral thinning in rheumatoid disease. Blue sclera in osteogenesis imperfecta.',
  },
  iris: {
    id: 'iris', name: 'Iris', color: '#1e40af', emissive: '#3b82f6', opacity: 0.95, roughness: 0.2,
    function: 'Pigmented muscular diaphragm that controls pupil size and thus the amount of light entering the eye.',
    clinical: 'Iritis/uveitis causes photophobia and ciliary flush. Iris neovascularization (rubeosis) in proliferative diabetic retinopathy.',
  },
  pupil: {
    id: 'pupil', name: 'Pupil', color: '#000000', opacity: 1, roughness: 0.9,
    function: 'Central opening of the iris; the aperture through which aqueous humor flows from the posterior to the anterior chamber.',
    clinical: 'Pupillary light reflex tests afferent/efferent pathways. Relative afferent pupillary defect (Marcus Gunn) in optic neuropathy.',
  },
  anterior: {
    id: 'anterior', name: 'Anterior Chamber', color: '#38bdf8', emissive: '#0ea5e9', opacity: 0.22,
    transmission: 0.95, roughness: 0.05, side: THREE.DoubleSide,
    function: 'Fluid-filled space between the cornea and iris containing aqueous humor; depth ~3.0mm. Provides nutrients to avascular cornea & lens.',
    clinical: 'Shallow AC = angle-closure glaucoma risk. Hyphema (blood) or hypopyon (pus) in trauma/infection. Depth assessed by van Herick or gonioscopy.',
  },
  posterior: {
    id: 'posterior', name: 'Posterior Chamber', color: '#0ea5e9', emissive: '#0284c7', opacity: 0.2,
    transmission: 0.95, roughness: 0.05, side: THREE.DoubleSide,
    function: 'Narrow space between the iris and the anterior lens surface; aqueous humor collects here before flowing through the pupil.',
    clinical: 'Site of aqueous production via ciliary processes. Blocked flow (pupillary block) raises pressure — an emergency in acute angle closure.',
  },
  lens: {
    id: 'lens', name: 'Crystalline Lens', color: '#fef9c3', emissive: '#fde047', opacity: 0.55,
    transmission: 0.9, roughness: 0.03, side: THREE.DoubleSide,
    function: 'Transparent biconvex lens that fine-focuses light onto the retina; changes shape (accommodation) to adjust near/far focus.',
    clinical: 'Cataract = opacification (age-related, congenital, traumatic). Presbyopia = loss of accommodation with age. Lens exchange in refractive surgery.',
  },
  ciliary: {
    id: 'ciliary', name: 'Ciliary Body', color: '#a16207', emissive: '#ca8a04', opacity: 0.9, roughness: 0.4,
    function: 'Muscular ring that controls accommodation (ciliary muscle) and, via the ciliary processes, produces aqueous humor.',
    clinical: 'Ciliary body tumors (melanoma). Cyclodialysis. Inflammation (cyclitis) causes pain and reduced accommodation.',
  },
  zonules: {
    id: 'zonules', name: 'Zonular Fibers', color: '#facc15', opacity: 0.9, roughness: 0.5,
    function: 'Suspensory ligaments connecting the ciliary body to the lens equator; relaxation/contraction changes lens shape for accommodation.',
    clinical: 'Zonular weakness in Marfan syndrome and pseudoexfoliation causes lens subluxation/dislocation.',
  },
  trabecular: {
    id: 'trabecular', name: 'Trabecular Meshwork', color: '#f59e0b', emissive: '#d97706', opacity: 0.9, roughness: 0.5,
    function: 'Spongy drainage meshwork at the iridocorneal angle; the primary outflow pathway for aqueous humor (~90% of drainage).',
    clinical: 'Primary open-angle glaucoma = increased resistance here. This is the target of many glaucoma medications (prostaglandins, beta-blockers).',
  },
  schlemm: {
    id: 'schlemm', name: 'Canal of Schlemm', color: '#14b8a6', emissive: '#0d9488', opacity: 0.9, roughness: 0.4,
    function: 'Circular venous channel at the iridocorneal angle that receives aqueous from the trabecular meshwork and returns it to the venous system.',
    clinical: 'MIGS (minimally invasive glaucoma surgery) — stents/trabeculoplasty target this canal to enhance outflow.',
  },
  vitreous: {
    id: 'vitreous', name: 'Vitreous Chamber', color: '#a5f3fc', emissive: '#67e8f9', opacity: 0.12,
    transmission: 0.96, roughness: 0.05, side: THREE.DoubleSide,
    function: 'Large posterior cavity filled with clear vitreous gel; maintains intraocular volume and supports the retina.',
    clinical: 'Vitreous floaters and syneresis (aging). Posterior vitreous detachment can cause retinal tears — a vision-threatening emergency.',
  },
  retina: {
    id: 'retina', name: 'Retina', color: '#ef4444', emissive: '#b91c1c', opacity: 0.65, roughness: 0.5,
    function: 'Neurosensory layer that converts light into neural signals; contains rods (night vision) and cones (color vision).',
    clinical: 'Retinal detachment, diabetic retinopathy, macular degeneration. Retina is the most common site of visual pathology.',
  },
  choroid: {
    id: 'choroid', name: 'Choroid', color: '#7f1d1d', emissive: '#991b1b', opacity: 0.5, roughness: 0.6,
    function: 'Vascular layer between the retina and sclera that supplies oxygen/nutrients to the outer retina.',
    clinical: 'Choroidal neovascularization in wet AMD. Choroidal melanoma is the most common primary intraocular malignancy.',
  },
  optic: {
    id: 'optic', name: 'Optic Nerve', color: '#fde68a', emissive: '#f59e0b', opacity: 0.9, roughness: 0.4,
    function: 'Cranial nerve II — transmits visual signals from the retina to the brain; exits at the optic disc (blind spot).',
    clinical: 'Optic neuritis (MS), papilledema (raised ICP), glaucoma causes cupping of the disc. Optic nerve is irreplaceable.',
  },
};

// Aqueous humor circulation path (relative to eye center, z+ = anterior)
const FLOW_PATH: [number, number, number][] = [
  [0, 0.55, 0.45],   // ciliary process (production) - posterior chamber
  [0, 0.3, 0.75],    // posterior chamber
  [0, 0.05, 0.92],   // pupil
  [0, 0.0, 1.1],     // anterior chamber
  [0.0, 0.45, 1.28], // toward iridocorneal angle
  [0.0, 0.6, 1.22],  // trabecular meshwork
  [0.0, 0.7, 1.18],  // Schlemm's canal
];

// ============================================================================
// Textures (procedural, GPU-safe)
// ============================================================================

function useScleraTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 1024, 512);
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 34; i++) {
        ctx.beginPath();
        let x = Math.random() * 1024, y = Math.random() * 512;
        ctx.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += (Math.random() - 0.5) * 70;
          y += (Math.random() - 0.5) * 70;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);
}

function useIrisTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
      grad.addColorStop(0, '#172554');
      grad.addColorStop(0.4, '#1e40af');
      grad.addColorStop(0.7, '#3b82f6');
      grad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(191, 219, 254, 0.4)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 140; i++) {
        const a = (i / 140) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(256 + Math.cos(a) * 26, 256 + Math.sin(a) * 26);
        ctx.lineTo(256 + Math.cos(a) * 235, 256 + Math.sin(a) * 235);
        ctx.stroke();
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);
}

// ============================================================================
// Individual anatomical part — clickable, hover-highlight, info panel
// ============================================================================

interface PartProps {
  id: StructureId;
  selected: StructureId | null;
  hovered: StructureId | null;
  onSelect: (id: StructureId) => void;
  onHover: (id: StructureId | null) => void;
  transparent: boolean;
  visible: boolean;
  children?: React.ReactNode;
}

function Part({ id, selected, hovered, onSelect, onHover, transparent, visible, children }: PartProps) {
  const info = STRUCTURES[id];
  const isActive = selected === id || hovered === id;

  return (
    <group
      visible={visible}
      onPointerOver={(e) => { e.stopPropagation(); onHover(id); }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => { e.stopPropagation(); onSelect(id); }}
    >
      <group
        scale={isActive ? 1.03 : 1}
        renderOrder={transparent ? 10 : 0}
      >
        {children}
      </group>
      {isActive && (
        <mesh renderOrder={20}>
          <sphereGeometry args={[1.6, 24, 24]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.08} wireframe depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

// ============================================================================
// Aqueous humor circulation particles
// ============================================================================

function AqueousFlow({ playing, visible }: { playing: boolean; visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const count = 90;
  const offsets = useMemo(() => Array.from({ length: count }, (_, i) => ({
    phase: Math.random() * FLOW_PATH.length,
    speed: 0.5 + Math.random() * 0.5,
    size: 0.028 + Math.random() * 0.02,
    jitter: 0.05 + Math.random() * 0.06,
  })), []);

  useFrame((state, delta) => {
    if (!playing || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      const o = offsets[i];
      const pathLen = FLOW_PATH.length - 1;
      const pos = (t * o.speed + o.phase) % pathLen;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const a = FLOW_PATH[idx];
      const b = FLOW_PATH[Math.min(idx + 1, pathLen)];
      child.position.set(
        THREE.MathUtils.lerp(a[0], b[0], frac) + (Math.sin(t * 3 + i) * o.jitter),
        THREE.MathUtils.lerp(a[1], b[1], frac) + (Math.cos(t * 2.4 + i) * o.jitter),
        THREE.MathUtils.lerp(a[2], b[2], frac) + (Math.sin(t * 2 + i * 0.7) * o.jitter)
      );
    });
  });

  if (!visible) return null;
  return (
    <group ref={groupRef}>
      {offsets.map((o, i) => (
        <mesh key={i}>
          <sphereGeometry args={[o.size, 8, 8]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
}

// ============================================================================
// Main anatomical eye model
// ============================================================================

interface EyeModelProps {
  selected: StructureId | null;
  hovered: StructureId | null;
  onSelect: (id: StructureId) => void;
  onHover: (id: StructureId | null) => void;
  transparent: boolean;
  exploded: boolean;
  animateFlow: boolean;
  showFlow: boolean;
  section: boolean; // cross-sectional cutaway
  labels: boolean;
  showStructures: Record<StructureId, boolean>;
}

function EyeModel(props: EyeModelProps) {
  const scleraTex = useScleraTexture();
  const irisTex = useIrisTexture();
  const eyeRef = useRef<THREE.Group>(null);
  const flowRef = useRef<THREE.Group>(null);
  const flowVisible = props.showFlow && props.animateFlow;

  // Slow idle rotation + gentle float
  useFrame((state, delta) => {
    if (eyeRef.current) {
      eyeRef.current.rotation.y += delta * 0.12;
      eyeRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.06;
    }
  });

  const ex = props.exploded ? 1 : 0;
  const e = (n: number) => n * ex; // exploded offset helper

  const vis = props.showStructures;

  const baseOpacity = props.transparent ? 0.18 : 0.95;

  return (
    <group ref={eyeRef}>
      {/* ============ SCLERA (outer white coat) ============ */}
      <Part id="sclera" {...props} visible={vis.sclera}>
        <mesh>
          <sphereGeometry args={[1.5, 48, 48]} />
          <meshPhysicalMaterial
            map={scleraTex} roughness={0.4} metalness={0.02}
            transparent={props.transparent} opacity={props.transparent ? 0.12 : 0.95}
            side={THREE.FrontSide} depthWrite={!props.transparent}
          />
        </mesh>
      </Part>

      {/* ============ CORNEA (transparent dome) ============ */}
      <Part id="cornea" {...props} visible={vis.cornea}>
        <mesh position={[0, 0, 1.0 + e(0.6)]}>
          <sphereGeometry args={[0.86, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshPhysicalMaterial
            color="#e0f2fe" transparent opacity={0.35} roughness={0.04}
            transmission={0.92} ior={1.376} thickness={0.5}
            side={THREE.DoubleSide} depthWrite={false}
          />
        </mesh>
      </Part>

      {/* ============ ANTERIOR CHAMBER (aqueous fluid) ============ */}
      <Part id="anterior" {...props} visible={vis.anterior}>
        <mesh position={[0, 0, 0.55 + e(0.35)]}>
          <sphereGeometry args={[0.72, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          <meshPhysicalMaterial
            color="#38bdf8" transparent opacity={baseOpacity} roughness={0.05}
            transmission={props.transparent ? 0.9 : 0.4} side={THREE.DoubleSide}
            depthWrite={false} emissive="#0ea5e9" emissiveIntensity={0.15}
          />
        </mesh>
      </Part>

      {/* ============ IRIS ============ */}
      <Part id="iris" {...props} visible={vis.iris}>
        <group position={[0, 0, 0.72 + e(0.25)]}>
          <mesh>
            <ringGeometry args={[0.2, 0.66, 64]} />
            <meshStandardMaterial map={irisTex} roughness={0.2} side={THREE.DoubleSide} transparent={props.transparent} opacity={baseOpacity} />
          </mesh>
          {/* Pupil */}
          <mesh position={[0, 0, 0.005]}>
            <circleGeometry args={[0.2, 32]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
        </group>
      </Part>

      {/* ============ PUPIL (as separate clickable) ============ */}
      <Part id="pupil" {...props} visible={vis.pupil}>
        <mesh position={[0, 0, 0.725 + e(0.25)]}>
          <circleGeometry args={[0.2, 32]} />
          <meshBasicMaterial color="#000000" transparent={props.transparent} opacity={props.transparent ? 0.4 : 1} />
        </mesh>
      </Part>

      {/* ============ POSTERIOR CHAMBER ============ */}
      <Part id="posterior" {...props} visible={vis.posterior}>
        <mesh position={[0, 0, 0.45 + e(0.1)]}>
          <sphereGeometry args={[0.5, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
          <meshPhysicalMaterial
            color="#0ea5e9" transparent opacity={baseOpacity} roughness={0.05}
            transmission={props.transparent ? 0.9 : 0.4} side={THREE.DoubleSide}
            depthWrite={false} emissive="#0284c7" emissiveIntensity={0.15}
          />
        </mesh>
      </Part>

      {/* ============ CRYSTALLINE LENS ============ */}
      <Part id="lens" {...props} visible={vis.lens}>
        <mesh position={[0, 0, 0.35 + e(0.05)]} scale={[1, 1, 0.7]}>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshPhysicalMaterial
            color="#fef9c3" transparent opacity={0.6} roughness={0.03}
            transmission={0.88} ior={1.42} side={THREE.DoubleSide} depthWrite={false}
            emissive="#fde047" emissiveIntensity={0.1}
          />
        </mesh>
      </Part>

      {/* ============ CILIARY BODY ============ */}
      <Part id="ciliary" {...props} visible={vis.ciliary}>
        <mesh position={[0, 0, 0.4 + e(0.05)]}>
          <torusGeometry args={[0.52, 0.09, 12, 48]} />
          <meshStandardMaterial color="#a16207" roughness={0.5} transparent={props.transparent} opacity={baseOpacity} />
        </mesh>
      </Part>

      {/* ============ ZONULAR FIBERS ============ */}
      <Part id="zonules" {...props} visible={vis.zonules}>
        <group position={[0, 0, 0.38 + e(0.05)]}>
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r1 = 0.42, r2 = 0.52;
            const x1 = Math.cos(a) * r1, y1 = Math.sin(a) * r1;
            const x2 = Math.cos(a) * r2, y2 = Math.sin(a) * r2;
            return (
              <mesh key={i}>
                <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
                <meshStandardMaterial color="#facc15" roughness={0.5} />
                <group position={[(x1 + x2) / 2, (y1 + y2) / 2, 0]} rotation={[0, 0, -Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2]} />
              </mesh>
            );
          })}
        </group>
      </Part>

      {/* ============ TRABECULAR MESHWORK ============ */}
      <Part id="trabecular" {...props} visible={vis.trabecular}>
        <mesh position={[0, 0, 0.82 + e(0.3)]}>
          <torusGeometry args={[0.62, 0.05, 8, 48]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.6} transparent={props.transparent} opacity={baseOpacity} />
        </mesh>
      </Part>

      {/* ============ CANAL OF SCHLEMM ============ */}
      <Part id="schlemm" {...props} visible={vis.schlemm}>
        <mesh position={[0, 0, 0.84 + e(0.3)]}>
          <torusGeometry args={[0.7, 0.035, 8, 48]} />
          <meshStandardMaterial color="#14b8a6" roughness={0.4} transparent={props.transparent} opacity={baseOpacity} emissive="#0d9488" emissiveIntensity={0.2} />
        </mesh>
      </Part>

      {/* ============ VITREOUS CHAMBER ============ */}
      <Part id="vitreous" {...props} visible={vis.vitreous}>
        <mesh position={[0, 0, -0.2 + e(-0.1)]} scale={[1, 1, 1.15]}>
          <sphereGeometry args={[1.3, 32, 32]} />
          <meshPhysicalMaterial
            color="#a5f3fc" transparent opacity={props.transparent ? 0.08 : 0.35}
            roughness={0.05} transmission={0.95} side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </Part>

      {/* ============ RETINA ============ */}
      <Part id="retina" {...props} visible={vis.retina}>
        <mesh position={[0, 0, -0.1 + e(-0.15)]} scale={[1, 1, 1.02]}>
          <sphereGeometry args={[1.42, 40, 40]} />
          <meshStandardMaterial color="#ef4444" roughness={0.5} transparent={props.transparent} opacity={baseOpacity} emissive="#b91c1c" emissiveIntensity={0.2} side={THREE.BackSide} />
        </mesh>
      </Part>

      {/* ============ CHOROID ============ */}
      <Part id="choroid" {...props} visible={vis.choroid}>
        <mesh position={[0, 0, -0.05 + e(-0.1)]} scale={[1, 1, 1.0]}>
          <sphereGeometry args={[1.46, 40, 40]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.6} transparent={props.transparent} opacity={baseOpacity} side={THREE.BackSide} />
        </mesh>
      </Part>

      {/* ============ OPTIC NERVE ============ */}
      <Part id="optic" {...props} visible={vis.optic}>
        <mesh position={[0, 0, -1.35 + e(-0.4)]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.7, 24]} />
          <meshStandardMaterial color="#fde68a" roughness={0.4} transparent={props.transparent} opacity={baseOpacity} emissive="#f59e0b" emissiveIntensity={0.1} />
        </mesh>
      </Part>

      {/* ============ AQUEOUS HUMOR FLOW ============ */}
      <group ref={flowRef}>
        <AqueousFlow playing={props.animateFlow} visible={flowVisible} />
      </group>

      {/* ============ CROSS-SECTION CUTAWAY PLANE ============ */}
      {props.section && (
        <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
          <planeGeometry args={[3.2, 3.2]} />
          <meshBasicMaterial color="#030712" transparent opacity={0.92} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

// ============================================================================
// Label component (Html overlay with connector line)
// ============================================================================

function StructureLabel({ id, position, active }: { id: StructureId; position: [number, number, number]; active: boolean }) {
  const info = STRUCTURES[id];
  return (
    <Html position={position} center distanceFactor={6} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
      <div className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap border shadow-lg transition-all ${
        active
          ? 'bg-brand-blue text-white border-brand-cyan'
          : 'bg-slate-900/80 text-slate-200 border-slate-600/50'
      }`}>
        {info.name}
      </div>
    </Html>
  );
}

// ============================================================================
// Camera presets
// ============================================================================

type CameraPreset = 'anterior' | 'lateral' | 'superior' | 'inferior' | 'ac' | 'pc' | 'sagittal' | 'angle';

const CAMERA_PRESETS: { id: CameraPreset; name: string; position: [number, number, number]; target?: [number, number, number]; fov?: number }[] = [
  { id: 'anterior', name: 'Anterior', position: [0, 0, 4.4], target: [0, 0, 0] },
  { id: 'lateral', name: 'Lateral', position: [4.4, 0, 0], target: [0, 0, 0] },
  { id: 'superior', name: 'Superior', position: [0, 4.4, 0.1], target: [0, 0, 0] },
  { id: 'inferior', name: 'Inferior', position: [0, -4.4, 0.1], target: [0, 0, 0] },
  { id: 'ac', name: 'Anterior Ch.', position: [0, 0.5, 2.2], target: [0, 0.2, 0.7], fov: 50 },
  { id: 'pc', name: 'Posterior Ch.', position: [0, 0.5, 2.0], target: [0, 0.2, 0.45], fov: 50 },
  { id: 'sagittal', name: 'Sagittal', position: [3.4, 0, 1.2], target: [0, 0, 0.2] },
  { id: 'angle', name: 'Irido-Corneal', position: [1.4, 0.9, 1.6], target: [0, 0.4, 0.8], fov: 55 },
];

// ============================================================================
// Main exported component
// ============================================================================

export function AnatomicalEye() {
  const [selected, setSelected] = useState<StructureId | null>(null);
  const [hovered, setHovered] = useState<StructureId | null>(null);
  const [transparent, setTransparent] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [animateFlow, setAnimateFlow] = useState(true);
  const [showFlow, setShowFlow] = useState(true);
  const [section, setSection] = useState(true);
  const [labels, setLabels] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('anterior');
  const [showStructures, setShowStructures] = useState<Record<StructureId, boolean>>(() => {
    const all = {} as Record<StructureId, boolean>;
    (Object.keys(STRUCTURES) as StructureId[]).forEach((k) => { all[k] = true; });
    return all;
  });

  const controlsRef = useRef<any>(null);

  const applyPreset = useCallback((preset: CameraPreset) => {
    const p = CAMERA_PRESETS.find((c) => c.id === preset)!;
    setCameraPreset(preset);
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...p.position);
      controlsRef.current.target.set(...(p.target ?? [0, 0, 0]));
      controlsRef.current.update();
    }
  }, []);

  const resetCamera = useCallback(() => {
    setCameraPreset('anterior');
    applyPreset('anterior');
  }, [applyPreset]);

  const toggleStructure = (id: StructureId) => {
    setShowStructures((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allOn = useMemo(() => (Object.keys(STRUCTURES) as StructureId[]).every((k) => showStructures[k]), [showStructures]);

  const info = selected ? STRUCTURES[selected] : null;

  return (
    <div className="relative w-full h-[640px] flex flex-col bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
      {/* ===== Header bar ===== */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 py-2.5 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/60">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse"></span>
          Interactive Ophthalmic Anatomy — Anterior & Posterior Chambers
        </div>
        <button onClick={resetCamera} className="text-[11px] px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors">
          Reset Camera
        </button>
      </div>

      {/* ===== Canvas ===== */}
      <div className="flex-1 relative">
        <Canvas
          camera={{ position: [0, 0, 4.4], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ powerPreference: 'low-power', antialias: true }}
          onPointerMissed={() => setSelected(null)}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[4, 6, 5]} intensity={2.0} />
          <pointLight position={[-4, -2, 3]} intensity={1.2} color="#698BE0" />
          <pointLight position={[3, -3, -2]} intensity={0.6} color="#38bdf8" />

          <EyeModel
            selected={selected}
            hovered={hovered}
            onSelect={setSelected}
            onHover={setHovered}
            transparent={transparent}
            exploded={exploded}
            animateFlow={animateFlow}
            showFlow={showFlow}
            section={section}
            labels={labels}
            showStructures={showStructures}
          />

          {/* Labels rendered as Html overlays */}
          {labels && (
            <group>
              <StructureLabel id="cornea" position={[0, 0.4, 1.6]} active={selected === 'cornea' || hovered === 'cornea'} />
              <StructureLabel id="iris" position={[0.4, 0.7, 1.0]} active={selected === 'iris' || hovered === 'iris'} />
              <StructureLabel id="lens" position={[-0.4, -0.5, 0.9]} active={selected === 'lens' || hovered === 'lens'} />
              <StructureLabel id="anterior" position={[0.5, -0.6, 1.4]} active={selected === 'anterior' || hovered === 'anterior'} />
              <StructureLabel id="ciliary" position={[0.8, 0.1, 0.5]} active={selected === 'ciliary' || hovered === 'ciliary'} />
              <StructureLabel id="vitreous" position={[-0.8, 0.3, -0.6]} active={selected === 'vitreous' || hovered === 'vitreous'} />
              <StructureLabel id="retina" position={[0.7, -0.4, -0.9]} active={selected === 'retina' || hovered === 'retina'} />
              <StructureLabel id="optic" position={[0, -0.7, -1.6]} active={selected === 'optic' || hovered === 'optic'} />
            </group>
          )}

          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            minDistance={1.8}
            maxDistance={7}
            minPolarAngle={0.1}
            maxPolarAngle={Math.PI - 0.1}
            rotateSpeed={0.6}
            zoomSpeed={0.8}
          />
        </Canvas>

        {/* ===== Camera presets bar ===== */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-wrap gap-1.5 justify-center px-3">
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.id)}
              className={`text-[10px] px-2.5 py-1 rounded-full border transition-colors ${
                cameraPreset === p.id
                  ? 'bg-brand-blue text-white border-brand-cyan'
                  : 'bg-slate-900/70 text-slate-300 border-slate-700/60 hover:bg-slate-800'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* ===== Bottom control panel ===== */}
      <div className="absolute bottom-0 inset-x-0 z-30 bg-slate-900/85 backdrop-blur-md border-t border-slate-800/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {/* Info panel */}
          <div className="flex-1 min-w-[220px]">
            {info ? (
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: info.color }}></span>
                  <span className="text-sm font-semibold text-white">{info.name}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{info.function}</p>
                <p className="text-[10px] text-brand-cyan mt-0.5 leading-snug">Clinical: {info.clinical}</p>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Click any anatomical structure to view its function & clinical significance.</p>
            )}
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-3">
            <Toggle label="Transparent" active={transparent} onClick={() => setTransparent((v) => !v)} />
            <Toggle label="Exploded" active={exploded} onClick={() => setExploded((v) => !v)} />
            <Toggle label="Section" active={section} onClick={() => setSection((v) => !v)} />
            <Toggle label="Labels" active={labels} onClick={() => setLabels((v) => !v)} />
            <Toggle label="Aqueous Flow" active={showFlow} onClick={() => setShowFlow((v) => !v)} />
            {showFlow && (
              <button
                onClick={() => setAnimateFlow((v) => !v)}
                className="text-[11px] px-2.5 py-1 rounded-md bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/40 hover:bg-brand-cyan/25 transition-colors"
              >
                {animateFlow ? 'Pause' : 'Play'}
              </button>
            )}
          </div>
        </div>

        {/* Layer visibility */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            onClick={() => {
              const all = {} as Record<StructureId, boolean>;
              (Object.keys(STRUCTURES) as StructureId[]).forEach((k) => { all[k] = !allOn; });
              setShowStructures(all);
            }}
            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            {allOn ? 'Hide All' : 'Show All'}
          </button>
          {(Object.keys(STRUCTURES) as StructureId[]).map((id) => (
            <button
              key={id}
              onClick={() => toggleStructure(id)}
              className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                showStructures[id]
                  ? 'bg-slate-800 text-slate-200 border-slate-600'
                  : 'bg-transparent text-slate-500 border-slate-800 line-through'
              }`}
            >
              {STRUCTURES[id].name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Small toggle button
// ============================================================================

function Toggle({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
        active
          ? 'bg-brand-blue/15 text-brand-cyan border-brand-cyan/40'
          : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-brand-cyan' : 'bg-slate-600'}`}></span>
      {label}
    </button>
  );
}
