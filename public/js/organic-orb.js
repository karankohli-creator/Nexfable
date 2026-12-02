/**
 * 3D Holographic Glass Globe Sculpture — Nex Fable
 * Translucent glass sphere with iridescent cyan, teal, violet, silver & warm-amber
 * reflections, illuminated geographical contours, and soft environmental lighting.
 * Pure Canvas 2D — zero external dependencies, with reduced-motion support.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('hero-orb-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 520, H = 520, cx = 260, cy = 260, radius = 190;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let angle = 0.4;
  let floatPhase = 0;
  let shimmerPhase = 0;
  let isVisible = true;

  // Approximate continental outlines (lat, lon in degrees) for rich visible geography
  const continents = [
    // North America
    [[58,-135],[62,-110],[55,-80],[45,-65],[30,-81],[25,-97],[18,-95],[10,-84],[22,-106],[33,-117],[48,-124],[58,-135]],
    // South America
    [[10,-75],[10,-62],[0,-50],[-12,-38],[-23,-43],[-35,-58],[-52,-68],[-42,-74],[-18,-71],[-5,-81],[10,-75]],
    // Europe
    [[36,-9],[44,-9],[48,-4],[55,8],[60,5],[68,18],[65,30],[54,28],[46,30],[40,24],[38,14],[42,3],[36,-9]],
    // Africa
    [[35,-6],[37,10],[32,32],[15,41],[10,51],[-5,40],[-25,33],[-34,18],[-20,13],[-5,9],[5,-8],[15,-17],[28,-13],[35,-6]],
    // Asia
    [[42,28],[55,40],[68,65],[70,115],[62,160],[45,142],[35,129],[22,114],[10,105],[2,103],[12,80],[22,68],[28,48],[35,36],[42,28]],
    // Australia
    [[-12,130],[-14,142],[-25,153],[-38,146],[-35,135],[-32,115],[-20,118],[-12,130]]
  ];

  // Illuminated hub cities (lat, lon in degrees, color)
  const hubs = [
    { lat: 28.6, lon: 77.2, color: '#FBBF24' },   // New Delhi (warm gold)
    { lat: 51.5, lon: -0.1, color: '#00E5FF' },   // London (cyan)
    { lat: 40.7, lon: -74.0, color: '#A855F7' },  // New York (violet)
    { lat: 25.2, lon: 55.3, color: '#FBBF24' },   // Dubai (warm gold)
    { lat: 35.7, lon: 139.7, color: '#14B8A6' },  // Tokyo (teal)
    { lat: 1.35, lon: 103.8, color: '#00E5FF' },  // Singapore (cyan)
    { lat: -33.8, lon: 151.2, color: '#FF3DA5' }, // Sydney (pink)
    { lat: 37.7, lon: -122.4, color: '#14B8A6' }, // San Francisco (teal)
    { lat: -23.5, lon: -46.6, color: '#FBBF24' }, // Sao Paulo (warm gold)
    { lat: 52.5, lon: 13.4, color: '#E2E8F0' }    // Berlin (silver)
  ];

  const arcs = [
    [0, 1], [0, 3], [0, 5], [1, 2], [2, 7],
    [3, 9], [4, 5], [5, 6], [7, 4], [1, 8]
  ];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const parent = canvas.parentElement;
    const maxW = parent ? parent.clientWidth : 520;
    const size = Math.max(280, Math.min(maxW, 520));
    W = size;
    H = size;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = H / 2;
    radius = W * 0.37;
  }

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  function project(latDeg, lonDeg, r, tilt) {
    const lat = degToRad(latDeg);
    const lon = degToRad(lonDeg) + angle;
    const cosLat = Math.cos(lat);
    const x0 = r * cosLat * Math.sin(lon);
    const y0 = r * Math.sin(lat);
    const z0 = r * cosLat * Math.cos(lon);

    // Slight axial tilt (~15 deg) for natural 3D depth
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const y3 = y0 * cosT - z0 * sinT;
    const z3 = y0 * sinT + z0 * cosT;

    const perspective = 680;
    const scale = perspective / (perspective - z3 * 0.45);
    const floatY = prefersReducedMotion ? 0 : Math.sin(floatPhase) * 6;

    return {
      x: cx + x0 * scale,
      y: cy - y3 * scale + floatY,
      z: z3,
      scale: scale
    };
  }

  function drawEnvironmentGlow(floatY) {
    // Soft ambient backdrop halo separating globe from smoky grey background
    const halo = ctx.createRadialGradient(
      cx, cy + floatY, radius * 0.35,
      cx, cy + floatY, radius * 1.48
    );
    halo.addColorStop(0, 'rgba(45, 212, 191, 0.16)');
    halo.addColorStop(0.38, 'rgba(139, 92, 246, 0.11)');
    halo.addColorStop(0.68, 'rgba(251, 191, 36, 0.06)');
    halo.addColorStop(1, 'rgba(20, 21, 24, 0)');

    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius * 1.48, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    // Soft warm-amber floor reflection beneath the glass sculpture
    const floorGlow = ctx.createRadialGradient(
      cx, cy + radius * 1.06, 4,
      cx, cy + radius * 1.06, radius * 0.95
    );
    floorGlow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
    floorGlow.addColorStop(0.45, 'rgba(0, 229, 255, 0.08)');
    floorGlow.addColorStop(1, 'rgba(20, 21, 24, 0)');

    ctx.save();
    ctx.translate(cx, cy + radius * 1.06);
    ctx.scale(1.2, 0.26);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
    ctx.fillStyle = floorGlow;
    ctx.fill();
    ctx.restore();
  }

  function drawGlassBody(floatY) {
    // Translucent smoked-glass core with subtle cyan/violet/silver depth
    const bodyGrad = ctx.createRadialGradient(
      cx - radius * 0.32, cy - radius * 0.32 + floatY, radius * 0.08,
      cx + radius * 0.12, cy + radius * 0.12 + floatY, radius * 1.05
    );
    bodyGrad.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
    bodyGrad.addColorStop(0.28, 'rgba(56, 189, 248, 0.12)');
    bodyGrad.addColorStop(0.58, 'rgba(30, 34, 42, 0.55)');
    bodyGrad.addColorStop(0.86, 'rgba(139, 92, 246, 0.16)');
    bodyGrad.addColorStop(1, 'rgba(226, 232, 240, 0.26)');

    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
  }

  function drawGraticule(tilt) {
    // Latitude rings
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      for (let lon = 0; lon <= 360; lon += 6) {
        const p = project(lat, lon, radius * 0.99, tilt);
        if (lon === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = lat === 0 ? 'rgba(226, 232, 240, 0.24)' : 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = lat === 0 ? 1 : 0.65;
      ctx.stroke();
    }

    // Longitude meridians
    for (let lon = 0; lon < 360; lon += 30) {
      ctx.beginPath();
      for (let lat = -90; lat <= 90; lat += 6) {
        const p = project(lat, lon, radius * 0.99, tilt);
        if (lat === -90) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
  }

  function drawContinents(tilt) {
    continents.forEach((poly) => {
      const pts = poly.map(([lat, lon]) => project(lat, lon, radius * 0.995, tilt));

      // Draw back-hemisphere segments softly, front-hemisphere segments brightly in warm gold/cyan
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const avgZ = (a.z + b.z) * 0.5;
        const frontFactor = Math.max(0, Math.min(1, (avgZ + radius * 0.25) / (radius * 1.15)));

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);

        if (avgZ > 0) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${0.35 + frontFactor * 0.58})`;
          ctx.lineWidth = 1.65;
          ctx.shadowColor = 'rgba(251, 191, 36, 0.55)';
          ctx.shadowBlur = 6;
        } else {
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.12 + frontFactor * 0.18})`;
          ctx.lineWidth = 0.85;
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    });
  }

  function drawArcsAndHubs(tilt) {
    const projected = hubs.map((h) => ({
      ...project(h.lat, h.lon, radius * 1.005, tilt),
      color: h.color
    }));

    // Connection arcs
    arcs.forEach(([i, j]) => {
      const p1 = projected[i];
      const p2 = projected[j];
      if (p1.z < -radius * 0.2 && p2.z < -radius * 0.2) return;

      const midX = (p1.x + p2.x) * 0.5;
      const midY = (p1.y + p2.y) * 0.5;
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const nx = -(p2.y - p1.y) / dist;
      const ny = (p2.x - p1.x) / dist;
      const cpx = midX + nx * dist * 0.18;
      const cpy = midY + ny * dist * 0.18;

      const vis = Math.max(0.12, Math.min(0.75, ((p1.z + p2.z) * 0.5 + radius) / (2 * radius)));
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(cpx, cpy, p2.x, p2.y);
      ctx.strokeStyle = `rgba(56, 189, 248, ${vis * 0.65})`;
      ctx.lineWidth = 1.05;
      ctx.stroke();
    });

    // Illuminated hubs sorted back-to-front
    [...projected].sort((a, b) => a.z - b.z).forEach((p) => {
      const depth = Math.max(0.15, (p.z + radius) / (2 * radius));
      const size = 2.6 + depth * 2.2;

      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 4.2);
      glow.addColorStop(0, p.color);
      glow.addColorStop(0.35, hexToRgba(p.color, depth * 0.45));
      glow.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 4.2, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 0.75, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    });
  }

  function drawChromeRimAndReflections(floatY) {
    // Rotating iridescent rim reflection (cyan -> teal -> violet -> silver -> warm yellow)
    const rimGrad = ctx.createLinearGradient(
      cx + Math.cos(shimmerPhase) * radius,
      cy + Math.sin(shimmerPhase) * radius + floatY,
      cx - Math.cos(shimmerPhase) * radius,
      cy - Math.sin(shimmerPhase) * radius + floatY
    );
    rimGrad.addColorStop(0, 'rgba(226, 232, 240, 0.85)');
    rimGrad.addColorStop(0.25, 'rgba(0, 229, 255, 0.68)');
    rimGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.55)');
    rimGrad.addColorStop(0.75, 'rgba(251, 191, 36, 0.65)');
    rimGrad.addColorStop(1, 'rgba(20, 184, 166, 0.75)');

    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Inner metallic bevel
    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius - 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Top-left glass specular highlight crescent
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius - 3, 0, Math.PI * 2);
    ctx.clip();

    const spec = ctx.createRadialGradient(
      cx - radius * 0.42, cy - radius * 0.45 + floatY, radius * 0.02,
      cx - radius * 0.35, cy - radius * 0.38 + floatY, radius * 0.65
    );
    spec.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    spec.addColorStop(0.35, 'rgba(226, 232, 240, 0.14)');
    spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spec;
    ctx.fillRect(cx - radius, cy - radius + floatY, radius * 2, radius * 2);
    ctx.restore();
  }

  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function renderFrame() {
    ctx.clearRect(0, 0, W, H);
    const floatY = prefersReducedMotion ? 0 : Math.sin(floatPhase) * 6;
    const tilt = 0.24;

    drawEnvironmentGlow(floatY);
    drawGlassBody(floatY);
    drawGraticule(tilt);
    drawContinents(tilt);
    drawArcsAndHubs(tilt);
    drawChromeRimAndReflections(floatY);
  }

  function animate() {
    if (isVisible) {
      angle += 0.0024;
      floatPhase += 0.018;
      shimmerPhase += 0.007;
      renderFrame();
    }
    if (!prefersReducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => { isVisible = entries[0].isIntersecting; },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
  }

  resize();
  renderFrame();
  if (!prefersReducedMotion) {
    requestAnimationFrame(animate);
  }
  window.addEventListener('resize', () => {
    resize();
    renderFrame();
  });
})();
