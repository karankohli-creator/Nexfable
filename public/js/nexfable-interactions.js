/**
 * Nex Fable Interactions — Dark-Grey Editorial Theme
 * - Services section scroll-sync & dial clicks (all 4 services always visible)
 * - Strategic Direction continuous sequential glow (1-1.5s per item, hover pause/resume)
 * - Scroll reveal animations
 * - FAQ accordion, contact form handler, mobile nav, glass nav scroll
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── Service Dial & Scroll Sync ─── */
  const dialNodes = document.querySelectorAll('.dial-node');
  const serviceCards = document.querySelectorAll('.service-card-item');
  const coreNumber = document.querySelector('.core-number');
  const coreLabel = document.querySelector('.core-label');
  const labels = ['Paid Social', 'Content', 'Web Dev', 'SEO & Leads'];

  function activateService(index) {
    dialNodes.forEach((n, i) => {
      n.classList.toggle('active', i === index);
      n.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
    serviceCards.forEach((c, i) => {
      c.classList.toggle('active', i === index);
    });
    if (coreNumber) coreNumber.textContent = String(index + 1).padStart(2, '0');
    if (coreLabel) coreLabel.textContent = labels[index] || '';
  }

  dialNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const idx = parseInt(node.dataset.index, 10);
      activateService(idx);
      const targetCard = serviceCards[idx];
      if (targetCard) {
        targetCard.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center'
        });
      }
    });
  });

  if (serviceCards.length > 0 && 'IntersectionObserver' in window) {
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.dataset.index, 10);
            if (!Number.isNaN(idx)) {
              activateService(idx);
            }
          }
        });
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: 0.1 }
    );
    serviceCards.forEach((card) => cardObserver.observe(card));
  }

  /* ─── Strategic Direction: Continuous Sequential Glow Animation ─── */
  const pills = Array.from(document.querySelectorAll('.highlight-pill'));
  const pillSection = document.querySelector('.progressive-text-section');

  if (pills.length > 0 && pillSection) {
    let currentIndex = 0;
    let seqTimer = null;
    let isHovered = false;
    let inViewport = false;

    function setActivePill(index) {
      pills.forEach((pill, i) => {
        pill.classList.toggle('lit', i === index);
      });
    }

    function stepSequence() {
      if (isHovered || !inViewport) return;
      setActivePill(currentIndex);
      currentIndex = (currentIndex + 1) % pills.length;
    }

    function startSequence() {
      if (prefersReducedMotion) {
        setActivePill(0);
        return;
      }
      if (seqTimer) return;
      stepSequence();
      seqTimer = setInterval(stepSequence, 1250);
    }

    function stopSequence() {
      if (seqTimer) {
        clearInterval(seqTimer);
        seqTimer = null;
      }
    }

    // Hover temporarily highlights hovered item, resumes seamlessly on mouseleave
    pills.forEach((pill, idx) => {
      pill.addEventListener('mouseenter', () => {
        isHovered = true;
        setActivePill(idx);
        currentIndex = (idx + 1) % pills.length;
      });
      pill.addEventListener('mouseleave', () => {
        isHovered = false;
      });
    });

    if ('IntersectionObserver' in window) {
      const seqObserver = new IntersectionObserver(
        (entries) => {
          inViewport = entries[0].isIntersecting;
          if (inViewport) {
            startSequence();
          } else {
            stopSequence();
          }
        },
        { threshold: 0.2 }
      );
      seqObserver.observe(pillSection);
    } else {
      inViewport = true;
      startSequence();
    }
  }

  /* ─── Purposeful Scroll Reveals (with subtle stagger) ─── */
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (revealEls.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
              entry.target.style.transitionDelay = `${Math.min(idx * 55, 220)}ms`;
              entry.target.classList.add('revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ─── Subtle Parallax on Floating Holographic Accents ─── */
  const holoAccents = document.querySelectorAll('.holo-accent-float');
  if (holoAccents.length > 0 && !prefersReducedMotion) {
    window.addEventListener('scroll', () => {
      const sy = window.scrollY;
      holoAccents.forEach((el, i) => {
        const speed = i % 2 === 0 ? 0.035 : -0.025;
        el.style.marginTop = `${Math.round(sy * speed)}px`;
      });
    }, { passive: true });
  }

  /* ─── FAQ Accordion ─── */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
        openItem.querySelector('.icon').textContent = '+';
      });

      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        trigger.querySelector('.icon').textContent = '\u2212';
      }
    });
  });

  /* ─── Contact Form Handler ─── */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const data = Object.fromEntries(formData.entries());
      if (data.website_url_hp) return;

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Submitting...';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const result = await res.json();

        if (result.success) {
          submitBtn.innerHTML = 'Inquiry Received';
          submitBtn.style.background = '#C6FF00';
          submitBtn.style.color = '#121316';
          contactForm.reset();
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.style.color = '';
            submitBtn.disabled = false;
          }, 4000);
        } else {
          submitBtn.innerHTML = result.error || 'Error — please try again';
          submitBtn.style.background = '#ef4444';
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
          }, 3000);
        }
      } catch (err) {
        submitBtn.innerHTML = 'Network error — please retry';
        submitBtn.style.background = '#ef4444';
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 3000);
      }
    });
  }

  /* ─── Mobile Navigation Toggle ─── */
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const nav = document.querySelector('.nf-nav');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.classList.toggle('open', isOpen);
      mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ─── Nav Glassmorphic Effect on Scroll ─── */
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
  }

  /* ─── Smooth Scroll to Anchors ─── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      }
    });
  });
})();
