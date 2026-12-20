import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, OrbitControls, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

function ReferenceGradeAnatomicalEye() {
  const groupRef = useRef<THREE.Group>(null);
  const explodedRef = useRef<THREE.Group>(null);
  const dropRef = useRef<THREE.Mesh>(null);
  const animTime = useRef(0);

  // Procedural vein texture for the sclera
  const scleraTexture = useRef((() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 1024, 1024);
      // Draw subtle red blood vessels
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.25)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 40; i++) {
        ctx.beginPath();
        let x = Math.random() * 1024;
        let y = Math.random() * 1024;
        ctx.moveTo(x, y);
        for (let j = 0; j < 5; j++) {
          x += (Math.random() - 0.5) * 80;
          y += (Math.random() - 0.5) * 80;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  })()).current;

  // Iris texture with detailed radial fibers
  const irisTexture = useRef((() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(0.5, '#3b82f6');
      grad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Radial iris fibers
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 120; i++) {
        const angle = (i / 120) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(256 + Math.cos(angle) * 30, 256 + Math.sin(angle) * 30);
        ctx.lineTo(256 + Math.cos(angle) * 230, 256 + Math.sin(angle) * 230);
        ctx.stroke();
      }
    }
    return new THREE.CanvasTexture(canvas);
  })()).current;

  useFrame((state, delta) => {
    animTime.current += delta;
    const t = animTime.current;
    const cycle = t % 6; // 6-second cycle: Assembly -> Exploded View -> Drop Application -> Reassembly

    if (explodedRef.current && dropRef.current) {
      // Exploded separation progress (0 = assembled, 1 = fully exploded layers)
      let explodeFactor = 0;
      if (cycle >= 1.0 && cycle <= 4.0) {
        // Smooth sine wave for layer separation and reassembly
        explodeFactor = Math.sin(((cycle - 1.0) / 3.0) * Math.PI) * 0.8;
      }

      // Layer offsets matching reference anatomy
      const corneaLayer = explodedRef.current.children[0] as THREE.Mesh;
      const irisLayer = explodedRef.current.children[1] as THREE.Mesh;
      const lensLayer = explodedRef.current.children[2] as THREE.Mesh;
      const retinaLayer = explodedRef.current.children[3] as THREE.Mesh;

      if (corneaLayer) corneaLayer.position.z = 1.45 + explodeFactor * 0.9;
      if (irisLayer) irisLayer.position.z = 1.35 + explodeFactor * 0.5;
      if (lensLayer) lensLayer.position.z = 1.0 + explodeFactor * 0.1;
      if (retinaLayer) retinaLayer.position.z = 0.2 - explodeFactor * 0.4;

      // Drop animation
      if (cycle >= 4.0 && cycle <= 5.5) {
        const dropProg = (cycle - 4.0) / 1.5;
        dropRef.current.position.set(0, 3.5 - dropProg * 3.7, 1.5);
        dropRef.current.scale.setScalar(1 - dropProg * 0.4);
        dropRef.current.visible = true;
      } else {
        dropRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Base Eyeball Sclera with Vein Texture */}
      <Sphere args={[1.5, 48, 48]} castShadow receiveShadow>
        <meshStandardMaterial map={scleraTexture} roughness={0.35} metalness={0.05} />
      </Sphere>

      {/* Exploded / Anatomical Layer Group */}
      <group ref={explodedRef}>
        {/* 1. Cornea Dome */}
        <mesh position={[0, 0, 1.45]}>
          <sphereGeometry args={[0.78, 40, 40, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
          <MeshTransmissionMaterial
            transmission={0.99} roughness={0.02} ior={1.376} thickness={0.4}
            color="#ffffff" attenuationColor="#e2e8f0" attenuationDistance={1.0} chromaticAberration={0.04}
            resolution={384} samples={4}
          />
        </mesh>

        {/* 2. Iris & Pupil */}
        <group position={[0, 0, 1.35]}>
          <mesh position={[0, 0, 0]}>
            <ringGeometry args={[0.22, 0.68, 48]} />
            <meshStandardMaterial map={irisTexture} roughness={0.2} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.22, 24]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
        </group>

        {/* 3. Crystalline Lens */}
        <Sphere args={[0.38, 24, 24]} position={[0, 0, 1.0]}>
          <meshPhysicalMaterial color="#ffffff" transmission={0.88} roughness={0.05} ior={1.42} transparent opacity={0.7} />
        </Sphere>

        {/* 4. Retina / Choroid Inner Layer (Vascular network) */}
        <Sphere args={[1.42, 24, 24]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#991b1b" roughness={0.6} wireframe={false} emissive="#7f1d1d" emissiveIntensity={0.2} />
        </Sphere>
      </group>

      {/* Nano-Micelle Eye Drop */}
      <mesh ref={dropRef} position={[0, 3.5, 1.5]}>
        <sphereGeometry args={[0.28, 24, 24]} />
        <MeshTransmissionMaterial
          transmission={0.99} roughness={0.02} thickness={0.3} color="#38bdf8" attenuationColor="#698BE0"
          resolution={192} samples={3}
        />
      </mesh>
    </group>
  );
}

export function InteractiveEyeHero() {
  return (
    <div className="relative w-full h-[600px] flex items-center justify-center bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
      <div className="absolute top-4 left-6 z-10 bg-slate-900/85 backdrop-blur-md px-4 py-2 rounded-full border border-slate-700/60 text-xs font-medium text-slate-300 flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse"></span>
        Reference-Grade Anatomy: Exploded Layer View & Drop Application | Rotate 360°
      </div>

      <Canvas camera={{ position: [0, 0, 4.2], fov: 45 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 4]} intensity={2.2} />
        <pointLight position={[-4, -2, 2]} intensity={1.5} color="#698BE0" />
        <ReferenceGradeAnatomicalEye />
        <OrbitControls enableZoom={false} rotateSpeed={0.6} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.5} />
      </Canvas>
    </div>
  );
}
