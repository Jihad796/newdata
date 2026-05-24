/* ================================================================
   LUMEN — Marketing site interactions
   ================================================================ */

(() => {
  'use strict';

  /* ============================================================
     CUSTOM CURSOR
     ============================================================ */
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });

  const animateRing = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(animateRing);
  };
  animateRing();

  document.querySelectorAll('a, button, .btn, .pillar-card, .feature, .price-card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });

  /* ============================================================
     NAV SCROLL STATE
     ============================================================ */
  const nav = document.getElementById('nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 30);
    lastY = y;
  }, { passive: true });

  /* ============================================================
     SCROLL REVEAL (IntersectionObserver)
     ============================================================ */
  const revealEls = document.querySelectorAll('.reveal, .section-head, .pillar-card, .feature, .price-card, .step, .stat, .testimonial-card, .demo-window');
  revealEls.forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ============================================================
     TILT / PARALLAX HOVER (for cards)
     ============================================================ */
  document.querySelectorAll('[data-tilt]').forEach(card => {
    let raf;
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const tiltX = (y - 0.5) * -8;
      const tiltY = (x - 0.5) * 8;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ============================================================
     COUNTER ANIMATIONS
     ============================================================ */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const dur = 1800;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = (target * eased).toFixed(decimals);
          el.textContent = val + suffix;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  /* ============================================================
     TYPEWRITER DEMO
     ============================================================ */
  const askText = document.getElementById('askText');
  const askResult = document.getElementById('askResult');
  const questions = [
    'Show me Q1 revenue by region and forecast the next 30 days',
    'Which products had the biggest revenue drop last month?',
    'What drove the spike in EMEA signups last week?',
  ];
  let qIndex = 0;

  const typeQuestion = (text) => {
    return new Promise(resolve => {
      askText.textContent = '';
      let i = 0;
      const tick = () => {
        if (i < text.length) {
          askText.textContent += text.charAt(i);
          i++;
          setTimeout(tick, 35 + Math.random() * 30);
        } else {
          resolve();
        }
      };
      tick();
    });
  };

  const eraseQuestion = () => {
    return new Promise(resolve => {
      let len = askText.textContent.length;
      const tick = () => {
        if (len > 0) {
          askText.textContent = askText.textContent.slice(0, -1);
          len--;
          setTimeout(tick, 18);
        } else {
          resolve();
        }
      };
      tick();
    });
  };

  const runDemoLoop = async () => {
    await typeQuestion(questions[qIndex]);
    await new Promise(r => setTimeout(r, 600));
    askResult.classList.add('show');
    await new Promise(r => setTimeout(r, 5500));
    askResult.classList.remove('show');
    await new Promise(r => setTimeout(r, 600));
    await eraseQuestion();
    qIndex = (qIndex + 1) % questions.length;
    runDemoLoop();
  };

  // start demo when section visible
  const demoSection = document.querySelector('.demo');
  if (demoSection) {
    const demoObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        runDemoLoop();
        demoObs.disconnect();
      }
    }, { threshold: 0.3 });
    demoObs.observe(demoSection);
  }

  /* ============================================================
     THREE.JS — HERO SCENE
     Floating particles + central glowing orb
     ============================================================ */
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not loaded');
    return;
  }

  const initHeroScene = () => {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    /* ============ Glowing central orb ============ */
    const orbGeo = new THREE.SphereGeometry(0.45, 48, 48);
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0xFFD56B,
      transparent: true,
      opacity: 0.9,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    scene.add(orb);

    /* halo glow */
    const haloGeo = new THREE.SphereGeometry(0.9, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xFFD56B,
      transparent: true,
      opacity: 0.15,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    scene.add(halo);

    const halo2Geo = new THREE.SphereGeometry(1.6, 32, 32);
    const halo2Mat = new THREE.MeshBasicMaterial({
      color: 0xFFD56B,
      transparent: true,
      opacity: 0.05,
    });
    const halo2 = new THREE.Mesh(halo2Geo, halo2Mat);
    scene.add(halo2);

    /* ============ Particle field (point cloud forming a sphere) ============ */
    const PARTICLES = 2800;
    const positions = new Float32Array(PARTICLES * 3);
    const speeds = new Float32Array(PARTICLES);
    const sizes = new Float32Array(PARTICLES);
    const colors = new Float32Array(PARTICLES * 3);

    const palette = [
      [1.0, 0.836, 0.42],  // beam
      [0.24, 0.85, 0.84],  // cyan
      [0.61, 0.42, 1.0],   // violet
      [0.97, 0.97, 0.99],  // photon
    ];

    for (let i = 0; i < PARTICLES; i++) {
      // distribute on sphere shell with some thickness
      const r = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      speeds[i] = 0.1 + Math.random() * 0.6;
      sizes[i] = 0.02 + Math.random() * 0.06;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3]     = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    /* circular sprite texture for round particles */
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64; spriteCanvas.height = 64;
    const ctx = spriteCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const sprite = new THREE.CanvasTexture(spriteCanvas);

    const pMat = new THREE.PointsMaterial({
      size: 0.07,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    /* ============ Wireframe ring (subtle) ============ */
    const ringGeo = new THREE.TorusGeometry(3, 0.005, 8, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xFFD56B, transparent: true, opacity: 0.2 });
    const torus = new THREE.Mesh(ringGeo, ringMat);
    torus.rotation.x = Math.PI / 2.3;
    scene.add(torus);

    const ring2 = torus.clone();
    ring2.rotation.x = Math.PI / 1.7;
    ring2.rotation.z = 0.4;
    ring2.scale.setScalar(1.2);
    scene.add(ring2);

    /* ============ Mouse parallax ============ */
    let pointerX = 0, pointerY = 0;
    window.addEventListener('mousemove', (e) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    });

    /* ============ Scroll parallax ============ */
    let scrollY = 0;
    window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

    /* ============ Resize ============ */
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    /* ============ Animate ============ */
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      const positions = pGeo.attributes.position.array;

      // gentle rotation of particle field
      points.rotation.y = t * 0.05;
      points.rotation.x = Math.sin(t * 0.1) * 0.1;

      // breathing particle positions
      for (let i = 0; i < PARTICLES; i++) {
        const idx = i * 3;
        const original = Math.sqrt(positions[idx] ** 2 + positions[idx + 1] ** 2 + positions[idx + 2] ** 2);
        const wave = 1 + Math.sin(t * speeds[i] + i) * 0.015;
        positions[idx]     *= wave;
        positions[idx + 1] *= wave;
        positions[idx + 2] *= wave;
        // soft normalize to keep them from drifting
        const newR = Math.sqrt(positions[idx] ** 2 + positions[idx + 1] ** 2 + positions[idx + 2] ** 2);
        const correction = (original * 0.98 + newR * 0.02) / newR;
        positions[idx]     *= correction;
        positions[idx + 1] *= correction;
        positions[idx + 2] *= correction;
      }
      pGeo.attributes.position.needsUpdate = true;

      // orb pulse
      const pulse = 1 + Math.sin(t * 1.5) * 0.06;
      orb.scale.setScalar(pulse);
      halo.scale.setScalar(1 + Math.sin(t * 1.1) * 0.1);
      halo2.scale.setScalar(1 + Math.sin(t * 0.7) * 0.15);

      // rings counter-rotate
      torus.rotation.z = t * 0.1;
      ring2.rotation.z = -t * 0.08;

      // camera parallax (mouse + scroll)
      const targetX = pointerX * 0.6;
      const targetY = pointerY * 0.4 + scrollY * 0.002;
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();
  };

  initHeroScene();

  /* ============================================================
     THREE.JS — CTA SCENE
     Drifting particles for the closing CTA
     ============================================================ */
  const initCtaScene = () => {
    const canvas = document.getElementById('ctaCanvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const resize = () => {
      const w = canvas.parentElement.clientWidth;
      const h = canvas.parentElement.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const PCOUNT = 1400;
    const pos = new Float32Array(PCOUNT * 3);
    const col = new Float32Array(PCOUNT * 3);
    for (let i = 0; i < PCOUNT; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12;
      const cyan = Math.random() > 0.6;
      col[i * 3]     = cyan ? 0.24 : 1.0;
      col[i * 3 + 1] = cyan ? 0.85 : 0.836;
      col[i * 3 + 2] = cyan ? 0.84 : 0.42;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64; spriteCanvas.height = 64;
    const ctx = spriteCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const sprite = new THREE.CanvasTexture(spriteCanvas);

    const mat = new THREE.PointsMaterial({
      size: 0.08,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.03;
      points.rotation.x = Math.sin(t * 0.1) * 0.05;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();
  };

  initCtaScene();

  /* ============================================================
     SMOOTH SCROLL FOR ANCHOR LINKS
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* ============================================================
     SUBTLE PARALLAX ON HERO CONTENT
     ============================================================ */
  const heroContent = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (heroContent && y < window.innerHeight) {
      heroContent.style.transform = `translateY(${y * 0.25}px)`;
      heroContent.style.opacity = Math.max(1 - y / (window.innerHeight * 0.8), 0);
    }
  }, { passive: true });

})();
