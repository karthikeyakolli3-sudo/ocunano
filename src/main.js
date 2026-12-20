import * as THREE from 'three';
import gsap from 'gsap';

const app = document.getElementById('app');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);
scene.fog = new THREE.Fog(0x0a0a12, 12, 30);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.5, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
app.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight(0x404060, 1.2);
scene.add(ambient);

const key = new THREE.DirectionalLight(0xffffff, 2);
key.position.set(5, 8, 5);
scene.add(key);

const blue = new THREE.PointLight(0x698be0, 40, 20);
blue.position.set(-4, 2, 2);
scene.add(blue);

// Central torus knot
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.4, 0.4, 220, 36),
  new THREE.MeshStandardMaterial({ color: 0x8899ff, metalness: 0.85, roughness: 0.25 })
);
knot.position.y = 1.2;
scene.add(knot);

// Orbiting satellites
const sats = [];
for (let i = 0; i < 6; i++) {
  const s = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({ color: 0x698be0, metalness: 0.6, roughness: 0.4 })
  );
  s.userData.angle = (i / 6) * Math.PI * 2;
  s.userData.radius = 3.2;
  s.userData.speed = 0.4 + Math.random() * 0.3;
  scene.add(s);
  sats.push(s);
}

// Ground grid
const grid = new THREE.GridHelper(40, 40, 0x334, 0x223);
scene.add(grid);

// Mouse parallax
const mouse = { x: 0, y: 0 };
window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
});

// Click the knot for a punch-zoom (your hypnotic style!)
renderer.domElement.addEventListener('click', () => {
  gsap.to(camera.position, { z: 5, duration: 0.3, ease: 'power2.out', yoyo: true, repeat: 1 });
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  knot.rotation.x = t * 0.4;
  knot.rotation.y = t * 0.6;

  sats.forEach((s) => {
    const a = s.userData.angle + t * s.userData.speed;
    s.position.set(Math.cos(a) * s.userData.radius, 1.2 + Math.sin(t + s.userData.angle) * 0.5, Math.sin(a) * s.userData.radius);
    s.rotation.x = t;
  });

  camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.03;
  camera.position.y += (1.5 - mouse.y * 1 - camera.position.y) * 0.03;
  camera.lookAt(0, 1.2, 0);

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
