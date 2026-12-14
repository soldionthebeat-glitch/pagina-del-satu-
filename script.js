/**
 * LIL SATU - Sitio oficial
 * Interacciones: nav scroll, menú móvil, scroll suave, reveal, formulario mailto
 */
(() => {
  'use strict';

  // ---------- Año en footer ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Nav: estado scrolled ----------
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Menú móvil ----------
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.classList.toggle('active', open);
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      setMenu(!menu.classList.contains('open'));
    });

    // Cerrar al hacer click en un link
    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    // Cerrar al hacer click fuera
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('open')) return;
      const withinNav = nav && nav.contains(e.target);
      if (!withinNav) setMenu(false);
    });

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenu(false);
    });

    // Reset al pasar a desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 720) setMenu(false);
      }, 100);
    });
  }

  // ---------- Scroll suave con offset del header ----------
  function getNavHeight() {
    return nav ? nav.offsetHeight : 0;
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - getNavHeight() + 2;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReduced ? 'auto' : 'smooth'
      });

      // Actualiza el hash sin salto brusco
      history.pushState(null, '', href);
    });
  });

  // ---------- Reveal on scroll ----------
  const revealTargets = [
    ...document.querySelectorAll('.about-photo-wrap, .about-content, .track-card, .gallery-item, .contact-info, .contact-form-wrap, .platforms, .quote-inner, .section-head')
  ];

  // Estilos base para reveal (inyectados para no depender de clases manuales en HTML)
  const style = document.createElement('style');
  style.textContent = `
    .reveal {
      opacity: 0;
      transform: translateY(22px);
      transition: opacity 0.7s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
      will-change: opacity, transform;
    }
    .reveal.is-visible {
      opacity: 1;
      transform: translateY(0);
    }
    @media (prefers-reduced-motion: reduce) {
      .reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
    }
  `;
  document.head.appendChild(style);

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // pequeño stagger para las tarjetas de tracks y galería
    if (el.classList.contains('track-card') || el.classList.contains('gallery-item')) {
      const delay = (i % 4) * 0.08;
      el.style.transitionDelay = delay + 's';
    }
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Formulario: abre Instagram con mensaje listo ----------
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = (document.getElementById('name')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();

      if (!name || !email || !message) {
        if (note) {
          note.textContent = 'Por favor completá todos los campos.';
          note.className = 'form-note error';
        }
        return;
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        if (note) {
          note.textContent = 'Ingresá un email válido.';
          note.className = 'form-note error';
        }
        return;
      }

      const igUrl = 'https://instagram.com/satumusica';
      const fullMessage = `Hola Lil SATU, soy ${name} (${email}).\n\n${message}`;

      try {
        await navigator.clipboard.writeText(fullMessage);
        if (note) {
          note.textContent = 'Mensaje copiado. Te abro Instagram para que lo pegues en el DM a @satumusica.';
          note.className = 'form-note success';
        }
      } catch (_) {
        if (note) {
          note.textContent = 'No se pudo copiar automáticamente. Te abro Instagram: escribile a @satumusica.';
          note.className = 'form-note';
        }
      }

      window.open(igUrl, '_blank', 'noopener');
      form.reset();
    });
  }
})();
