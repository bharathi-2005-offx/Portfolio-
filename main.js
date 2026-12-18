/**
 * BHARATHI M — Portfolio Interactive Scripts
 * Modular vanilla JavaScript with reduced-motion and accessibility support.
 */

'use strict';

/**
 * Optional external project URLs.
 * Leave values as null until public repository or deployment URLs are ready.
 */
const PROJECT_LINKS = {
  leadvault: {
    title: 'LeadVault – Lead Management Web Application',
    github: null,
    live: null,
    summary:
      'Full-stack web application built with HTML, CSS, JavaScript, and a backend database to manage and track sales leads and follow-ups.'
  },
  portfolio: {
    title: 'Personal Portfolio Website',
    github: null,
    live: '#home',
    summary:
      'Responsive personal portfolio built with HTML5 and CSS3 to showcase technical skills, projects, internship experience, and certifications.'
  }
};

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let toastTimer = null;

/**
 * Display a brief accessible status toast.
 * @param {string} message
 */
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

/**
 * Copy text to clipboard with fallback for non-HTTPS local previews.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(area);
  return copied;
}

/**
 * Lightweight ambient particle field in the background canvas.
 */
function initParticles() {
  const canvas = document.getElementById('bg-particles');
  if (!canvas || REDUCED_MOTION) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(48, Math.max(20, Math.floor((width * height) / 34000)));
    particles = Array.from({ length: targetCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      radius: Math.random() * 1.4 + 0.7,
      isBlue: Math.random() > 0.55
    }));
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isBlue ? 'rgba(96, 165, 250, 0.45)' : 'rgba(203, 213, 225, 0.32)';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distSq = dx * dx + dy * dy;
        const maxDist = 135;

        if (distSq < maxDist * maxDist) {
          const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.14;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    rafId = window.requestAnimationFrame(renderFrame);
  }

  function start() {
    if (!rafId && !document.hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  resize();
  start();

  let resizeTimeout = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimeout);
    resizeTimeout = window.setTimeout(resize, 180);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });
}

/**
 * Sticky header scroll state, mobile navigation toggle, and section scroll-spy.
 */
