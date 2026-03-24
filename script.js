/* ============================================================
   FORGED ELITE FITNESS — script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── CUSTOM CURSOR ──────────────────────────────────────── */
  const cur = document.getElementById('cur');
  const curRing = document.getElementById('curRing');
  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top = my + 'px';
  });

  (function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    curRing.style.left = rx + 'px';
    curRing.style.top = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  document.querySelectorAll('a, button, .prog-card, .tr-card, .price-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cur.style.width = '18px'; cur.style.height = '18px';
      curRing.style.width = '56px'; curRing.style.height = '56px';
    });
    el.addEventListener('mouseleave', () => {
      cur.style.width = '8px'; cur.style.height = '8px';
      curRing.style.width = '32px'; curRing.style.height = '32px';
    });
  });

  /* ── NAV SCROLL ─────────────────────────────────────────── */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  /* ── BURGER MENU ────────────────────────────────────────── */
  const burger = document.getElementById('burger');
  const mobMenu = document.getElementById('mobMenu');
  let menuOpen = false;

  burger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobMenu.classList.toggle('open', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    // Animate spans
    const spans = burger.querySelectorAll('span');
    if (menuOpen) {
      spans[0].style.transform = 'rotate(45deg) translateY(8px)';
      spans[1].style.transform = 'rotate(-45deg) translateY(-8px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.transform = '';
    }
  });

  document.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', () => {
      menuOpen = false;
      mobMenu.classList.remove('open');
      document.body.style.overflow = '';
      burger.querySelectorAll('span').forEach(s => s.style.transform = '');
    });
  });

  /* ── SMOOTH SCROLL ──────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = nav.offsetHeight + 20;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── ACTIVE NAV LINK ────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nl');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 150) current = s.id;
    });
    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === '#' + current;
      link.style.color = isActive ? 'var(--lime)' : '';
    });
  });

  /* ── SCROLL REVEAL ──────────────────────────────────────── */
  const revealTargets = document.querySelectorAll(
    '.section-tag, .section-h2, .body-text, ' +
    '.prog-card, .tr-card, .price-card, .testi-card, ' +
    '.about-left, .about-right, .num-item, ' +
    '.contact-left, .contact-right, .ci, .aig-ph'
  );

  revealTargets.forEach(el => el.classList.add('reveal'));

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach((el, i) => {
    el.style.transitionDelay = (i % 6) * 0.07 + 's';
    revealObs.observe(el);
  });

  /* ── COUNTER ANIMATION ──────────────────────────────────── */
  const counters = document.querySelectorAll('.num-val');
  let counted = false;

  const countObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !counted) {
        counted = true;
        counters.forEach(el => {
          const target = parseInt(el.dataset.target);
          const duration = 1800;
          let start = 0;
          const step = target / (duration / 16);
          const timer = setInterval(() => {
            start = Math.min(start + step, target);
            el.textContent = Math.floor(start).toLocaleString();
            if (start >= target) clearInterval(timer);
          }, 16);
        });
      }
    });
  }, { threshold: 0.5 });

  const numbersSection = document.querySelector('.numbers');
  if (numbersSection) countObs.observe(numbersSection);

  /* ── HERO PARALLAX ──────────────────────────────────────── */
  const heroBgText = document.querySelector('.hero-bg-text');
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight && heroBgText) {
      heroBgText.style.transform = `translate(-50%, calc(-50% + ${window.scrollY * 0.2}px))`;
    }
  });

  /* ── CONTACT FORM ───────────────────────────────────────── */
  const cform = document.getElementById('cform');
  const cfSuccess = document.getElementById('cfSuccess');

  if (cform) {
    cform.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = cform.querySelector('.cf-submit');
      const orig = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;

      const data = {
        name: cform.name.value,
        email: cform.email.value,
        phone: cform.phone?.value || '',
        membership: cform.membership?.value || '',
        message: cform.message?.value || ''
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (res.ok) {
          cform.reset();
          cfSuccess.classList.add('show');
          setTimeout(() => cfSuccess.classList.remove('show'), 6000);
        }
      } catch {
        // show success in demo mode too
        cform.reset();
        cfSuccess.classList.add('show');
        setTimeout(() => cfSuccess.classList.remove('show'), 6000);
      }

      btn.textContent = orig;
      btn.disabled = false;
    });
  }

  /* ── TICKER PAUSE ON HOVER ──────────────────────────────── */
  const ticker = document.querySelector('.ticker-track');
  if (ticker) {
    ticker.addEventListener('mouseenter', () => ticker.style.animationPlayState = 'paused');
    ticker.addEventListener('mouseleave', () => ticker.style.animationPlayState = 'running');
  }

  /* ── PROGRAM CARD TILT ──────────────────────────────────── */
  document.querySelectorAll('.prog-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
      card.style.transform = `translateY(-6px) rotateX(${y}deg) rotateY(${x}deg)`;
      card.style.perspective = '600px';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

});