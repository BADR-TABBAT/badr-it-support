/* ══════════════════════════════════════════════════════════════
   BADR-IT SUPPORT  ·  script.js  v4  — Premium SaaS Edition
   Pure vanilla JS — zero dependencies
   ══════════════════════════════════════════════════════════════ */

'use strict';

/* ── DOM HELPERS ──────────────────────────────────────────────── */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* ══════════════════════════════════════════════════════════════
   1. PAGE LOADER
══════════════════════════════════════════════════════════════ */
on(window, 'load', () => {
  const loader = $('#loader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 600);
  }, 850);
});

/* ══════════════════════════════════════════════════════════════
   2. CUSTOM CURSOR (desktop only)
══════════════════════════════════════════════════════════════ */
(function initCursor() {
  // Only on devices with fine pointer (non-touch)
  if (!window.matchMedia('(hover: hover)').matches) return;

  const dot  = $('#cursorDot');
  const ring = $('#cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  on(document, 'mousemove', e => { mx = e.clientX; my = e.clientY; });

  // Dot follows instantly; ring lerps for smooth lag
  let rafId;
  function animateCursor() {
    dot.style.transform  = `translate(${mx}px,${my}px) translate(-50%,-50%)`;

    // Lerp ring
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;

    rafId = requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover state on interactive elements
  const hoverEls = 'a,button,.svc-card,.price-card,.testi-card,.gal-item,.chip,.pill';
  on(document, 'mouseover', e => {
    if (e.target.closest(hoverEls)) document.body.classList.add('cursor-hover');
  });
  on(document, 'mouseout', e => {
    if (e.target.closest(hoverEls)) document.body.classList.remove('cursor-hover');
  });

  // Hide when leaving window
  on(document, 'mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  on(document, 'mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
})();

/* ══════════════════════════════════════════════════════════════
   3. SCROLL PROGRESS BAR
══════════════════════════════════════════════════════════════ */
(function initProgressBar() {
  const bar = $('#progressBar');
  if (!bar) return;

  function updateBar() {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    const pct = scrollHeight - clientHeight > 0
      ? (scrollTop / (scrollHeight - clientHeight)) * 100
      : 0;
    bar.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', Math.round(pct));
  }

  on(window, 'scroll', updateBar, { passive: true });
  updateBar();
})();

/* ══════════════════════════════════════════════════════════════
   4. DARK / LIGHT MODE TOGGLE
══════════════════════════════════════════════════════════════ */
(function initTheme() {
  const html      = document.documentElement;
  const toggle    = $('#themeToggle');
  const iconMoon  = $('#iconMoon');
  const iconSun   = $('#iconSun');
  const KEY       = 'badr-it-theme';

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(KEY, theme);

    const isDark = theme === 'dark';
    if (iconMoon) iconMoon.style.display = isDark  ? '' : 'none';
    if (iconSun)  iconSun.style.display  = !isDark ? '' : 'none';
    if (toggle)   toggle.setAttribute('aria-label',
      isDark ? 'Passer en mode clair' : 'Passer en mode sombre');
  }

  // Load saved or system preference
  const saved = localStorage.getItem(KEY);
  const pref  = saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(pref);

  on(toggle, 'click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'dark' ? '🌙 Mode sombre activé' : '☀️ Mode clair activé', 'info', 2200);
  });

  // Listen for OS-level changes
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
    if (!localStorage.getItem(KEY)) applyTheme(e.matches ? 'light' : 'dark');
  });
})();

