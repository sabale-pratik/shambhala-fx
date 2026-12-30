import * as THREE from 'three';

const canvas = document.getElementById('scene3d');
const wrap = document.getElementById('heroCanvasWrap');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function init3DScene() {
  if (!canvas || !wrap) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    canvas.style.display = 'none';
    drawFallbackCandles();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.4;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070e, 0.022);

  const camera = new THREE.PerspectiveCamera(48, wrap.clientWidth / Math.max(wrap.clientHeight, 1), 0.1, 120);
  camera.position.set(0, 3.6, 13.8);

  // Institutional Lighting
  const ambient = new THREE.AmbientLight(0xcbd5e1, 0.9);
  scene.add(ambient);

  const goldKey = new THREE.PointLight(0xf59e0b, 75, 55, 1.2);
  goldKey.position.set(-6, 9, 9);
  scene.add(goldKey);

  const emeraldRim = new THREE.PointLight(0x00e676, 72, 55, 1.3);
  emeraldRim.position.set(7, 6, 4);
  scene.add(emeraldRim);

  const crimsonAccent = new THREE.PointLight(0xff334b, 48, 45, 1.4);
  crimsonAccent.position.set(-7, 2, -2);
  scene.add(crimsonAccent);

  // Master group that subtly responds to pointer parallax
  const world = new THREE.Group();
  world.position.y = -1.6;
  scene.add(world);

  // 1. Subtle holographic perspective grid floor
  const grid = new THREE.GridHelper(52, 44, 0xf59e0b, 0x1e293b);
  grid.position.y = -1.65;
  if (Array.isArray(grid.material)) {
    grid.material.forEach((m, i) => {
      m.transparent = true;
      m.opacity = i === 0 ? 0.22 : 0.14;
    });
  } else {
    grid.material.transparent = true;
    grid.material.opacity = 0.18;
  }
  world.add(grid);

  // 2. Undulating Liquidity Terrain Wave
  const waveGeo = new THREE.PlaneGeometry(34, 16, 48, 20);
  waveGeo.rotateX(-Math.PI / 2);
  const waveBaseY = new Float32Array(waveGeo.attributes.position.count);
  const wavePos = waveGeo.attributes.position;
  for (let i = 0; i < wavePos.count; i++) {
    waveBaseY[i] = wavePos.getY(i);
  }
  const waveMat = new THREE.MeshBasicMaterial({
    color: 0x00e676,
    wireframe: true,
    transparent: true,
    opacity: 0.11,
  });
  const waveMesh = new THREE.Mesh(waveGeo, waveMat);
  waveMesh.position.set(0, -1.3, -1.2);
  world.add(waveMesh);

  // 3. Holographic 3D Candlestick Arc (42 glowing bars + wicks)
  const bullMat = new THREE.MeshStandardMaterial({
    color: 0x00e676,
    emissive: 0x00e676,
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.45,
    transparent: true,
    opacity: 0.92,
  });
  const bearMat = new THREE.MeshStandardMaterial({
    color: 0xff334b,
    emissive: 0xff334b,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.4,
    transparent: true,
    opacity: 0.9,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.15,
    roughness: 0.16,
    metalness: 0.65,
    transparent: true,
    opacity: 0.95,
  });
  const wickBullMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.72 });
  const wickBearMat = new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.65 });

  const bodyGeo = new THREE.BoxGeometry(0.36, 1, 0.36);
  const wickGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 6);

  const candles = [];
  const count = 42;
  let running = 1.2;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = (t - 0.5) * Math.PI * 0.88;
    const radius = 10.5;
    const x = Math.sin(angle) * radius * 1.15;
    const z = (Math.cos(angle) - 1) * 5.2 - 0.6;

    const delta = Math.sin(i * 0.72) * 0.62 + Math.cos(i * 1.45) * 0.35 + 0.08;
    const isBull = delta >= 0;
    const isPeak = i === 18 || i === 30 || i === 38;
    const baseHeight = Math.max(0.55, Math.abs(delta) * 2.25 + 0.45);
    running = Math.max(0.25, Math.min(3.1, running + delta * 0.38));

    const group = new THREE.Group();
    const mat = isPeak ? goldMat : (isBull ? bullMat : bearMat);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.scale.y = baseHeight;
    group.add(body);

    const wickHeight = baseHeight + 0.65 + (i % 4) * 0.22;
    const wick = new THREE.Mesh(wickGeo, isBull ? wickBullMat : wickBearMat);
    wick.scale.y = wickHeight;
    group.add(wick);

    group.position.set(x, running * 0.65 + baseHeight * 0.35 - 0.4, z);
    group.rotation.y = -angle * 0.65;
    world.add(group);

    candles.push({
      group,
      body,
      wick,
      baseY: group.position.y,
      baseHeight,
      phase: i * 0.42,
      speed: 0.75 + (i % 5) * 0.14,
    });
  }

  // 4. Orbiting Gold & Emerald Quant Data Nodes
  const particleCount = 260;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const cGold = new THREE.Color(0xfbbf24);
  const cEm = new THREE.Color(0x00e676);
  const cWhite = new THREE.Color(0xe2e8f0);

  for (let i = 0; i < particleCount; i++) {
    const r = 5.5 + Math.random() * 14;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.2) * 9.5;
    pPositions[i * 3] = Math.cos(theta) * r;
    pPositions[i * 3 + 1] = y;
    pPositions[i * 3 + 2] = Math.sin(theta) * r * 0.7 - 1.5;

    const pick = i % 5 === 0 ? cGold : (i % 3 === 0 ? cEm : cWhite);
    pColors[i * 3] = pick.r;
    pColors[i * 3 + 1] = pick.g;
    pColors[i * 3 + 2] = pick.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  // Pointer parallax / subtle horizontal orbit drag
  let targetRotY = 0;
  let targetRotX = 0;
  let isDragging = false;
  let lastX = 0;

  const onPointerMove = (e) => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    if (isDragging) {
      targetRotY += (e.clientX - lastX) * 0.0045;
      lastX = e.clientX;
    } else {
      targetRotY = nx * 0.24;
    }
    targetRotX = Math.max(-0.14, Math.min(0.14, ny * 0.09));
  };

  const onPointerDown = (e) => {
    if (e.target.closest('a, button, input')) return;
    isDragging = true;
    lastX = e.clientX;
  };
  const onPointerUp = () => { isDragging = false; };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });

  // Resize handling
  const resize = () => {
    const w = wrap.clientWidth;
    const h = Math.max(wrap.clientHeight, 1);
    camera.aspect = w / h;
    camera.position.z = w < 640 ? 15.2 : 13.8;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Pause rendering when tab hidden to save battery
  let rafId = null;
  let paused = false;
  const clock = new THREE.Clock();

  const renderFrame = () => {
    if (paused) return;
    const t = prefersReduced ? 0.5 : clock.getElapsedTime();

    // Smoothly orbit/parallax world
    world.rotation.y += (targetRotY + Math.sin(t * 0.16) * 0.06 - world.rotation.y) * 0.045;
    world.rotation.x += (targetRotX - world.rotation.x) * 0.045;

    // Animate candlestick pulses
    for (let i = 0; i < candles.length; i++) {
      const c = candles[i];
      const wave = Math.sin(t * c.speed + c.phase);
      const scaleY = Math.max(0.35, c.baseHeight * (1 + wave * 0.22));
      c.body.scale.y = scaleY;
      c.wick.scale.y = scaleY + 0.72;
      c.group.position.y = c.baseY + wave * 0.24;
    }

    // Animate liquidity terrain ribbon
    const pos = waveGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      const y = waveBaseY[i] + Math.sin(px * 0.34 + t * 1.1) * 0.38 + Math.cos(pz * 0.45 + t * 0.85) * 0.28;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    // Rotate data node field gently
    particles.rotation.y = t * 0.035;

    camera.lookAt(0, 0.8, -1.2);
    renderer.render(scene, camera);

    if (!prefersReduced) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      paused = true;
      if (rafId) cancelAnimationFrame(rafId);
    } else {
      paused = false;
      clock.start();
      renderFrame();
    }
  });

  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    bodyGeo.dispose();
    wickGeo.dispose();
    waveGeo.dispose();
    particleGeo.dispose();
    bullMat.dispose();
    bearMat.dispose();
    goldMat.dispose();
    wickBullMat.dispose();
    wickBearMat.dispose();
    waveMat.dispose();
    particleMat.dispose();
    renderer.dispose();
  });

  renderFrame();
}

function drawFallbackCandles() {
  const fb = document.getElementById('heroFallback');
  if (!fb) return;
  const bars = Array.from({ length: 24 }, (_, i) => {
    const up = i % 3 !== 1;
    const h = 48 + Math.abs(Math.sin(i * 0.62)) * 180;
    const col = i === 12 || i === 19 ? '#fbbf24' : (up ? '#00e676' : '#ff334b');
    const bottom = 26 + (Math.sin(i * 0.35) * 18 + 20);
    return `<span style="position:absolute;left:${(i / 23) * 96 + 2}%;bottom:${bottom}%;width:10px;height:${h}px;background:${col};opacity:0.32;border-radius:3px;box-shadow:0 0 22px ${col};transform:translateX(-50%)"></span>`;
  }).join('');
  fb.innerHTML = bars;
}

init3DScene();
