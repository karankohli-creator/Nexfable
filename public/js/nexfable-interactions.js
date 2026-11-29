/**
 * NexFable Interactions — Dark Galaxy Theme
 * Service dial, progressive text, FAQ accordion, contact form, mobile nav
 */
(function () {
  'use strict';

  /* ─── Service Dial ─── */
  const dialNodes = document.querySelectorAll('.dial-node');
  const serviceCards = document.querySelectorAll('.service-card-item');
  const coreNumber = document.querySelector('.core-number');
  const coreLabel = document.querySelector('.core-label');
  const labels = ['Paid Social', 'Content', 'Web Dev', 'SEO & Leads'];
  let activeIndex = 0;
  let autoRotateTimer = null;

  function activateService(index) {
    activeIndex = index;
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
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      resetAutoRotate();
    });
  });

  // Scroll-sync: highlight the dial node corresponding to the visible service card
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
      { rootMargin: '-35% 0px -35% 0px', threshold: 0.1 }
    );
    serviceCards.forEach((card) => cardObserver.observe(card));
  }

  function autoRotate() {
    activateService((activeIndex + 1) % 4);
  }

  function resetAutoRotate() {
    clearInterval(autoRotateTimer);
    autoRotateTimer = setInterval(autoRotate, 5000);
  }

  if (dialNodes.length > 0) {
    resetAutoRotate();
  }

  /* ─── Progressive Highlight Pills ─── */
  const pills = document.querySelectorAll('.highlight-pill');
  if (pills.length > 0) {
    let pillIndex = 0;
    const pillObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animatePills();
            pillObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    const pillSection = document.querySelector('.progressive-text-section');
    if (pillSection) pillObserver.observe(pillSection);

    function animatePills() {
      pills.forEach((pill, i) => {
        setTimeout(() => {
          pill.classList.add('lit');
        }, i * 180);
      });
    }
  }

  /* ─── FAQ Accordion ─── */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
        openItem.querySelector('.icon').textContent = '+';
      });

      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        trigger.querySelector('.icon').textContent = '−';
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

      // Honeypot check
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
          submitBtn.innerHTML = '✓ Inquiry Received';
          submitBtn.style.background = '#C6FF00';
          submitBtn.style.color = '#080808';
          contactForm.reset();
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.style.color = '';
            submitBtn.disabled = false;
          }, 4000);
        } else {
          submitBtn.innerHTML = result.error || 'Error — please try again';
          submitBtn.style.background = '#ff4444';
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
          }, 3000);
        }
      } catch (err) {
        submitBtn.innerHTML = 'Network error — please retry';
        submitBtn.style.background = '#ff4444';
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

    // Close on link click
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
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY > 60) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
      lastScroll = scrollY;
    }, { passive: true });
  }

  /* ─── Smooth Scroll to Anchors ─── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ─── Card Hover Tilt Effect ─── */
  document.querySelectorAll('.audience-card, .service-card-item').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-2px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

})();