function initNavigation() {
  const header = document.getElementById('site-header');
  const toggleBtn = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  function setMenuOpen(isOpen) {
    if (!toggleBtn || !nav) return;
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    nav.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
  }

  if (toggleBtn && nav) {
    toggleBtn.addEventListener('click', () => {
      const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && nav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  }

  function setActiveLink(id) {
    const targetId = id === 'ai-tools' ? 'skills' : id;
    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${targetId}`;
      link.classList.toggle('active', matches);
    });
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Ensure bottom Contact link activates when scrolled near page footer
  window.addEventListener(
    'scroll',
    () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      if (scrollBottom >= document.documentElement.scrollHeight - 24 && sections.length > 0) {
        setActiveLink(sections[sections.length - 1].id);
      }
    },
    { passive: true }
  );
}

/**
 * Scroll reveal animations via IntersectionObserver.
 */
function initScrollReveal() {
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (revealEls.length === 0) return;

  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/**
 * Subtle pointer-driven 3D tilt for hero developer visual and skill logo cards.
 */
function init3DTilt() {
  if (REDUCED_MOTION || !FINE_POINTER) return;

  const heroSection = document.getElementById('home');
  const heroStage = document.getElementById('hero-3d-stage');

  if (heroSection && heroStage) {
    heroSection.addEventListener('pointermove', (event) => {
      if (window.innerWidth <= 960) return;
      const rect = heroSection.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      const rx = (5 - ny * 10).toFixed(2);
      const ry = (-10 + nx * 12).toFixed(2);
      heroStage.style.setProperty('--hero-rx', `${rx}deg`);
      heroStage.style.setProperty('--hero-ry', `${ry}deg`);
    });

    heroSection.addEventListener('pointerleave', () => {
      heroStage.style.setProperty('--hero-rx', '5deg');
      heroStage.style.setProperty('--hero-ry', '-10deg');
    });
  }

  const skillCards = Array.from(document.querySelectorAll('.skill-card'));
  skillCards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;

      const rx = (-py * 14).toFixed(2);
      const ry = (px * 14).toFixed(2);
      card.style.setProperty('--rx', `${rx}deg`);
      card.style.setProperty('--ry', `${ry}deg`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/**
 * Interactive category filtering scoped to each filter tab group and target grid.
 */
function initCategoryFilters() {
  const filterGroups = Array.from(document.querySelectorAll('[data-filter-grid]'));

  filterGroups.forEach((group) => {
    const targetSelector = group.getAttribute('data-filter-grid');
    const grid = targetSelector ? document.querySelector(targetSelector) : null;
    if (!grid) return;

    const filterButtons = Array.from(group.querySelectorAll('.filter-btn'));
    const cards = Array.from(grid.querySelectorAll('.skill-card'));
    if (filterButtons.length === 0 || cards.length === 0) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';

        filterButtons.forEach((item) => {
          const isCurrent = item === btn;
          item.classList.toggle('active', isCurrent);
          item.setAttribute('aria-selected', String(isCurrent));
        });

        cards.forEach((card) => {
          const categories = (card.getAttribute('data-category') || '').split(/\s+/);
          const shouldShow = filter === 'all' || categories.includes(filter);
          card.classList.toggle('is-hidden', !shouldShow);
          if (shouldShow) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  });
}

/**
 * Project action handlers and accessible modal for unlinked repositories/demos.
 */
function initProjectsModal() {
  const modal = document.getElementById('project-modal');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const closeBtn = document.getElementById('modal-close');
  const dismissBtn = document.getElementById('modal-dismiss-btn');
  const requestBtn = document.getElementById('modal-request-btn');
  const actionTriggers = Array.from(document.querySelectorAll('[data-project-action]'));

  if (!modal) return;

  let activeRequestSubject = '';
  let lastTriggerEl = null;

  function openModal({ eyebrow, title, body, subject, trigger }) {
    lastTriggerEl = trigger || null;
    activeRequestSubject = subject;
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  actionTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      const action = trigger.getAttribute('data-project-action');
      const projectId = trigger.getAttribute('data-project-id');
      const project = PROJECT_LINKS[projectId];
      if (!project) return;

      if (action === 'live-local') {
        showToast('You are currently viewing the live Personal Portfolio Website.');
        return;
      }

      const configuredUrl = action === 'github' ? project.github : project.live;
      if (configuredUrl && configuredUrl.startsWith('http')) {
        window.open(configuredUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      event.preventDefault();

      if (action === 'github') {
        openModal({
          eyebrow: 'GitHub Repository Slot',
          title: project.title,
          body: `${project.summary} A public GitHub link has not been attached yet. You can request source code access or a technical walkthrough directly via the contact form.`,
          subject: `GitHub Repository Request: ${project.title}`,
          trigger
        });
      } else {
        openModal({
          eyebrow: 'Live Project Demo Slot',
          title: project.title,
          body: `${project.summary} A public live demo link has not been published yet. Reach out via the contact form to schedule a live walkthrough.`,
          subject: `Live Demo Request: ${project.title}`,
          trigger
        });
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (dismissBtn) dismissBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  if (requestBtn) {
    requestBtn.addEventListener('click', () => {
      closeModal();
      const subjectInput = document.getElementById('contact-subject');
      const nameInput = document.getElementById('contact-name');
      const contactSection = document.getElementById('contact');

      if (subjectInput && activeRequestSubject) {
        subjectInput.value = activeRequestSubject;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
      window.setTimeout(() => {
        if (nameInput) nameInput.focus();
      }, 450);
    });
  }
}

/**
 * Copy email / phone buttons in Contact section.
 */
function initCopyButtons() {
  const buttons = Array.from(document.querySelectorAll('.copy-btn'));
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      const ok = await copyText(value);
      showToast(ok ? `Copied ${value} to clipboard.` : `Please copy manually: ${value}`);
    });
  });
}

/**
 * Contact form validation and mailto/copy dispatch.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusBox = document.getElementById('form-status');
  if (!form || !statusBox) return;

  const fields = {
    name: {
      el: document.getElementById('contact-name'),
      err: document.getElementById('error-name'),
      validate(val) {
        if (!val) return 'Please enter your name.';
        if (val.length < 2) return 'Name must be at least 2 characters.';
        return '';
      }
    },
    email: {
      el: document.getElementById('contact-email'),
      err: document.getElementById('error-email'),
      validate(val) {
        if (!val) return 'Please enter your email address.';
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!pattern.test(val)) return 'Please enter a valid email address.';
        return '';
      }
    },
    subject: {
      el: document.getElementById('contact-subject'),
      err: document.getElementById('error-subject'),
      validate(val) {
        if (!val) return 'Please enter a subject.';
        if (val.length < 3) return 'Subject must be at least 3 characters.';
        return '';
      }
    },
    message: {
      el: document.getElementById('contact-message'),
      err: document.getElementById('error-message'),
      validate(val) {
        if (!val) return 'Please enter your message.';
        if (val.length < 10) return 'Message should be at least 10 characters.';
        return '';
      }
    }
  };

  let attemptedSubmit = false;

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.el || !field.err) return true;

    const value = field.el.value.trim();
    const errorMessage = field.validate(value);

    field.err.textContent = errorMessage;
    field.el.setAttribute('aria-invalid', errorMessage ? 'true' : 'false');
    return !errorMessage;
  }

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.el) return;

    field.el.addEventListener('blur', () => {
      if (field.el.value.trim() || attemptedSubmit) {
        validateField(key);
      }
    });

    field.el.addEventListener('input', () => {
      if (attemptedSubmit || field.el.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    attemptedSubmit = true;

    let firstInvalidEl = null;
    let allValid = true;

    Object.keys(fields).forEach((key) => {
      const valid = validateField(key);
      if (!valid) {
        allValid = false;
        if (!firstInvalidEl) {
          firstInvalidEl = fields[key].el;
        }
      }
    });

    if (!allValid) {
      statusBox.hidden = true;
      if (firstInvalidEl) firstInvalidEl.focus();
      return;
    }

    const nameVal = fields.name.el.value.trim();
    const emailVal = fields.email.el.value.trim();
    const subjectVal = fields.subject.el.value.trim();
    const messageVal = fields.message.el.value.trim();

    const formattedBody = `Name: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`;
    const mailtoHref = `mailto:bharathiaug05@gmail.com?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(formattedBody)}`;

    statusBox.innerHTML = '';
    const msgPara = document.createElement('p');
    msgPara.textContent =
      'Message validated and ready to send. Open your email client below or copy the formatted message.';

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'form-status-actions';

    const mailLink = document.createElement('a');
    mailLink.href = mailtoHref;
    mailLink.className = 'form-status-btn form-status-btn--primary';
    mailLink.textContent = 'Send via Email App';

    const copyMsgBtn = document.createElement('button');
    copyMsgBtn.type = 'button';
    copyMsgBtn.className = 'form-status-btn';
    copyMsgBtn.textContent = 'Copy Message';
    copyMsgBtn.addEventListener('click', async () => {
      const fullText = `To: bharathiaug05@gmail.com\nSubject: ${subjectVal}\n\n${formattedBody}`;
      const ok = await copyText(fullText);
      showToast(ok ? 'Formatted message copied to clipboard.' : 'Could not copy automatically.');
    });

    actionsDiv.appendChild(mailLink);
    actionsDiv.appendChild(copyMsgBtn);
    statusBox.appendChild(msgPara);
    statusBox.appendChild(actionsDiv);
    statusBox.hidden = false;

    showToast('Inquiry prepared! Ready to send via your email app.');
    form.reset();
    attemptedSubmit = false;
    Object.keys(fields).forEach((key) => {
      if (fields[key].el) fields[key].el.setAttribute('aria-invalid', 'false');
      if (fields[key].err) fields[key].err.textContent = '';
    });
  });
}

/**
 * Sync copyright year dynamically.
 */
function initFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavigation();
  initScrollReveal();
  init3DTilt();
  initCategoryFilters();
  initProjectsModal();
  initCopyButtons();
  initContactForm();
  initFooterYear();
});
