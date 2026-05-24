/* ================================================================
   LUMEN — Editorial site · "The Lumen Engine"
   A central glowing crystal core, 4 chart satellites orbiting,
   data-flow lines, starfield, nebula, cursor scan.
   ================================================================ */

(() => {
  'use strict';

  /* ============ DARK MASTHEAD WHILE OVER HERO ============ */
  const setMastheadMode = () => {
    document.body.classList.toggle('dark-masthead', window.scrollY < window.innerHeight - 80);
  };
  window.addEventListener('scroll', setMastheadMode, { passive: true });
  setMastheadMode();

  /* ============ READING PROGRESS ============ */
  const progressEl = document.getElementById('readingProgress');
  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollHeight > 0 ? Math.min((scrollTop / scrollHeight) * 100, 100) : 0;
    if (progressEl) progressEl.style.width = pct + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ============ CHAPTER INDICATOR ============ */
  const chapterEl = document.getElementById('chapterIndicator');
  const chapterNum = document.getElementById('chapterNum');
  const chapterName = document.getElementById('chapterName');
  const chapterSections = Array.from(document.querySelectorAll('[data-chapter]'));
  const updateChapter = () => {
    const y = window.scrollY + 120;
    let current = chapterSections[0];
    for (const section of chapterSections) {
      if (section.offsetTop <= y) current = section; else break;
    }
    if (current && chapterNum) {
      chapterNum.textContent = current.dataset.chapter;
      chapterName.textContent = current.dataset.chapterName || '';
    }
    if (chapterEl) chapterEl.classList.toggle('visible', window.scrollY > window.innerHeight - 80);
  };
  window.addEventListener('scroll', updateChapter, { passive: true });
  updateChapter();

  /* ============ SMOOTH ANCHOR SCROLL ============ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }
    });
  });

  /* ============ SCROLL REVEALS ============ */
  const revealTargets = document.querySelectorAll(
    '.story, .three-up, .anatomy, .quote-section, .stat-strip, .stories, .pricing, .newsletter, .story-card, .column, .stat-cell'
  );
  revealTargets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealTargets.forEach(el => io.observe(el));

  /* ============ TRUST MARQUEE ============ */
  const trustRow = document.querySelector('.trust-row');
  if (trustRow) {
    const clone = trustRow.cloneNode(true);
    Array.from(clone.children).forEach(c => trustRow.appendChild(c.cloneNode(true)));
  }

  /* ============ NEWSLETTER FORM → backend ============ */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterStatus = document.getElementById('newsletterStatus');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input').value.trim();
      if (!email) return;
      newsletterStatus.textContent = 'Sending…';
      newsletterStatus.style.color = '#B8AC9A';
      try {
        // Relative URL — works when served by the FastAPI backend at :8000.
        // If opened from file://, falls back to absolute localhost URL.
        const base = location.protocol === 'file:' ? 'http://localhost:8000' : '';
        const r = await fetch(base + '/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const json = await r.json();
        if (r.ok) {
          newsletterStatus.textContent = '✓ ' + json.message;
          newsletterStatus.style.color = '#FFD56B';
          newsletterForm.querySelector('input').value = '';
        } else {
          newsletterStatus.textContent = 'Could not subscribe. Please try again.';
          newsletterStatus.style.color = '#E97A5E';
        }
      } catch {
        newsletterStatus.textContent = 'Backend not running. Start it with: cd backend && python main.py';
        newsletterStatus.style.color = '#E97A5E';
      }
    });
  }

  /* ================================================================
     THE LUMEN ENGINE — 3D SCENE
     ================================================================ */
  if (typeof THREE === 'undefined') { console.warn('Three.js missing'); return; }
  const canvas = document.getElementById('lumenCanvas');
  if (!canvas) return;

  /* ============ PREMIUM WARM PALETTE — gold only, restrained ============ */
  const COL = {
    gold:    new THREE.Color(0xFFD56B),   // signature
    amber:   new THREE.Color(0xFFB347),   // warm amber
    brass:   new THREE.Color(0xC8951F),   // deeper gold
    cream:   new THREE.Color(0xF5EFE3),   // warm cream
    coral:   new THREE.Color(0xE97A5E),   // rare accent
    white:   new THREE.Color(0xFFFFFF),
    // legacy aliases (so satellite code that references them still works)
    cyan:    new THREE.Color(0xFFD56B),
    magenta: new THREE.Color(0xFFB347),
    violet:  new THREE.Color(0xC8951F),
    emerald: new THREE.Color(0xF5EFE3),
    rose:    new THREE.Color(0xE97A5E),
  };

  /* ============ SETUP ============ */
  const scene = new THREE.Scene();
  // No fog — we want crisp, vivid colors all the way back

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 500);
  camera.position.set(0, 1.5, 18);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  /* ============ LIGHTING — warm gold from multiple angles ============ */
  scene.add(new THREE.AmbientLight(0xFFE8B5, 0.22));
  const keyLight = new THREE.DirectionalLight(0xFFE8B5, 0.45);
  keyLight.position.set(5, 8, 6);
  scene.add(keyLight);
  const amberLight = new THREE.PointLight(0xFFB347, 1.2, 40);
  amberLight.position.set(-8, 3, 5);
  scene.add(amberLight);
  const goldLight = new THREE.PointLight(0xFFD56B, 1.5, 28);
  goldLight.position.set(0, 0, 0);
  scene.add(goldLight);
  const coralLight = new THREE.PointLight(0xE97A5E, 0.4, 30);
  coralLight.position.set(8, -2, 5);
  scene.add(coralLight);

  /* ================================================================
     A. STARFIELD — distant twinkling stars
     ================================================================ */
  const STAR_COUNT = 1500;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  const starColors    = new Float32Array(STAR_COUNT * 3);
  const starSizes     = new Float32Array(STAR_COUNT);
  const starPhases    = new Float32Array(STAR_COUNT);

  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 80 + Math.random() * 60;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi) - 20;
    // Tint: mostly warm cream, some gold, occasional coral
    const tint = Math.random();
    let c;
    if (tint < 0.65) c = COL.cream;
    else if (tint < 0.92) c = COL.gold;
    else c = COL.coral;
    starColors[i * 3]     = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
    starSizes[i] = 0.3 + Math.random() * 1.2;
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color',    new THREE.BufferAttribute(starColors, 3));

  const dotSprite = makeRadialSprite();

  const starMat = new THREE.PointsMaterial({
    size: 0.5,
    map: dotSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ================================================================
     B. NEBULA CLOUDS — large soft additive sprites for atmosphere
     ================================================================ */
  const nebulaGroup = new THREE.Group();
  scene.add(nebulaGroup);

  const makeNebula = (color, x, y, z, size, opacity) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    const hex = '#' + color.getHexString();
    g.addColorStop(0, hex + 'ff');
    g.addColorStop(0.4, hex + '40');
    g.addColorStop(1, hex + '00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, opacity,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const s = new THREE.Sprite(mat);
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    return s;
  };
  nebulaGroup.add(makeNebula(COL.gold,  -12, 4, -8,  20, 0.25));
  nebulaGroup.add(makeNebula(COL.amber,  14, -3, -10, 22, 0.20));
  nebulaGroup.add(makeNebula(COL.brass,   2, 8, -15,  28, 0.15));
  nebulaGroup.add(makeNebula(COL.coral, -8, -7, -12,  16, 0.18));

  /* ================================================================
     C. THE LUMEN CORE — central glowing crystal
     ================================================================ */
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  // Innermost solid yellow orb
  const innerCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0xFFE89C, transparent: true, opacity: 1 })
  );
  coreGroup.add(innerCore);

  // Faceted icosahedron — crystal feel
  const crystal = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xFFD56B,
      emissive: 0xFFB347,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.55,
      metalness: 0.3,
      roughness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    })
  );
  coreGroup.add(crystal);

  // Wireframe icosahedron outline (one step up)
  const crystalWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.4, 1)),
    new THREE.LineBasicMaterial({ color: 0xFFD56B, transparent: true, opacity: 0.6 })
  );
  coreGroup.add(crystalWire);

  // Glow halos — 3 sized layers
  const halos = [];
  const haloSpecs = [
    { r: 1.6, color: 0xFFD56B, opacity: 0.22 },
    { r: 2.6, color: 0xFFB347, opacity: 0.10 },
    { r: 4.2, color: 0xFF7F50, opacity: 0.04 },
  ];
  for (const h of haloSpecs) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(h.r, 32, 32),
      new THREE.MeshBasicMaterial({ color: h.color, transparent: true, opacity: h.opacity, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    coreGroup.add(m);
    halos.push(m);
  }

  // Light beams shooting outward from the core
  const beams = [];
  const BEAM_COUNT = 12;
  for (let i = 0; i < BEAM_COUNT; i++) {
    const theta = (i / BEAM_COUNT) * Math.PI * 2;
    const phi = (Math.random() - 0.5) * Math.PI * 0.6; // slight vertical spread
    const dir = new THREE.Vector3(
      Math.sin(phi + Math.PI / 2) * Math.cos(theta),
      Math.sin(phi + Math.PI / 2) * Math.sin(theta) * 0.6,
      Math.cos(phi + Math.PI / 2) * 0.5
    ).normalize();

    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array([
      0, 0, 0,
      dir.x * 8, dir.y * 8, dir.z * 8,
    ]);
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xFFD56B,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(geom, mat);
    coreGroup.add(line);
    beams.push({ line, mat, phase: Math.random() * Math.PI * 2, speed: 0.5 + Math.random() * 0.8 });
  }

  /* ================================================================
     D. ORBITING CHART SATELLITES
     Each is a Group orbiting the core on its own plane + speed.
     ================================================================ */
  const satellites = [];

  const makeSatellite = ({ radius, speed, tilt, build }) => {
    const orbitGroup = new THREE.Group(); // contains the chart
    const pivotGroup = new THREE.Group(); // rotates to position the orbit
    pivotGroup.rotation.x = tilt.x;
    pivotGroup.rotation.z = tilt.z;
    pivotGroup.add(orbitGroup);
    scene.add(pivotGroup);

    const chart = build();
    orbitGroup.add(chart);
    // Place at orbit radius
    orbitGroup.position.x = radius;

    return { pivotGroup, orbitGroup, chart, radius, speed, tilt };
  };

  /* — SATELLITE 1: Mini 3D bar cluster (cyan) — */
  const sat1 = makeSatellite({
    radius: 6.5,
    speed: 0.18,
    tilt: { x: 0.0, z: 0.0 },
    build: () => {
      const g = new THREE.Group();
      const BARS = 6;
      const heights = [0.6, 1.0, 0.8, 1.5, 1.1, 1.8];
      for (let i = 0; i < BARS; i++) {
        const h = heights[i];
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.25, h, 0.25),
          new THREE.MeshStandardMaterial({
            color: 0xFFD56B,
            emissive: 0xFFD56B,
            emissiveIntensity: 0.6,
            metalness: 0.4, roughness: 0.35,
          })
        );
        bar.position.set((i - (BARS - 1) / 2) * 0.35, h / 2, 0);
        g.add(bar);
        const halo = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, h, 0.55),
          new THREE.MeshBasicMaterial({ color: 0xFFD56B, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        halo.position.copy(bar.position);
        g.add(halo);
      }
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1.4, 32),
        new THREE.MeshBasicMaterial({ color: 0xFFD56B, transparent: true, opacity: 0.08, side: THREE.DoubleSide })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = -0.02;
      g.add(disc);
      return g;
    },
  });

  /* — SATELLITE 2: Donut / segmented ring (magenta) — */
  const sat2 = makeSatellite({
    radius: 7.5,
    speed: -0.13,
    tilt: { x: 0.7, z: 0.3 },
    build: () => {
      const g = new THREE.Group();
      // Build 4 torus segments — warm gold gradient
      const segments = [
        { color: 0xFFD56B, arc: Math.PI * 0.9,  rot: 0 },
        { color: 0xFFB347, arc: Math.PI * 0.6,  rot: Math.PI * 0.9 + 0.05 },
        { color: 0xC8951F, arc: Math.PI * 0.35, rot: Math.PI * 1.5 + 0.1 },
        { color: 0xE97A5E, arc: Math.PI * 0.15, rot: Math.PI * 1.85 + 0.15 },
      ];
      for (const s of segments) {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(1.0, 0.18, 16, 32, s.arc),
          new THREE.MeshStandardMaterial({
            color: s.color, emissive: s.color, emissiveIntensity: 0.7,
            metalness: 0.4, roughness: 0.3,
          })
        );
        torus.rotation.z = s.rot;
        g.add(torus);
      }
      // Center label sphere
      const c = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
      );
      g.add(c);
      return g;
    },
  });

  /* — SATELLITE 3: Flowing line graph ribbon (emerald) — */
  const sat3 = makeSatellite({
    radius: 8.5,
    speed: 0.11,
    tilt: { x: -0.4, z: -0.6 },
    build: () => {
      const g = new THREE.Group();
      const segments = 100;
      const positions = new Float32Array(segments * 3);
      const baseY = new Float32Array(segments);
      for (let i = 0; i < segments; i++) {
        const x = -2.5 + (i / segments) * 5;
        positions[i * 3] = x;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = 0;
        baseY[i] = 0;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0xFFD56B, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      g.add(line);

      // Halo line
      const halo = new THREE.Line(geo.clone(), new THREE.LineBasicMaterial({
        color: 0xFFD56B, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      g.add(halo);

      // Area fill underneath (triangle strip)
      const areaPts = segments * 2;
      const areaPos = new Float32Array(areaPts * 3);
      const areaGeo = new THREE.BufferGeometry();
      areaGeo.setAttribute('position', new THREE.BufferAttribute(areaPos, 3));
      // build indices for a triangle strip
      const indices = [];
      for (let i = 0; i < segments - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
      areaGeo.setIndex(indices);
      const areaMat = new THREE.MeshBasicMaterial({
        color: 0xFFD56B, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false,
      });
      const area = new THREE.Mesh(areaGeo, areaMat);
      g.add(area);

      // Frame box
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(5.4, 2, 0.1)),
        new THREE.LineBasicMaterial({ color: 0xFFD56B, transparent: true, opacity: 0.3 })
      );
      g.add(frame);

      g.userData = { line, halo, area, areaGeo, geo, segments };
      return g;
    },
  });

  /* — SATELLITE 4: Scatter cluster on a holographic plane (violet) — */
  const sat4 = makeSatellite({
    radius: 9,
    speed: -0.09,
    tilt: { x: 0.4, z: -0.4 },
    build: () => {
      const g = new THREE.Group();
      const COUNT = 80;
      const pts = new Float32Array(COUNT * 3);
      const cols = new Float32Array(COUNT * 3);
      const scatterColors = [COL.gold, COL.amber, COL.cream, COL.coral];
      for (let i = 0; i < COUNT; i++) {
        pts[i * 3]     = (Math.random() - 0.5) * 3;
        pts[i * 3 + 1] = (Math.random() - 0.5) * 1.6;
        pts[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
        const c = scatterColors[Math.floor(Math.random() * scatterColors.length)];
        cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      pg.setAttribute('color',    new THREE.BufferAttribute(cols, 3));
      const pm = new THREE.PointsMaterial({
        size: 0.15, map: dotSprite, vertexColors: true,
        transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
      });
      g.add(new THREE.Points(pg, pm));

      // Holographic frame
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.PlaneGeometry(3.2, 1.8)),
        new THREE.LineBasicMaterial({ color: 0xFFB347, transparent: true, opacity: 0.6 })
      );
      g.add(frame);

      // Soft glow plane underneath
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 1.8),
        new THREE.MeshBasicMaterial({ color: 0xFFB347, transparent: true, opacity: 0.08, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      g.add(glow);

      return g;
    },
  });

  satellites.push(sat1, sat2, sat3, sat4);

  /* ================================================================
     E. DATA-FLOW LINES — connect core to each satellite
     Animated dashed effect via opacity wave per segment
     ================================================================ */
  const flowLines = [];
  for (const sat of satellites) {
    const points = [];
    const SEG = 32;
    for (let i = 0; i <= SEG; i++) {
      points.push(new THREE.Vector3(0, 0, 0)); // will be updated each frame
    }
    const positions = new Float32Array((SEG + 1) * 3);
    const colors    = new Float32Array((SEG + 1) * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    flowLines.push({ sat, line, geo, SEG });
  }

  /* ================================================================
     F. FLOATING KPI LABELS (sprites) — scattered, drifting
     ================================================================ */
  function makeLabel(text, color, fontSize = 56, weight = 700) {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    ctx.font = `${weight} ${fontSize}px Inter, sans-serif`;
    const w = Math.ceil(ctx.measureText(text).width) + 40;
    const h = fontSize + 40;
    c.width = w; c.height = h;
    ctx.font = `${weight} ${fontSize}px Inter, sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.fillText(text, 20, h / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85, depthWrite: false });
    const s = new THREE.Sprite(mat);
    s.scale.set((w / h) * 1.4, 1.4, 1);
    return s;
  }

  const labels = [
    { text: '$3.84M', color: '#FFD56B', x:  9,    y: 4.5,  z: -2,  phase: 0 },
    { text: '+24%',   color: '#FFE19E', x: -10,   y: 3.5,  z: -1,  phase: 1 },
    { text: '98%',    color: '#FFB347', x:  10,   y: -3.5, z: -2,  phase: 2 },
    { text: '4,182',  color: '#F5EFE3', x: -9,    y: -4,   z: -1,  phase: 3 },
    { text: 'AI',     color: '#E97A5E', x:  0,    y:  6.5, z: -4,  phase: 4 },
    { text: '↑',      color: '#FFD56B', x: -11,   y:  0,   z: -3,  phase: 5 },
  ];
  const labelMeshes = [];
  for (const l of labels) {
    const s = makeLabel(l.text, l.color);
    s.position.set(l.x, l.y, l.z);
    s.userData = { baseY: l.y, phase: l.phase };
    scene.add(s);
    labelMeshes.push(s);
  }

  /* ================================================================
     G. CURSOR SCAN — a hovering point that follows mouse
     ================================================================ */
  const scan = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
  );
  const scanHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xFFD56B, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  scene.add(scan);
  scene.add(scanHalo);

  /* ================================================================
     SCENE PRESETS — the indicator labels
     (Aesthetic only — visual stays similar, names change to feel alive)
     ================================================================ */
  const SCENES = [
    { name: 'Live revenue stream' },
    { name: 'Q1 anomaly detected' },
    { name: 'Forecasting Q2' },
    { name: 'AI insight running' },
  ];
  let currentScene = 0;
  const shapeNameEl = document.getElementById('shapeName');
  const shapeDots = document.querySelectorAll('.hero-shape-dots i');
  const updateShapeUI = () => {
    if (shapeNameEl) {
      shapeNameEl.style.opacity = '0';
      setTimeout(() => {
        shapeNameEl.textContent = SCENES[currentScene].name;
        shapeNameEl.style.opacity = '1';
      }, 240);
    }
    shapeDots.forEach((d, i) => d.classList.toggle('active', i === currentScene));
  };
  updateShapeUI();

  const cycleScene = () => {
    currentScene = (currentScene + 1) % SCENES.length;
    updateShapeUI();
  };
  let sceneTimer = setInterval(cycleScene, 5500);
  const shapeIndicator = document.getElementById('heroShape');
  if (shapeIndicator) {
    shapeIndicator.style.cursor = 'pointer';
    shapeIndicator.addEventListener('click', () => {
      clearInterval(sceneTimer); cycleScene(); sceneTimer = setInterval(cycleScene, 5500);
    });
  }

  /* ================================================================
     INTERACTION — mouse + scroll
     ================================================================ */
  let mouseTargetX = 0, mouseTargetY = 0;
  let mouseSmoothX = 0, mouseSmoothY = 0;
  const mouseNDC = new THREE.Vector2();
  const mouseWorld = new THREE.Vector3(99, 99, 0);
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1);

  const onMove = (clientX, clientY) => {
    mouseNDC.x = (clientX / window.innerWidth) * 2 - 1;
    mouseNDC.y = -(clientY / window.innerHeight) * 2 + 1;
    mouseTargetX = mouseNDC.x;
    mouseTargetY = mouseNDC.y;
    raycaster.setFromCamera(mouseNDC, camera);
    raycaster.ray.intersectPlane(plane, mouseWorld);
  };
  window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
  window.addEventListener('touchmove', (e) => {
    if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  /* ================================================================
     ANIMATION LOOP
     ================================================================ */
  const clock = new THREE.Clock();
  const tmpV = new THREE.Vector3();
  const satWorld = new THREE.Vector3();

  const animate = () => {
    const t = clock.getElapsedTime();

    /* === Core: pulse and rotate === */
    crystal.rotation.x = t * 0.3;
    crystal.rotation.y = t * 0.4;
    crystalWire.rotation.x = -t * 0.2;
    crystalWire.rotation.y = -t * 0.25;
    const pulse = 1 + Math.sin(t * 1.6) * 0.06;
    innerCore.scale.setScalar(pulse);
    crystal.scale.setScalar(1 + Math.sin(t * 1.4) * 0.04);
    for (let i = 0; i < halos.length; i++) {
      halos[i].scale.setScalar(1 + Math.sin(t * (0.8 + i * 0.3) + i) * (0.08 + i * 0.04));
    }

    /* === Light beams: opacity wave === */
    for (const b of beams) {
      b.mat.opacity = 0.05 + (Math.sin(t * b.speed + b.phase) + 1) * 0.12;
    }

    /* === Satellites: orbit === */
    for (let i = 0; i < satellites.length; i++) {
      const s = satellites[i];
      const angle = t * s.speed;
      s.orbitGroup.position.x = Math.cos(angle) * s.radius;
      s.orbitGroup.position.z = Math.sin(angle) * s.radius;
      // Chart self-rotation so it always faces center-ish
      s.chart.rotation.y = -angle + Math.PI / 2;
      // Bob slightly
      s.orbitGroup.position.y = Math.sin(t * 0.5 + i) * 0.4;
    }

    /* === Update line chart satellite animation === */
    const lineChart = sat3.chart;
    if (lineChart.userData && lineChart.userData.geo) {
      const arr = lineChart.userData.geo.attributes.position.array;
      const segments = lineChart.userData.segments;
      const areaArr = lineChart.userData.areaGeo.attributes.position.array;
      for (let i = 0; i < segments; i++) {
        const x = -2.5 + (i / segments) * 5;
        const y = Math.sin(x * 1.2 + t * 1.5) * 0.4 + Math.sin(x * 0.6 + t * 0.8) * 0.3;
        arr[i * 3 + 1] = y;
        // Area positions: top and bottom
        areaArr[(i * 2) * 3]     = x;
        areaArr[(i * 2) * 3 + 1] = y;
        areaArr[(i * 2) * 3 + 2] = 0;
        areaArr[(i * 2 + 1) * 3]     = x;
        areaArr[(i * 2 + 1) * 3 + 1] = -1;
        areaArr[(i * 2 + 1) * 3 + 2] = 0;
      }
      lineChart.userData.geo.attributes.position.needsUpdate = true;
      lineChart.userData.halo.geometry.attributes.position.array.set(arr);
      lineChart.userData.halo.geometry.attributes.position.needsUpdate = true;
      lineChart.userData.areaGeo.attributes.position.needsUpdate = true;
    }

    /* === Data flow lines: animated travel pulses === */
    for (let i = 0; i < flowLines.length; i++) {
      const fl = flowLines[i];
      const arr = fl.geo.attributes.position.array;
      const cols = fl.geo.attributes.color.array;
      // Get satellite world position
      fl.sat.orbitGroup.getWorldPosition(satWorld);
      const dx = satWorld.x, dy = satWorld.y, dz = satWorld.z;
      const SEG = fl.SEG;
      for (let j = 0; j <= SEG; j++) {
        const u = j / SEG;
        // Slight Bezier curve via offset perpendicular to line
        const px = dx * u;
        const py = dy * u + Math.sin(u * Math.PI) * 0.5;
        const pz = dz * u;
        arr[j * 3]     = px;
        arr[j * 3 + 1] = py;
        arr[j * 3 + 2] = pz;

        // Color: pulse a "data packet" travelling along
        const pulsePos = (t * 0.4 + i * 0.25) % 1;
        const dist = Math.abs(u - pulsePos);
        const intensity = Math.exp(-dist * dist * 40); // sharp gaussian
        const base = 0.18;
        // Base: dim gold rim → bright cream pulse on the packet
        const lerp = base + intensity * 0.85;
        cols[j * 3]     = COL.gold.r * (1 - lerp * 0.4) + COL.cream.r * lerp * 0.7;
        cols[j * 3 + 1] = COL.gold.g * (1 - lerp * 0.4) + COL.cream.g * lerp * 0.7;
        cols[j * 3 + 2] = COL.gold.b * (1 - lerp * 0.4) + COL.cream.b * lerp * 0.7;
      }
      fl.geo.attributes.position.needsUpdate = true;
      fl.geo.attributes.color.needsUpdate = true;
    }

    /* === Starfield: twinkle === */
    starMat.size = 0.5 + Math.sin(t * 0.4) * 0.05;
    stars.rotation.y = t * 0.005;

    /* === Nebula: drift === */
    nebulaGroup.rotation.z = t * 0.015;
    for (let i = 0; i < nebulaGroup.children.length; i++) {
      const n = nebulaGroup.children[i];
      n.material.opacity = 0.18 + Math.sin(t * 0.3 + i) * 0.12;
    }

    /* === KPI labels: drift + breathe === */
    for (let i = 0; i < labelMeshes.length; i++) {
      const m = labelMeshes[i];
      m.position.y = m.userData.baseY + Math.sin(t * 0.7 + m.userData.phase) * 0.3;
      m.material.opacity = 0.6 + Math.sin(t * 0.9 + m.userData.phase) * 0.25;
    }

    /* === Cursor scan === */
    scan.position.lerp(mouseWorld, 0.1);
    scan.scale.setScalar(1 + Math.sin(t * 4) * 0.2);
    scanHalo.position.copy(scan.position);
    scanHalo.scale.setScalar(1 + Math.sin(t * 2) * 0.3);

    /* === Camera: smoothed mouse parallax + scroll dolly === */
    mouseSmoothX += (mouseTargetX - mouseSmoothX) * 0.04;
    mouseSmoothY += (mouseTargetY - mouseSmoothY) * 0.04;
    const heroH = window.innerHeight;
    const scrollPct = Math.min(scrollY / heroH, 1);

    const targetZ = 18 + scrollPct * 12;
    camera.position.x = mouseSmoothX * 3;
    camera.position.y = 1.5 + mouseSmoothY * 1.8 - scrollPct * 2;
    camera.position.z = targetZ;
    camera.lookAt(0, mouseSmoothY * 0.5, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  animate();

  /* ============ Helper — soft circular sprite ============ */
  function makeRadialSprite() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0,   'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.7)');
    g.addColorStop(1,   'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

})();
