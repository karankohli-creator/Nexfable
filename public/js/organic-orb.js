/**
 * Holographic Chrome Globe — NexFable Dark Galaxy Theme
 * Pure Canvas 2D — no external dependencies
 * Renders on #hero-orb-canvas
 */
(function () {
  'use strict';

  const COLORS = {
    pink: '#FF3DA5',
    green: '#C6FF00',
    cyan: '#00E5FF',
    silver: '#C0C0C0',
    white: '#F5F5F5',
    bg: '#080808'
  };

  const canvas = document.getElementById('hero-orb-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, cx, cy, radius;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let angle = 0;
  let floatOffset = 0;
  let animId = null;
  let isVisible = true;

  // Geographic illuminated points (lat, lon in radians)
  const geoPoints = [
    { lat: 0.49, lon: 1.29, color: COLORS.pink },     // Delhi
    { lat: 0.90, lon: -0.07, color: COLORS.cyan },     // London
    { lat: 0.71, lon: -1.29, color: COLORS.green },    // New York
    { lat: -0.59, lon: 2.53, color: COLORS.pink },     // Sydney
    { lat: 0.62, lon: 2.18, color: COLORS.cyan },      // Tokyo
    { lat: 0.56, lon: 0.21, color: COLORS.green },     // Dubai
    { lat: -0.40, lon: -0.76, color: COLORS.pink },    // São Paulo
    { lat: 0.84, lon: -2.07, color: COLORS.cyan },     // San Francisco
    { lat: 0.02, lon: 0.64, color: COLORS.green },     // Nairobi
    { lat: 0.41, lon: 1.97, color: COLORS.pink },      // Shanghai
  ];

  // Connection pairs (indices into geoPoints)
  const connections = [
    [0, 1], [0, 5], [1, 2], [2, 7], [3, 4],
    [4, 9], [5, 8], [6, 2], [7, 4], [8, 0],
    [1, 5], [3, 8], [9, 0]
  ];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: 520, height: 520 };
    const size = Math.min(rect.width, rect.height, 520);
    W = size;
    H = size;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = H / 2;
    radius = W * 0.36;
  }

  // 3D → 2D projection with perspective
  function project(lat, lon, r) {
    const x3 = r * Math.cos(lat) * Math.sin(lon + angle);
    const y3 = r * Math.sin(lat);
    const z3 = r * Math.cos(lat) * Math.cos(lon + angle);
    const perspective = 600;
    const scale = perspective / (perspective + z3);
    return {
      x: cx + x3 * scale,
      y: cy - y3 * scale + Math.sin(floatOffset) * 4,
      z: z3,
      scale: scale
    };
  }

  // Draw latitude line (ellipse at given latitude)
  function drawLatLine(lat, opacity) {
    const steps = 72;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const lon = (i / steps) * Math.PI * 2;
      const p = project(lat, lon, radius);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(200, 220, 255, ${opacity * 0.15})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // Draw longitude line (great circle at given longitude)
  function drawLonLine(lon, opacity) {
    const steps = 72;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const lat = (i / steps) * Math.PI - Math.PI / 2;
      const p = project(lat, lon, radius);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(200, 220, 255, ${opacity * 0.12})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // Draw chrome sphere gradient
  function drawSphereGradient() {
    const floatY = Math.sin(floatOffset) * 4;

    // Main sphere body — dark glass with iridescent shimmer
    const grad = ctx.createRadialGradient(
      cx - radius * 0.3, cy - radius * 0.3 + floatY, radius * 0.05,
      cx, cy + floatY, radius
    );
    grad.addColorStop(0, 'rgba(100, 140, 180, 0.08)');
    grad.addColorStop(0.3, 'rgba(60, 80, 120, 0.05)');
    grad.addColorStop(0.7, 'rgba(30, 40, 60, 0.04)');
    grad.addColorStop(1, 'rgba(10, 10, 20, 0.02)');

    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Iridescent rim glow
    const rimAngle = angle * 0.5;
    const rimGrad = ctx.createLinearGradient(
      cx + Math.cos(rimAngle) * radius,
      cy + Math.sin(rimAngle) * radius + floatY,
      cx - Math.cos(rimAngle) * radius,
      cy - Math.sin(rimAngle) * radius + floatY
    );
    rimGrad.addColorStop(0, 'rgba(255, 61, 165, 0.12)');
    rimGrad.addColorStop(0.3, 'rgba(0, 229, 255, 0.08)');
    rimGrad.addColorStop(0.6, 'rgba(198, 255, 0, 0.06)');
    rimGrad.addColorStop(1, 'rgba(192, 192, 192, 0.04)');

    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Outer glow
    const outerGlow = ctx.createRadialGradient(
      cx, cy + floatY, radius * 0.9,
      cx, cy + floatY, radius * 1.3
    );
    outerGlow.addColorStop(0, 'rgba(0, 229, 255, 0.04)');
    outerGlow.addColorStop(0.5, 'rgba(255, 61, 165, 0.02)');
    outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = outerGlow;
    ctx.fill();
  }

  // Draw connection arc between two points
  function drawConnection(p1, p2, color) {
    if (p1.z < -radius * 0.3 && p2.z < -radius * 0.3) return; // Both behind

    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const bulge = dist * 0.15;
    const nx = -(p2.y - p1.y) / dist;
    const ny = (p2.x - p1.x) / dist;
    const cpx = midX + nx * bulge;
    const cpy = midY + ny * bulge;

    const alpha = Math.min(
      (p1.z + radius) / (2 * radius),
      (p2.z + radius) / (2 * radius)
    ) * 0.4;

    if (alpha < 0.02) return;

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.quadraticCurveTo(cpx, cpy, p2.x, p2.y);
    ctx.strokeStyle = color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Draw a glowing dot
  function drawGlowDot(x, y, z, color, baseSize) {
    const alpha = ((z + radius) / (2 * radius)) * 0.9 + 0.1;
    if (alpha < 0.05) return;

    const size = baseSize * (0.6 + alpha * 0.4);

    // Outer glow
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 4);
    glow.addColorStop(0, color.replace(')', `, ${alpha * 0.5})`).replace('rgb', 'rgba').replace('#', ''));
    glow.addColorStop(1, 'rgba(0,0,0,0)');

    // Convert hex to rgba for glow
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    const glowGrad = ctx.createRadialGradient(x, y, 0, x, y, size * 5);
    glowGrad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.6})`);
    glowGrad.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.15})`);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.beginPath();
    ctx.arc(x, y, size * 5, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // Core dot
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
    ctx.fill();

    // White center highlight
    ctx.beginPath();
    ctx.arc(x, y, size * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha * 0.8})`;
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw sphere gradient first
    drawSphereGradient();

    // Draw latitude lines
    for (let lat = -60; lat <= 60; lat += 30) {
      drawLatLine((lat * Math.PI) / 180, 1);
    }

    // Draw longitude lines
    for (let lon = 0; lon < 360; lon += 30) {
      drawLonLine((lon * Math.PI) / 180, 1);
    }

    // Project all geo points
    const projected = geoPoints.map((gp) => {
      const p = project(gp.lat, gp.lon, radius);
      return { ...p, color: gp.color };
    });

    // Draw connections (behind points)
    connections.forEach(([i, j]) => {
      const p1 = projected[i];
      const p2 = projected[j];
      const r = parseInt(p1.color.slice(1, 3), 16);
      const g = parseInt(p1.color.slice(3, 5), 16);
      const b = parseInt(p1.color.slice(5, 7), 16);
      drawConnection(p1, p2, `rgb(${r},${g},${b})`);
    });

    // Draw geo points (sorted by z for proper layering)
    const sorted = [...projected].sort((a, b) => a.z - b.z);
    sorted.forEach((p) => {
      drawGlowDot(p.x, p.y, p.z, p.color, 3);
    });

    // Specular highlight on sphere
    const floatY = Math.sin(floatOffset) * 4;
    const specGrad = ctx.createRadialGradient(
      cx - radius * 0.25, cy - radius * 0.3 + floatY, 0,
      cx - radius * 0.25, cy - radius * 0.3 + floatY, radius * 0.5
    );
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy + floatY, radius, 0, Math.PI * 2);
    ctx.fillStyle = specGrad;
    ctx.fill();
  }

  function animate(time) {
    if (!isVisible) {
      animId = requestAnimationFrame(animate);
      return;
    }

    angle += 0.003; // Slow rotation (~35s full rotation)
    floatOffset += 0.015; // Gentle float

    draw();
    animId = requestAnimationFrame(animate);
  }

  // Intersection Observer for performance
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.1 }
    );
    observer.observe(canvas);
  }

  // Init
  resize();
  animate(0);
  window.addEventListener('resize', resize);
})();
