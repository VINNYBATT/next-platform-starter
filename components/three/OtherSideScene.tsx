'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * The OtherSideBet signature visual (MASTER PROMPT "Other SideBet Signature
 * Experience"): abstract, not literal — a translucent wireframe core (the
 * house, as a system) with a slow-orbiting point cloud around it (data
 * flowing around a central object), viewed from a camera angle low and
 * slightly behind center (looking at the house from the other side). No
 * casino iconography, no bright neon — the existing edge/accent palette
 * only, additive-blended points kept subtle.
 *
 * Perf: capped pixel ratio, paused via IntersectionObserver when off-
 * screen, static single frame under prefers-reduced-motion, full
 * dispose() on unmount. This component is itself dynamically imported
 * with ssr:false by OtherSideVisual — never imported directly.
 */
export function OtherSideScene({ reducedMotion }: { reducedMotion: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, -0.6, 6.5);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Core: a translucent wireframe icosahedron — "the house" as a system,
    // not a building.
    const coreGroup = new THREE.Group();
    const coreGeometry = new THREE.IcosahedronGeometry(1.6, 1);
    const edges = new THREE.EdgesGeometry(coreGeometry);
    const coreMaterial = new THREE.LineBasicMaterial({
      color: 0xe7edf3,
      transparent: true,
      opacity: 0.22,
    });
    const core = new THREE.LineSegments(edges, coreMaterial);
    coreGroup.add(core);
    scene.add(coreGroup);

    // Data flow: a point cloud shell orbiting the core, independent speed —
    // reads as data/probability circulating around the system.
    const pointCount = 420;
    const positions = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i++) {
      const radius = 2.6 + Math.random() * 0.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMaterial = new THREE.PointsMaterial({
      color: 0x35d0ba,
      size: 0.03,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pointCloud = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(pointCloud);

    // A second, sparser accent-colored inner ring for depth/parallax.
    const innerCount = 140;
    const innerPositions = new Float32Array(innerCount * 3);
    for (let i = 0; i < innerCount; i++) {
      const radius = 1.9 + Math.random() * 0.3;
      const theta = Math.random() * Math.PI * 2;
      innerPositions[i * 3] = radius * Math.cos(theta);
      innerPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
      innerPositions[i * 3 + 2] = radius * Math.sin(theta);
    }
    const innerGeometry = new THREE.BufferGeometry();
    innerGeometry.setAttribute('position', new THREE.BufferAttribute(innerPositions, 3));
    const innerMaterial = new THREE.PointsMaterial({
      color: 0x4f7cff,
      size: 0.025,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerRing = new THREE.Points(innerGeometry, innerMaterial);
    scene.add(innerRing);

    let frameId: number | null = null;
    let running = false;
    let time = 0;

    function resize() {
      if (!container) return;
      const { clientWidth, clientHeight } = container;
      if (clientWidth === 0 || clientHeight === 0) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
    }

    function renderFrame() {
      time += 0.0035;
      coreGroup.rotation.y = time * 0.6;
      coreGroup.rotation.x = Math.sin(time * 0.3) * 0.1;
      pointCloud.rotation.y = -time * 0.35;
      innerRing.rotation.y = time * 0.9;
      renderer.render(scene, camera);
    }

    function loop() {
      if (!running) return;
      renderFrame();
      frameId = requestAnimationFrame(loop);
    }

    resize();
    renderFrame();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        const visible = entry?.isIntersecting ?? false;
        if (reducedMotion) {
          // Static scene — only re-render once when it (re)enters view.
          if (visible) renderFrame();
          return;
        }
        if (visible && !running) {
          running = true;
          loop();
        } else if (!visible && running) {
          running = false;
          if (frameId !== null) cancelAnimationFrame(frameId);
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    return () => {
      running = false;
      if (frameId !== null) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      coreGeometry.dispose();
      edges.dispose();
      coreMaterial.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      innerGeometry.dispose();
      innerMaterial.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [reducedMotion]);

  return <div ref={containerRef} className="h-full w-full" aria-hidden="true" />;
}

export default OtherSideScene;
