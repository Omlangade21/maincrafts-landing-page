/* =============================================
   MainCrafts Technology — script.js
   ============================================= */

// ── Custom cursor ─────────────────────────────
(function initCursor() {
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  
  if (!cursorDot || !cursorRing) return;
  
  // Hide on touch devices
  if ('ontouchstart' in window) {
    cursorDot.style.display = 'none';
    cursorRing.style.display = 'none';
    return;
  }
  
  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
  });
  
  function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
    
    requestAnimationFrame(animateRing);
  }
  animateRing();
  
  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorRing.style.opacity = '0';
  });
  
  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = '0.85';
    cursorRing.style.opacity = '0.65';
  });
})();

// ── Particle canvas ───────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let particles = [];
  const particleCount = 60;
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  resize();
  window.addEventListener('resize', resize);
  
  class Particle {
    constructor() {
      this.reset();
    }
    
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.5 + 0.2;
    }
    
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124, 58, 237, ${this.opacity})`;
      ctx.fill();
    }
  }
  
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    
    // Draw connections
    particles.forEach((p1, i) => {
      particles.slice(i + 1).forEach(p2 => {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(124, 58, 237, ${0.1 * (1 - dist / 120)})`;
          ctx.stroke();
        }
      });
    });
    
    requestAnimationFrame(animate);
  }
  
  animate();
})();

// ── Navbar scroll effect ──────────────────────
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// ── Dark mode toggle ─────────────────────────
(function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  const root = document.documentElement;
  const saved = localStorage.getItem('mc-theme');

  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initial = saved || (prefersLight ? 'light' : 'dark');

  root.setAttribute('data-theme', initial);
  themeToggle.setAttribute('aria-pressed', initial === 'dark' ? 'true' : 'false');

  const applyIcon = (isDark) => {
    // Reuse same icon (moon). Invert stroke via CSS is not implemented—keep simple.
    themeToggle.setAttribute('aria-pressed', String(isDark));
  };

  applyIcon(initial === 'dark');

  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('mc-theme', next);
    applyIcon(next === 'dark');
  });
})();


// ── Active nav link on scroll ─────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

if (sections.length && navLinks.length) {
  const observeSection = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(sec => observeSection.observe(sec));
}

/* ── Hamburger / mobile overlay toggle ───────── */
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');
const mobileOverlay = document.getElementById('mobileOverlay');

function setMobileOpen(open) {
  hamburger?.classList.toggle('open', open);
  navLinksEl?.classList.toggle('open', open);
  mobileOverlay?.classList.toggle('open', open);

  if (hamburger) hamburger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger?.addEventListener('click', () => {
  const open = hamburger.classList.contains('open') ? false : true;
  setMobileOpen(open);
});

// Close mobile menu when a nav link is clicked
navLinksEl?.querySelectorAll('a.nav-link, .dropdown-item').forEach(link => {
  link.addEventListener('click', () => setMobileOpen(false));
});

// Also close when mobile overlay links are clicked
mobileOverlay?.querySelectorAll('a.mobile-link, button.mobile-services-toggle, a.mobile-sub-link').forEach(link => {
  link.addEventListener('click', () => setMobileOpen(false));
});

// Close overlay on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setMobileOpen(false);
  }
});

// Clicking outside the mobile menu closes overlay
mobileOverlay?.addEventListener('click', (e) => {
  if (e.target === mobileOverlay) setMobileOpen(false);
});

/* ── Services dropdown (desktop) ───────────── */
const servicesToggle = document.getElementById('servicesToggle');
const dropdown = servicesToggle?.closest('.nav-dropdown');
const dropdownMenu = document.getElementById('dropdownMenu');

if (servicesToggle && dropdown && dropdownMenu) {
  servicesToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle('open');
    servicesToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

 // Close dropdown on outside click
document.addEventListener('click', (e) => {
  if (!dropdown) return;
  if (!dropdown.contains(e.target)) {
    dropdown.classList.remove('open');
    servicesToggle?.setAttribute('aria-expanded', 'false');
  }
});

 // Close on Escape (dropdown only; mobile overlay handled above)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && dropdown) {
    dropdown.classList.remove('open');
    servicesToggle?.setAttribute('aria-expanded', 'false');
    servicesToggle.focus?.();
  }
});

// ── Hero reveal animations ─────────────────────
const revealElements = document.querySelectorAll('.reveal-up, .reveal-right');

if (revealElements.length) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => revealObserver.observe(el));
}

// ── Section items reveal ───────────────────────
const srItems = document.querySelectorAll('.sr-item');

