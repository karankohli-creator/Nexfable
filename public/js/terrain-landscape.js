/**
 * Flowing Smoky Metallic Waves — Nex Fable
 * Replaces particle clutter with subtle, editorial dark-grey flowing satin light curves.
 * Respects prefers-reduced-motion.
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.id = 'smoky-waves-bg';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:0.55;';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  let phase = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawWave(yBase, amp, freq, speedOffset, strokeStyle, lineWidth) {
    ctx.beginPath();
    const step = Math.max(24, Math.floor(W / 28));
    for (let x = 0; x <= W + step; x += step) {
      const y = yBase +
        Math.sin(x * freq + phase + speedOffset) * amp +
        Math.cos(x * freq * 0.5 - phase * 0.6 + speedOffset) * (amp * 0.45);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);

    // Subtle metallic silk curves
    drawWave(H * 0.22, 34, 0.0022, 0.0, 'rgba(209, 213, 219, 0.055)', 1.4);
    drawWave(H * 0.25, 42, 0.0018, 1.2, 'rgba(156, 163, 175, 0.04)', 1.0);
    drawWave(H * 0.58, 48, 0.0016, 2.4, 'rgba(209, 213, 219, 0.045)', 1.2);
    drawWave(H * 0.82, 30, 0.0024, 3.6, 'rgba(148, 163, 184, 0.04)', 1.0);
  }

  function loop() {
    phase += 0.0045;
    render();
    requestAnimationFrame(loop);
  }

  resize();
  render();
  if (!prefersReducedMotion) {
    requestAnimationFrame(loop);
  }
  window.addEventListener('resize', () => {
    resize();
    render();
  });
})();
