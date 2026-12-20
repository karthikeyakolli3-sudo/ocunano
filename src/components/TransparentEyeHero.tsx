import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, Torus, OrbitControls, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

function TransparentAnatomicalEyeScene() {
  const groupRef = useRef<THREE.Group>(null);
  const dropRef = useRef<THREE.Mesh>(null);
  const internalRippleRef = useRef<THREE.Mesh>(null);
  const animTime = useRef(0);

  useFrame((state, delta) => {
    animTime.current += delta;
    const cycle = animTime.current % 5; // 5-second complete cycle

    if (dropRef.current && internalRippleRef.current) {
      if (cycle < 1.5) {
        // Phase 1: Drop falls from top toward the cornea
        dropRef.current.position.set(0, 3.2 - (cycle / 1.5) * 3.8, 1.45);
        dropRef.current.scale.setScalar(1 - (cycle / 1.5) * 0.3);
        dropRef.current.visible = true;
        internalRippleRef.current.scale.setScalar(0.01);
        internalRippleRef.current.visible = false;
      } else if (cycle < 2.5) {
        // Phase 2: Impact and spreading across the outer surface & penetrating
        dropRef.current.position.set(0, 0.65, 1.35);
        dropRef.current.scale.set(1.8, 0.1, 1.8);

        // Internal nano-micelle dispersion showing how it works inside
        internalRippleRef.current.visible = true;
        const p = (cycle - 1.5) / 1.0; // 0 to 1
        internalRippleRef.current.scale.setScalar(p * 1.2);
        (internalRippleRef.current.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - p);
      } else {
        // Phase 3: Reset loop
        dropRef.current.visible = false;
        internalRippleRef.current.visible = false;
        if (cycle > 4.8) animTime.current = 0;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Fully Transparent Glass-Morphic Outer Eye Shell */}
      <Sphere args={[1.6, 64, 64]}>
        <MeshTransmissionMaterial
          transmission={0.94}
          roughness={0.05}
          ior={1.4}
          thickness={1.2}
          color="#698BE0"
          attenuationColor="#38BDF8"
          attenuationDistance={1.5}
          chromaticAberration={0.05}
        />
      </Sphere>

      {/* Outer Wireframe Tech Grid (matches your hypnotic brand style) */}
      <Sphere args={[1.68, 24, 24]}>
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.12} wireframe />
      </Sphere>

      {/* 2. Internal Anatomy: Iris, Pupil & Crystalline Lens */}
      <group position={[0, 0, 1.2]}>
        {/* Iris */}
        <mesh position={[0, 0, 0.05]}>
          <ringGeometry args={[0.25, 0.75, 64]} />
          <meshStandardMaterial color="#38BDF8" emissive="#698BE0" emissiveIntensity={0.6} side={THREE.DoubleSide} />
        </mesh>
        {/* Pupil */}
        <mesh position={[0, 0, 0.06]}>
          <circleGeometry args={[0.25, 32]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
      </group>

      {/* Internal Crystalline Lens */}
      <Sphere args={[0.42, 32, 32]} position={[0, 0, 0.95]}>
        <meshPhysicalMaterial color="#ffffff" transmission={0.85} roughness={0.1} ior={1.45} transparent opacity={0.7} />
      </Sphere>

      {/* Internal Nano-Micelle Dispersion Effect (Shows how it works inside) */}
      <Sphere ref={internalRippleRef} args={[0.6, 32, 32]} position={[0, 0, 1.1]} visible={false}>
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.6} wireframe />
      </Sphere>

      {/* 3. Falling & Spreading Nano-Drop */}
      <mesh ref={dropRef} position={[0, 3.2, 1.45]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <MeshTransmissionMaterial
          transmission={0.99} roughness={0.02} thickness={0.4} color="#38bdf8" attenuationColor="#698BE0"
        />
      </mesh>

      {/* Floating Orbital Nanotech Rings */}
      <Torus args={[2.2, 0.015, 16, 100]} rotation={[Math.PI / 3, 0, 0]}>
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.5} />
      </Torus>
    </group>
  );
}

export function TransparentEyeHero() {
  return (
    <div className="relative w-full h-[600px] flex items-center justify-center bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
      <div className="absolute top-4 left-6 z-10 bg-slate-900/85 backdrop-blur-md px-4 py-2 rounded-full border border-slate-700/60 text-xs font-medium text-slate-300 flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-brand-cyan animate-ping"></span>
        Transparent 3D Anatomy: Click & Drag to Rotate | Watch Nano-Micelle Dispersion Inside
      </div>

      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={2.5} />
        <pointLight position={[-4, -3, 2]} intensity={1.5} color="#38BDF8" />
        <TransparentAnatomicalEyeScene />
        <OrbitControls enableZoom={false} rotateSpeed={0.7} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.5} />
      </Canvas>

      <div className="absolute bottom-4 z-10 text-center text-xs text-slate-400 bg-slate-900/60 px-4 py-1.5 rounded-full backdrop-blur-sm border border-slate-800">
        Showing internal nano-micelle penetration & 12-hour sustained lipid restoration
      </div>
    </div>
  );
}