/* ══════════════════════════════════════════════════════════════
   5. TOAST NOTIFICATION SYSTEM
══════════════════════════════════════════════════════════════ */
function showToast(msg, type = 'info', duration = 4000) {
  const container = $('#toastContainer');
  if (!container) return;

  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} toast-icon" aria-hidden="true"></i>
    <span class="toast-msg">${msg}</span>
    <button class="toast-close" aria-label="Fermer la notification">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>`;

  container.appendChild(toast);

  // Close button
  on($('.toast-close', toast), 'click', () => removeToast(toast));

  // Auto-remove
  const timer = setTimeout(() => removeToast(toast), duration);
  toast._timer = timer;
}

function removeToast(toast) {
  clearTimeout(toast._timer);
  toast.classList.add('hide');
  setTimeout(() => toast.remove(), 320);
}

/* ══════════════════════════════════════════════════════════════
   6. NAVBAR — scroll, burger, active link
══════════════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = $('#navbar');
  const burger    = $('#burger');
  const navLinks  = $('#navLinks');
  const mobileCta = $('#mobileCta');
  if (!navbar || !burger || !navLinks) return;

  let lastScroll = 0;

  function closeMobileMenu() {
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    $$('span', burger).forEach(s => (s.style.cssText = ''));
  }

  function handleScroll() {
    const y = window.scrollY;

    // Shadow / compact
    navbar.classList.toggle('scrolled', y > 50);

    // Back-to-top
    const btt = $('#backTop');
    if (btt) btt.classList.toggle('visible', y > 450);

    // Mobile sticky CTA (show after hero)
    if (mobileCta) {
      const heroH = $('#accueil')?.offsetHeight || 600;
      mobileCta.classList.toggle('visible', y > heroH);
      mobileCta.setAttribute('aria-hidden', String(y <= heroH));
    }

    lastScroll = y;
  }

  on(window, 'scroll', debounce(handleScroll, 25), { passive: true });
  handleScroll();

  // Burger toggle
  on(burger, 'click', () => {
    const open = navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    const [s0, s1, s2] = $$('span', burger);
    if (open) {
      s0.style.transform = 'translateY(7px) rotate(45deg)';
      s1.style.opacity   = '0';
      s2.style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      [s0, s1, s2].forEach(s => (s.style.cssText = ''));
    }
  });

  // Close on link click or outside click
  $$('.nav-link', navLinks).forEach(l => on(l, 'click', closeMobileMenu));
  on(document, 'click', e => { if (!navbar.contains(e.target)) closeMobileMenu(); });
  on(document, 'keydown', e => { if (e.key === 'Escape') closeMobileMenu(); });
})();

/* ══════════════════════════════════════════════════════════════
   7. SMOOTH SCROLL
══════════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  on(document, 'click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = $(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = $('#navbar')?.offsetHeight || 70;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - navH - 10,
      behavior: 'smooth',
    });
  });
})();

/* ══════════════════════════════════════════════════════════════
   8. SCROLL SPY — active nav link
══════════════════════════════════════════════════════════════ */
(function initScrollSpy() {
  const sections  = $$('section[id], .section[id], .hero[id], .cta-banner');
  const navAnchors = $$('.nav-links .nav-link');

  function spy() {
    const offset = ($('#navbar')?.offsetHeight || 70) + 60;
    const mid    = window.scrollY + offset;
    let current  = '';

    sections.forEach(sec => {
      if (sec.offsetTop <= mid) current = sec.id || '';
    });

    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  on(window, 'scroll', debounce(spy, 40), { passive: true });
  spy();
})();

/* ══════════════════════════════════════════════════════════════
   9. REVEAL ON SCROLL (IntersectionObserver)
══════════════════════════════════════════════════════════════ */
(function initReveal() {
  const els = $$('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -68px 0px', threshold: 0.1 });

  els.forEach(el => io.observe(el));

  // Hero reveals after loader
  on(window, 'load', () => {
    setTimeout(() => {
      $$('.hero .reveal').forEach((el, i) => {
        setTimeout(() => {
          el.style.transitionDelay = '';
          el.classList.add('visible');
        }, 900 + i * 130);
      });
    }, 0);
  });
})();

/* ══════════════════════════════════════════════════════════════
   10. COUNTER ANIMATION (À Propos stats)
══════════════════════════════════════════════════════════════ */
(function initCounters() {
  const counters = $$('.counter');
  if (!counters.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10) || 0;
      const suffix = el.dataset.suffix || '+';
      const dur    = 1200;
      const start  = performance.now();

      (function tick(now) {
        const pct  = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - pct, 3);
        el.textContent = Math.round(target * ease) + suffix;
        if (pct < 1) requestAnimationFrame(tick);
      })(start);

      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
})();

/* ══════════════════════════════════════════════════════════════
   11. PRICING TOGGLE (monthly ↔ yearly)
══════════════════════════════════════════════════════════════ */
(function initPricing() {
  const toggle  = $('#billingToggle');
  const prices  = $$('.price-num');
  if (!toggle || !prices.length) return;

  let isYearly = false;

  function updatePrices(yearly) {
    prices.forEach(el => {
      const val = yearly ? el.dataset.yearly : el.dataset.monthly;
      if (!val) return;

      // Animate number change
      const from = parseInt(el.textContent, 10) || 0;
      const to   = parseInt(val, 10);
      const dur  = 350;
      const t0   = performance.now();

      (function tick(now) {
        const pct = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(from + (to - from) * pct);
        if (pct < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }

  on(toggle, 'click', () => {
    isYearly = !isYearly;
    toggle.setAttribute('aria-pressed', String(isYearly));
    updatePrices(isYearly);
    showToast(
      isYearly ? '✅ Tarif annuel appliqué — économisez 20% !' : 'Tarif mensuel affiché',
      'info', 2500
    );
  });
})();

/* ══════════════════════════════════════════════════════════════
   12. MAGNETIC BUTTON EFFECT
══════════════════════════════════════════════════════════════ */
(function initMagnetic() {
  if (!window.matchMedia('(hover: hover)').matches) return;

  $$('.btn-magnetic').forEach(btn => {
    on(btn, 'mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.28;
      const dy = (e.clientY - cy) * 0.28;
      btn.style.transform = `translate(${dx}px,${dy}px)`;
    });
    on(btn, 'mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

/* ══════════════════════════════════════════════════════════════
   13. CONTACT FORM — Formspree + validation + toast
══════════════════════════════════════════════════════════════ */
(function initContactForm() {
  const form   = $('#contactForm');
  const subBtn = $('#submitBtn');
  if (!form || !subBtn) return;

  const label   = $('.btn-label',   subBtn);
  const loading = $('.btn-loading', subBtn);

  /* ── Validation helpers ── */
  function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  }

  function setErr(inputId, errId, msg) {
    const inp = $('#' + inputId);
    const err = $('#' + errId);
    if (inp) { inp.classList.add('is-err'); inp.setAttribute('aria-invalid', 'true'); }
    if (err) { err.textContent = msg; err.style.display = 'block'; }
  }

  function clearErr(inputId, errId) {
    const inp = $('#' + inputId);
    const err = $('#' + errId);
    if (inp) { inp.classList.remove('is-err'); inp.removeAttribute('aria-invalid'); }
    if (err) { err.textContent = ''; }
  }

  function validateField(inputId, errId, check, msg) {
    const inp = $('#' + inputId);
    if (!inp) return true;
    const ok = check(inp.value);
    ok ? clearErr(inputId, errId) : setErr(inputId, errId, msg);
    return ok;
  }

  /* ── Real-time blur validation ── */
  on($('#nom'),     'blur', () => validateField('nom',     'nomErr',   v => v.trim().length >= 2, 'Minimum 2 caractères requis.'));
  on($('#email'),   'blur', () => validateField('email',   'emailErr', v => isEmail(v),           'Adresse email invalide.'));
  on($('#message'), 'blur', () => validateField('message', 'msgErr',   v => v.trim().length >= 10,'Minimum 10 caractères requis.'));

  /* ── Submit ── */
  on(form, 'submit', async e => {
    e.preventDefault();

    // Validate all
    const ok = [
      validateField('nom',     'nomErr',   v => v.trim().length >= 2, 'Veuillez entrer votre nom complet.'),
      validateField('email',   'emailErr', v => isEmail(v),           'Adresse email invalide.'),
      validateField('message', 'msgErr',   v => v.trim().length >= 10,'Message trop court (min 10 caractères).'),
    ].every(Boolean);

    if (!ok) {
      showToast('❌ Veuillez corriger les erreurs du formulaire.', 'error');
      // Focus first invalid field
      const first = $('.is-err', form);
      if (first) first.focus();
      return;
    }

    // Show loading state
    subBtn.disabled = true;
    if (label)   label.style.display   = 'none';
    if (loading) loading.style.display = '';

    try {
      /* ── Formspree submission ──
         Replace 'YOUR_FORM_ID' in the form action with your real Formspree ID.
         Sign up free at https://formspree.io
         ─────────────────────────────────── */
      const data = new FormData(form);
      const resp = await fetch(form.action, {
        method : 'POST',
        body   : data,
        headers: { Accept: 'application/json' },
      });

      if (resp.ok) {
        /* SUCCESS */
        form.reset();
        ['nom','email','sujet','message'].forEach(id => clearErr(id, id + 'Err'));
        showToast('✅ Message envoyé ! Je vous réponds sous 24h.', 'success', 5000);
      } else {
        /* Server error */
        const body = await resp.json().catch(() => ({}));
        const msg  = body.error || 'Erreur serveur. Réessayez plus tard.';
        showToast('❌ ' + msg, 'error', 5000);
      }

    } catch (err) {
      /* Network / CORS error (likely Formspree ID not configured) */
      console.warn('Form submission error:', err);
      showToast('⚠️ Connexion impossible. Vérifiez votre connexion internet.', 'error', 5000);
    } finally {
      subBtn.disabled = false;
      if (label)   label.style.display   = '';
      if (loading) loading.style.display = 'none';
    }
  });
})();

/* ══════════════════════════════════════════════════════════════
   14. BACK TO TOP
══════════════════════════════════════════════════════════════ */
on($('#backTop'), 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ══════════════════════════════════════════════════════════════
   15. FOOTER YEAR
══════════════════════════════════════════════════════════════ */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ══════════════════════════════════════════════════════════════
   16. GALLERY — keyboard accessibility
══════════════════════════════════════════════════════════════ */
(function initGallery() {
  $$('.gal-item').forEach((item, i) => {
    // Make keyboard-focusable
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'img');

    on(item, 'keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });
})();