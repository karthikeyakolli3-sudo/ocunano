import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Cheap materials only (no transmission) — safe for integrated GPUs,
// and one small canvas per card.
function paletteFor(name: string): { liquid: string; cap: string; label: string } {
  const n = name.toLowerCase();
  if (n.includes('night') || n.includes('sleep')) return { liquid: '#4c1d95', cap: '#1e1b4b', label: '#8b5cf6' };
  if (n.includes('digital') || n.includes('blue')) return { liquid: '#1d4ed8', cap: '#172554', label: '#60a5fa' };
  if (n.includes('advanced') || n.includes('therapy')) return { liquid: '#0e7490', cap: '#083344', label: '#22d3ee' };
  return { liquid: '#0284c7', cap: '#0c4a6e', label: '#698BE0' };
}

function Bottle({ accent }: { accent: { liquid: string; cap: string; label: string } }) {
  const group = useRef<THREE.Group>(null);
  const float = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y += delta * 0.5;
      group.current.rotation.z = Math.sin(t * 0.8) * 0.06;
    }
    if (float.current) {
      float.current.position.y = Math.sin(t * 1.2) * 0.06;
    }
  });

  return (
    <group ref={float}>
      <group ref={group}>
        {/* Bottle body */}
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.42, 0.5, 1.5, 32]} />
          <meshPhysicalMaterial color={accent.liquid} roughness={0.15} metalness={0.1} clearcoat={0.6} clearcoatRoughness={0.2} />
        </mesh>
        {/* Shoulder */}
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.22, 0.42, 0.35, 32]} />
          <meshPhysicalMaterial color={accent.liquid} roughness={0.15} metalness={0.1} clearcoat={0.6} />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.25, 24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>
        {/* Cap (ribbed) */}
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.42, 24, 1, false]} />
          <meshStandardMaterial color={accent.cap} roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Cap ridges */}
        {[...Array(12)].map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.26, 1.32, Math.sin(a) * 0.26]} rotation={[0, -a, 0]}>
              <boxGeometry args={[0.03, 0.34, 0.02]} />
              <meshStandardMaterial color={accent.cap} roughness={0.4} metalness={0.5} />
            </mesh>
          );
        })}
        {/* Label band */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.51, 0.51, 0.72, 32, 1, true]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
        {/* Label droplet mark */}
        <mesh position={[0, -0.05, 0.52]} rotation={[0, 0, 0]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color={accent.label} roughness={0.3} emissive={accent.label} emissiveIntensity={0.35} />
        </mesh>
        {/* Label text band */}
        <mesh position={[0, -0.28, 0.512]}>
          <planeGeometry args={[0.36, 0.05]} />
          <meshBasicMaterial color={accent.cap} />
        </mesh>
      </group>
    </group>
  );
}

export function ProductBottle({ name, className = '' }: { name: string; className?: string }) {
  const accent = paletteFor(name);
  return (
    <div className={className}>
      <Canvas camera={{ position: [0, 0.6, 3.4], fov: 40 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 5, 4]} intensity={1.8} />
        <pointLight position={[-3, -1, 2]} intensity={0.9} color="#698BE0" />
        <Bottle accent={accent} />
      </Canvas>
    </div>
  );
}
