
/* ============================================================
   bg3d.js — Fondo 3D que fluye con el scroll
   Paleta: celestes + azules marinos
   Partículas PREMIUM visibles
   ============================================================ */
 
(function() {
  const canvas = document.getElementById('bg3d');
  if (!canvas || typeof THREE === 'undefined') return;
 
  // ── Escena base ──────────────────────────────────────────
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x030712, 10, 40);
 
  const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 10);
 
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
 
 
  // ── Paleta azul marino + celeste ─────────────────────────
  const palette = [
    new THREE.Color(0x0ea5e9),
    new THREE.Color(0x38bdf8),
    new THREE.Color(0x7dd3fc),
    new THREE.Color(0xbae6fd),
    new THREE.Color(0x3b82f6),
    new THREE.Color(0x60a5fa),
    new THREE.Color(0xffffff),
  ];
 
 
  // ── TEXTURA PROCEDURAL DE ALTA CALIDAD ───────────────────
  function createStarTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
 
    // Capa 1: glow exterior suave
    const outerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
    outerGlow.addColorStop(0,    'rgba(200, 230, 255, 0.9)');
    outerGlow.addColorStop(0.2,  'rgba(180, 220, 255, 0.6)');
    outerGlow.addColorStop(0.5,  'rgba(100, 180, 255, 0.2)');
    outerGlow.addColorStop(1,    'rgba(0, 100, 200, 0)');
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, size, size);
 
    // Capa 2: núcleo brillante intenso
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size / 6);
    core.addColorStop(0,   'rgba(255, 255, 255, 1)');
    core.addColorStop(0.5, 'rgba(240, 250, 255, 0.9)');
    core.addColorStop(1,   'rgba(200, 230, 255, 0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, size, size);
 
    // Capa 3: rayos cruzados
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
 
    const rayH = ctx.createLinearGradient(0, cy, size, cy);
    rayH.addColorStop(0,    'rgba(180, 220, 255, 0)');
    rayH.addColorStop(0.45, 'rgba(220, 240, 255, 0.8)');
    rayH.addColorStop(0.5,  'rgba(255, 255, 255, 1)');
    rayH.addColorStop(0.55, 'rgba(220, 240, 255, 0.8)');
    rayH.addColorStop(1,    'rgba(180, 220, 255, 0)');
    ctx.strokeStyle = rayH;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.45, cy);
    ctx.lineTo(cx + size * 0.45, cy);
    ctx.stroke();
 
    const rayV = ctx.createLinearGradient(cx, 0, cx, size);
    rayV.addColorStop(0,    'rgba(180, 220, 255, 0)');
    rayV.addColorStop(0.45, 'rgba(220, 240, 255, 0.8)');
    rayV.addColorStop(0.5,  'rgba(255, 255, 255, 1)');
    rayV.addColorStop(0.55, 'rgba(220, 240, 255, 0.8)');
    rayV.addColorStop(1,    'rgba(180, 220, 255, 0)');
    ctx.strokeStyle = rayV;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.45);
    ctx.lineTo(cx, cy + size * 0.45);
    ctx.stroke();
 
    const texture = new THREE.CanvasTexture(c);
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    return texture;
  }
 
  const starTexture = createStarTexture();
 
 
  // ── 1. PARTÍCULAS — PointsMaterial estándar (funciona siempre) ──
  const COUNT = 200;
  const positions = new Float32Array(COUNT * 3);
  const origY     = new Float32Array(COUNT);
  const colors    = new Float32Array(COUNT * 3);
  const offsets   = new Float32Array(COUNT);
 
  for (let i = 0; i < COUNT; i++) {
    const r = Math.random() * 22;
    const theta = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 25;
 
    positions[i * 3    ] = r * Math.cos(theta);
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = r * Math.sin(theta) - 4;
 
    origY[i]   = height;
    offsets[i] = Math.random() * Math.PI * 2;
 
    // Color con variación de brillo alta
    const color = palette[Math.floor(Math.random() * palette.length)];
    const brightness = 0.85 + Math.random() * 0.15;
    colors[i * 3    ] = color.r * brightness;
    colors[i * 3 + 1] = color.g * brightness;
    colors[i * 3 + 2] = color.b * brightness;
  }
 
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
 
  const particleMat = new THREE.PointsMaterial({
    size: 0.45,
    vertexColors: true,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    map: starTexture,
    alphaTest: 0.001,
  });
 
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);
 
 
  
 
  // ── 3. LUZ AMBIENTAL ─────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x7dd3fc, 0.4));
 
 
  // ── 4. SCROLL TRACKING ───────────────────────────────────
  let scrollY = 0;
  let scrollTarget = 0;
  let scrollVelocity = 0;
  let lastScrollY = 0;
 
  window.addEventListener('scroll', () => {
    scrollTarget = window.scrollY;
  }, { passive: true });
 
 
  // ── 5. RESIZE ────────────────────────────────────────────
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
 
 
  // ── 6. LOOP DE ANIMACIÓN ─────────────────────────────────
  const clock = new THREE.Clock();
 
  function animate() {
    const elapsed = clock.getElapsedTime();
 
    scrollY += (scrollTarget - scrollY) * 0.08;
    scrollVelocity = scrollY - lastScrollY;
    lastScrollY = scrollY;
 
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = Math.min(Math.max(scrollY / docHeight, 0), 1);
 
    // CÁMARA
    camera.position.z = 10 - scrollProgress * 6;
    camera.position.y = -scrollProgress * 5;
    camera.rotation.z = scrollProgress * 0.15;
 
    // PARTÍCULAS: ondas fluidas
    const posAttr = particleGeo.attributes.position;
    const arr = posAttr.array;
 
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const x = arr[ix];
      const wave = Math.sin(elapsed * 0.3 + offsets[i] + x * 0.15) * 0.4;
      const scrollPull = scrollY * 0.002 * Math.sin(offsets[i]);
      arr[ix + 1] = origY[i] + wave - scrollPull;
    }
    posAttr.needsUpdate = true;
 
    particles.rotation.y = elapsed * 0.02 + scrollProgress * 0.8;
    particles.rotation.x = scrollProgress * 0.3;
 
    // Pulso suave de tamaño
    particleMat.size = 0.45 + Math.sin(elapsed * 0.5) * 0.05;
 
 
    // FOG
    scene.fog.near = 10 - scrollProgress * 3;
    scene.fog.far  = 40 - scrollProgress * 10;
 
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
 
  animate();
})();