/**
 * Galaxy Star Field Background — NexFable Dark Galaxy Theme
 * Creates a fixed full-viewport canvas with twinkling stars and subtle parallax
 * Auto-creates its own canvas element
 */
(function () {
  'use strict';

  // Create the star canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'galaxy-star-field';
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let W, H;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;
  let animId = null;

  const STAR_COUNT = 180;
  const stars = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initStars() {
    stars.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() * 1.5 + 0.3,
        baseOpacity: Math.random() * 0.5 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleOffset: Math.random() * Math.PI * 2,
        parallaxFactor: Math.random() * 2 + 0.5,
        // Some stars have a subtle color tint
        color: Math.random() > 0.85
          ? (Math.random() > 0.5 ? '200, 220, 255' : '255, 230, 200')
          : '255, 255, 255'
      });
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, W, H);

    // Smooth mouse follow
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    const centerX = W / 2;
    const centerY = H / 2;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];

      // Twinkle
      const twinkle = Math.sin(time * s.twinkleSpeed + s.twinkleOffset);
      const opacity = s.baseOpacity + twinkle * 0.25;
      if (opacity < 0.05) continue;

      // Parallax offset based on mouse
      const px = ((mouseX - centerX) / centerX) * s.parallaxFactor;
      const py = ((mouseY - centerY) / centerY) * s.parallaxFactor;

      const x = s.x + px;
      const y = s.y + py;

      // Draw star
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.color}, ${Math.max(0, Math.min(1, opacity))})`;
      ctx.fill();

      // Subtle glow for larger stars
      if (s.size > 1.2) {
        ctx.beginPath();
        ctx.arc(x, y, s.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${opacity * 0.08})`;
        ctx.fill();
      }
    }

    animId = requestAnimationFrame(draw);
  }

  // Mouse tracking for parallax
  document.addEventListener('mousemove', (e) => {
    targetMouseX = e.clientX;
    targetMouseY = e.clientY;
  }, { passive: true });

  // Init
  resize();
  initStars();
  draw(0);

  window.addEventListener('resize', () => {
    resize();
    initStars();
  });
})();
