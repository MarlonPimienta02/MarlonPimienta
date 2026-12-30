import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface Interactive3DCanvasProps {
  className?: string;
  compact?: boolean;
}

export function Interactive3DCanvas({
  className = '',
  compact = false,
}: Interactive3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [wireframe, setWireframe] = useState(false);
  const [fallback, setFallback] = useState(false);
  const wireframeRef = useRef(wireframe);
  wireframeRef.current = wireframe;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#121213');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, compact ? 5.6 : 5.0);

    // Architectural studio lighting matching the lilac & obsidian palette
    const ambient = new THREE.AmbientLight('#f5f5f3', 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimViolet = new THREE.PointLight('#a855f7', 22, 16);
    rimViolet.position.set(-3.2, -1.8, 2.5);
    scene.add(rimViolet);

    const rimCool = new THREE.DirectionalLight('#d8dce8', 1.1);
    rimCool.position.set(3, -3, -4);
    scene.add(rimCool);

    const group = new THREE.Group();
    scene.add(group);

    // Primary sculptural torus knot
    const knotGeo = new THREE.TorusKnotGeometry(1.18, 0.34, 160, 28, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#222226'),
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      wireframe: wireframeRef.current,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    group.add(knotMesh);

    // Orbiting outer geometric cage
    const cageGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: '#c4b5fd',
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    group.add(cageMesh);

    // Orbital particle ring
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 2.45 + Math.sin(i * 7.3) * 0.38;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(i * 3.1) * 0.55;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#f5f5f3',
      size: 0.035,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    // Pointer interaction (drag + gentle hover tilt)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotX = 0.2;
    let targetRotY = -0.35;
    let dragRotX = 0;
    let dragRotY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      if (isDragging) {
        dragRotY += (e.clientX - lastX) * 0.008;
        dragRotX += (e.clientY - lastY) * 0.008;
        lastX = e.clientX;
        lastY = e.clientY;
      } else {
        targetRotX = ny * 0.55;
        targetRotY = nx * 0.75;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const el = renderer.domElement;
    el.style.touchAction = 'none';
    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      knotMat.wireframe = wireframeRef.current;

      const autoSpin = prefersReduced ? 0 : elapsed * 0.24;
      group.rotation.y += (targetRotY + dragRotY + autoSpin - group.rotation.y) * 0.06;
      group.rotation.x += (targetRotX + dragRotX - group.rotation.x) * 0.06;

      cageMesh.rotation.y = -elapsed * 0.1;
      cageMesh.rotation.z = elapsed * 0.06;
      particles.rotation.y = elapsed * 0.08;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      knotGeo.dispose();
      knotMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact]);

  if (fallback) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[#141414] text-[#F5F5F3] ${className}`}
      >
        <div className="text-center px-6">
          <p className="font-mono text-xs tracking-wider text-[#C4B5FD]">THREE.JS · WEBGL</p>
          <p className="mt-2 font-display text-xl font-semibold">Animaciones 3D Interactivas</p>
          <p className="mt-1 text-xs text-neutral-400">
            Tu navegador no tiene aceleración WebGL habilitada.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#121213] select-none ${className}`}>
      <div ref={containerRef} className="w-full h-full" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 bg-gradient-to-t from-black/75 to-transparent">
        <span className="font-mono text-[11px] tracking-wider text-neutral-300">
          Arrastra para rotar · Three.js
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setWireframe((w) => !w);
          }}
          className="pointer-events-auto font-mono text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-white hover:bg-[#C4B5FD] hover:text-[#141414] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {wireframe ? 'Modo sólido' : 'Malla wireframe'}
        </button>
      </div>
    </div>
  );
}