if (srItems.length) {
  const srObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        srObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  srItems.forEach(item => srObserver.observe(item));
}

// ── Feature cards scroll reveal ───────────────
const featureCards = document.querySelectorAll('.feature-card');

if (featureCards.length) {
  const featureObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        featureObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  featureCards.forEach(card => featureObserver.observe(card));
}

// ── Scroll reveal for new premium sections ─────
const extraReveal = document.querySelectorAll('.sr-card');
if (extraReveal.length) {
  const extraObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.srDelay || entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        extraObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  extraReveal.forEach(el => {
    // only apply if not already a feature-card (feature already handled above)
    if (!el.classList.contains('feature-card')) extraObserver.observe(el);
  });
}

/* ── Mobile services accordion ─────────────── */
const mobileServicesToggle = document.getElementById('mobileServicesToggle');
const mobileSub = document.getElementById('mobileSub');

if (mobileServicesToggle && mobileSub) {
  mobileServicesToggle.addEventListener('click', () => {
    const isOpen = mobileSub.classList.toggle('open');
    mobileServicesToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileServicesToggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      mobileServicesToggle.click();
    }
  });
}

/* ── FAQ accordion ───────────────────────────── */
const faqAccordion = document.getElementById('faqAccordion');
if (faqAccordion) {
  const setPanel = (btn, isExpanded) => {
    const controlsId = btn.getAttribute('aria-controls');
    const panel = controlsId ? document.getElementById(controlsId) : null;
    btn.setAttribute('aria-expanded', String(isExpanded));
    if (!panel) return;

    panel.style.opacity = isExpanded ? '1' : '0';
    panel.style.maxHeight = isExpanded ? panel.scrollHeight + 'px' : null;
    panel.setAttribute('aria-hidden', String(!isExpanded));
  };

  const toggleBtn = (btn) => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    // close others (accordion behavior)
    faqAccordion.querySelectorAll('button.faq-q').forEach(other => {
      if (other !== btn) setPanel(other, false);
    });
    setPanel(btn, !expanded);
  };

  faqAccordion.addEventListener('click', (e) => {
    const btn = e.target.closest('button.faq-q');
    if (!btn) return;
    toggleBtn(btn);
  });

  // Keyboard support
  faqAccordion.addEventListener('keydown', (e) => {
    const btn = e.target.closest('button.faq-q');
    if (!btn) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleBtn(btn);
    }
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!faqAccordion.contains(e.target)) {
      faqAccordion.querySelectorAll('button.faq-q').forEach(btn => setPanel(btn, false));
    }
  });
}

// ── Hero stats counter ─────────────────────────
const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  const heroCounters = heroStats.querySelectorAll('.stat-number[data-count]');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let heroStarted = false;
  const heroCounterObserver = new IntersectionObserver((entries) => {
    if (heroStarted) return;
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        heroStarted = true;
        if (reducedMotion) {
          heroCounters.forEach(c => {
            c.textContent = String(c.dataset.count || '0');
          });
          return;
        }

        const duration = 1200;
        const start = performance.now();

        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const ease = 1 - Math.pow(1 - t, 3);

          heroCounters.forEach(c => {
            const raw = c.dataset.count;
            const target = parseFloat(raw);
            if (Number.isNaN(target)) return;

            const current = target * ease;
            c.textContent = Math.round(current);
          });

          if (t < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
        heroCounterObserver.disconnect();
      }
    });
  }, { threshold: 0.5 });

  heroCounterObserver.observe(heroStats);
}

// ── Stats counter ─────────────────────────────
const statsSection = document.getElementById('stats');
if (statsSection) {
  const counters = statsSection.querySelectorAll('.count[data-count]');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let started = false;
  const counterObserver = new IntersectionObserver((entries) => {
    if (started) return;
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        started = true;
        if (reducedMotion) {
          counters.forEach(c => {
            c.textContent = String(c.dataset.count || '0');
          });
          return;
        }

        const duration = 1100;
        const start = performance.now();

        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const ease = 1 - Math.pow(1 - t, 3);

          counters.forEach(c => {
            const raw = c.dataset.count;
            const target = parseFloat(raw);
            if (Number.isNaN(target)) return;

            const current = target * ease;
            const fixed = raw.includes('.') ? 1 : 0;
            c.textContent = current.toFixed(fixed).replace(/\.0$/, '');
          });

          if (t < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
        counterObserver.disconnect();
      }
    });
  }, { threshold: 0.35 });

  counterObserver.observe(statsSection);
}

