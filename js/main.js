/* ============================================================
   PORTFOLIO — Bryan Riquelme
   main.js — Interacciones en JS puro
   ============================================================ */


/* ── 1. PROGRESS BAR ───────────────────────────────────────── */

const progressBar = document.getElementById('progressBar');

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (scrollTop / docHeight) * 100;
  progressBar.style.width = progress + '%';
}


/* ── 2. HEADER SCROLL EFFECT ───────────────────────────────── */

const header = document.getElementById('header');

function updateHeader() {
  if (window.scrollY > 40) header.classList.add('scrolled');
  else                      header.classList.remove('scrolled');
}


/* ── 3. ACTIVE NAV LINK ────────────────────────────────────── */

const NAV_IDS = ['inicio', 'sobre-mi', 'skills', 'proyectos', 'contacto'];
const navLinks = document.querySelectorAll('#nav .nav-link');

function updateActiveNav() {
  let current = NAV_IDS[0];
  const offset = window.innerHeight * 0.4;

  NAV_IDS.forEach(id => {
    const section = document.getElementById(id);
    if (section && window.scrollY + offset >= section.offsetTop) {
      current = id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}


/* ── 4. SCROLL LISTENER (unificado con rAF) ────────────────── */

let ticking = false;

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateProgress();
      updateHeader();
      updateActiveNav();
      ticking = false;
    });
    ticking = true;
  }
});


/* ── 5. MOBILE MENU ────────────────────────────────────────── */

const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
});

mobileNav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    document.body.classList.remove('menu-open');
  });
});


/* ── 6. SCROLL REVEAL ──────────────────────────────────────── */

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -80px 0px' });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));


/* ── 7. NUMBER COUNTERS ────────────────────────────────────── */

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    const duration = 1500;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }

    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));


/* ── 8. SMOOTH SCROLL ──────────────────────────────────────── */

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ── 9. CONTACT FORM ───────────────────────────────────────── */

const form       = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

function showStatus(msg, isError = false) {
  formStatus.textContent = msg;
  formStatus.classList.toggle('error', isError);
  formStatus.classList.add('show');
  setTimeout(() => formStatus.classList.remove('show'), 4000);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('fName').value.trim();
  const mail = document.getElementById('fMail').value.trim();
  const msg  = document.getElementById('fMsg').value.trim();

  if (!name || !mail || !msg) {
    showStatus('Completa todos los campos', true);
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    showStatus('Correo no válido', true);
    return;
  }

  const texto = encodeURIComponent(
    `Hola Bryan, te contacto desde tu portafolio.\n\n` +
    `Nombre: ${name}\n` +
    `Correo: ${mail}\n\n` +
    `Mensaje:\n${msg}`
  );

  window.open(`https://wa.me/56965241894?text=${texto}`, '_blank');

  showStatus('Redirigiendo a WhatsApp...');
  form.reset();
});


/* ── 10. FLOATING LABELS HELPER ────────────────────────────── */

document.querySelectorAll('.field input, .field textarea').forEach(el => {
  el.setAttribute('placeholder', ' ');
});


/* ── 11. LOCAL TIME ────────────────────────────────────────── */

const timeEl = document.getElementById('localTime');

function updateTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  timeEl.textContent = `${h}:${m}:${s}`;
}

updateTime();
setInterval(updateTime, 1000);


/* ── 12. INIT ──────────────────────────────────────────────── */

updateProgress();
updateHeader();
updateActiveNav();

/* ── MODAL GALERÍA DE PROYECTOS ── */
const modal         = document.getElementById('modalGallery');
const modalImage    = document.getElementById('modalImage');
const modalTitle    = document.getElementById('modalTitle');
const modalDots     = document.getElementById('modalDots');
const modalClose    = document.getElementById('modalClose');
const modalPrev     = document.getElementById('modalPrev');
const modalNext     = document.getElementById('modalNext');
const modalBackdrop = document.getElementById('modalBackdrop');

let galleryImages = [];
let currentIndex = 0;

/* Precarga: guarda cada imagen descargada para no bajarla dos veces */
const precargadas = new Map(); // src → Promise (lista para mostrar)

function precargar(src, prioridad = 'low') {
  if (precargadas.has(src)) return precargadas.get(src);
  const img = new Image();
  img.fetchPriority = prioridad;      // 'high' para la que se va a ver ya
  img.decoding = 'async';
  img.src = src;
  const lista = img.decode().catch(() => {}); // lista para pintar sin parpadeo
  precargadas.set(src, lista);
  return lista;
}

function precargarTodas(images) {
  images.forEach((src, i) => precargar(src, i === 0 ? 'high' : 'low'));
}

function openGallery(images, title) {
  galleryImages = images;
  currentIndex = 0;
  modalTitle.textContent = title;
  precargarTodas(images);             // descarga todas en segundo plano
  renderDots();
  showImage(0);
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeGallery() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

let cambioPendiente = 0;

function showImage(i) {
  currentIndex = (i + galleryImages.length) % galleryImages.length;
  const src = galleryImages[currentIndex];
  const turno = ++cambioPendiente;

  // Mientras carga, se atenúa la imagen actual (no queda en blanco)
  modalImage.style.transition = 'opacity .2s';
  modalImage.style.opacity = '0.4';

  precargar(src, 'high').then(() => {
    if (turno !== cambioPendiente) return; // el usuario ya pasó a otra
    modalImage.src = src;
    modalImage.style.opacity = '1';
  });

  // Deja lista también la siguiente y la anterior
  precargar(galleryImages[(currentIndex + 1) % galleryImages.length]);
  precargar(galleryImages[(currentIndex - 1 + galleryImages.length) % galleryImages.length]);

  document.querySelectorAll('.modal-dot').forEach((d, idx) => {
    d.classList.toggle('active', idx === currentIndex);
  });
  // Oculta flechas si solo hay 1 imagen
  const hasMultiple = galleryImages.length > 1;
  modalPrev.style.display = hasMultiple ? 'flex' : 'none';
  modalNext.style.display = hasMultiple ? 'flex' : 'none';
}

function renderDots() {
  modalDots.innerHTML = '';
  if (galleryImages.length <= 1) return;
  galleryImages.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'modal-dot';
    dot.addEventListener('click', () => showImage(i));
    modalDots.appendChild(dot);
  });
}

document.querySelectorAll('.project-row').forEach(row => {
  const imgs = row.dataset.images ? row.dataset.images.split(',') : [];

  // Al acercarse (mouse o dedo) ya empieza a descargar sus imágenes
  const anticipar = () => imgs.forEach(src => precargar(src));
  row.addEventListener('mouseenter', anticipar, { once: true });
  row.addEventListener('touchstart', anticipar, { once: true, passive: true });

  // Click en cada proyecto abre su galería
  row.addEventListener('click', (e) => {
    // Si hizo click en un ícono (GitHub/web), no abrir modal
    if (e.target.closest('.proj-icon') || e.target.closest('a')) return;
    if (imgs.length) openGallery(imgs, row.dataset.title || '');
  });
});

modalClose.addEventListener('click', closeGallery);
modalBackdrop.addEventListener('click', closeGallery);
modalPrev.addEventListener('click', () => showImage(currentIndex - 1));
modalNext.addEventListener('click', () => showImage(currentIndex + 1));

// Teclado: ESC cierra, flechas navegan
document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeGallery();
  if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
  if (e.key === 'ArrowRight') showImage(currentIndex + 1);
});