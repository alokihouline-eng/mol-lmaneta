// ── NAV active + scroll header ──────────────────────────
const header = document.querySelector('.site-header');
window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 10);
});

const navLinks = document.querySelectorAll('.main-nav a');
const sections = document.querySelectorAll('section[id]');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { threshold: 0.35 });
sections.forEach(s => observer.observe(s));

// ── Mobile menu ─────────────────────────────────────────
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
  mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('open')));
}

// ── Contact form ─────────────────────────────────────────
const form = document.querySelector('.contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = '✅ تم الإرسال!';
    btn.disabled = true;
    setTimeout(() => { btn.textContent = '📨 إرسال الطلب'; btn.disabled = false; form.reset(); }, 3000);
  });
}

// ── Admin overrides from localStorage ───────────────────
function loadAdminOverrides() {
  try { const r = localStorage.getItem('mm_products_v1'); return r ? JSON.parse(r) : null; } catch { return null; }
}
function getBrandLogo() { return localStorage.getItem('mm_brand_logo_v1'); }
function applyBrandLogo() {
  const data = getBrandLogo();
  document.querySelectorAll('.logo-mark').forEach(c => {
    const img = c.querySelector('.brand-logo');
    const svg = c.querySelector('svg');
    if (!img) return;
    if (data) { img.src = data; img.style.display = 'block'; if (svg) svg.style.display = 'none'; }
    else { img.style.display = 'none'; if (svg) svg.style.display = 'block'; }
  });
}
function applyProductOverrides() {
  const data = loadAdminOverrides();
  if (!data) return;
  Object.keys(data).forEach(id => {
    const card = document.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return;
    if (data[id].img) { const i = card.querySelector('img'); if (i) i.src = data[id].img; }
    if (data[id].title) { const h = card.querySelector('.product-content h3'); if (h) h.textContent = data[id].title; }
    if (data[id].price) { const p = card.querySelector('.product-meta'); if (p) p.textContent = data[id].price; }
  });
}
function is3DEnabled() { return localStorage.getItem('mm_3d_enabled_v1') !== '0'; }

// ── 3D tilt ──────────────────────────────────────────────
function initTilt() {
  document.querySelectorAll('.product-card').forEach(card => {
    const img = card.querySelector('img');
    const content = card.querySelector('.product-content');
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const ry = ((e.clientX - r.left - r.width/2) / (r.width/2)) * -10;
      const rx = ((e.clientY - r.top - r.height/2) / (r.height/2)) * 8;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
      if (img) img.style.transform = 'translateZ(36px) translateY(-6px)';
      if (content) content.style.transform = 'translateZ(22px)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      if (img) img.style.transform = '';
      if (content) content.style.transform = '';
    });
  });
}

// ── Scroll-reveal animations ─────────────────────────────
function initReveal() {
  const els = document.querySelectorAll('.product-card,.service-card,.offer-card,.testimonial-card,.category-card,.feature-card');
  const rv = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        }, i * 60);
        rv.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity .5s ease, transform .5s ease';
    rv.observe(el);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyBrandLogo();
  applyProductOverrides();
  if (is3DEnabled()) initTilt();
  initReveal();
});