// ── Parallax ──────────────────────────────────
(function initParallax() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const blobs = document.querySelectorAll('.blob');
  const mock = document.querySelector('.hero-mockup');

  let raf = null;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const rect = hero.getBoundingClientRect();
      const h = rect.height;
      const progress = Math.min(1, Math.max(0, (0 - rect.top) / h));

      // subtle background parallax
      hero.style.setProperty('--hero-parallax', progress);

      if (mock) {
        mock.style.transform = `translateY(${progress * 10}px)`;
      }

      blobs.forEach((b, i) => {
        const speed = 6 + i * 2;
        b.style.transform = `translate3d(0, ${progress * speed}px, 0)`;
      });
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


// ── Contact form validation ─────────────────────
const contactForm = {
  nameInput: document.getElementById('inputName'),
  emailInput: document.getElementById('inputEmail'),
  msgInput: document.getElementById('inputMsg'),
  nameError: document.getElementById('nameError'),
  emailError: document.getElementById('emailError'),
  msgError: document.getElementById('msgError'),

  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  showError(input, errorEl, message) {
    input.classList.add('error');
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  },

  clearError(input, errorEl) {
    input.classList.remove('error');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  },

  validate() {
    let isValid = true;

    // Validate name
    if (!this.nameInput.value.trim()) {
      this.showError(this.nameInput, this.nameError, 'Name is required');
      isValid = false;
    } else {
      this.clearError(this.nameInput, this.nameError);
    }

    // Validate email
    if (!this.emailInput.value.trim()) {
      this.showError(this.emailInput, this.emailError, 'Email is required');
      isValid = false;
    } else if (!this.validateEmail(this.emailInput.value)) {
      this.showError(this.emailInput, this.emailError, 'Please enter a valid email');
      isValid = false;
    } else {
      this.clearError(this.emailInput, this.emailError);
    }

    // Validate message
    if (!this.msgInput.value.trim()) {
      this.showError(this.msgInput, this.msgError, 'Project description is required');
      isValid = false;
    } else {
      this.clearError(this.msgInput, this.msgError);
    }

    return isValid;
  }
};

// Add real-time validation on blur
if (contactForm.nameInput) {
  contactForm.nameInput.addEventListener('blur', () => {
    if (contactForm.nameInput.value.trim()) {
      contactForm.clearError(contactForm.nameInput, contactForm.nameError);
    }
  });
}

if (contactForm.emailInput) {
  contactForm.emailInput.addEventListener('blur', () => {
    if (contactForm.emailInput.value.trim() && contactForm.validateEmail(contactForm.emailInput.value)) {
      contactForm.clearError(contactForm.emailInput, contactForm.emailError);
    }
  });
}

if (contactForm.msgInput) {
  contactForm.msgInput.addEventListener('blur', () => {
    if (contactForm.msgInput.value.trim()) {
      contactForm.clearError(contactForm.msgInput, contactForm.msgError);
    }
  });
}

// ── Apply Now button ripple + feedback ────────
const applyBtn = document.getElementById('applyBtn');

if (applyBtn) {
  applyBtn.addEventListener('click', function (e) {
    // Validate form first
    if (!contactForm.validate()) {
      return;
    }

    // Ripple
    const rect = applyBtn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute; border-radius:50%; transform:scale(0);
      background:rgba(255,255,255,0.25); animation:ripple 0.55s linear;
      width:${Math.max(rect.width, rect.height) * 2}px;
      height:${Math.max(rect.width, rect.height) * 2}px;
      left:${e.clientX - rect.left - Math.max(rect.width, rect.height)}px;
      top:${e.clientY - rect.top - Math.max(rect.width, rect.height)}px;
      pointer-events:none;
    `;

    // Inject keyframe once
    if (!document.getElementById('ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = '@keyframes ripple{to{transform:scale(2);opacity:0}}';
      document.head.appendChild(style);
    }

    applyBtn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());

    // Feedback
    const btnLabel = document.getElementById('btnLabel');
    const original = btnLabel ? btnLabel.textContent : applyBtn.textContent;

    if (btnLabel) {
      btnLabel.textContent = '✓ Request Received!';
    } else {
      applyBtn.textContent = '✓ Request Received!';
    }

    applyBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    applyBtn.disabled = true;

    setTimeout(() => {
      if (btnLabel) {
        btnLabel.textContent = original;
      } else {
        applyBtn.textContent = original;
      }
      applyBtn.style.background = '';
      applyBtn.disabled = false;
    }, 2600);
  });
}

// ── Smooth anchor scrolling (offset for fixed nav) ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 72;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  });
});
