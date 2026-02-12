/* =========================
   script.js for Kokomeh Unique Children Foundation
   ========================= */

/* Helper shortcuts */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* -------------------------
   THEME TOGGLE + PERSISTENCE
   ------------------------- */
(function themeToggle(){
  const btn = $('#toggleTheme');
  const STORAGE_KEY = 'kokomeh_theme';
  function applyTheme(theme){
    if(theme === 'dark') document.body.classList.add('dark');
    else document.body.classList.remove('dark');
    if(btn) btn.textContent = document.body.classList.contains('dark') ? '☀' : '🌙';
  }
  // init
  const saved = localStorage.getItem(STORAGE_KEY) || 'light';
  applyTheme(saved);

  if(btn){
    btn.addEventListener('click', () => {
      const newTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(newTheme);
      localStorage.setItem(STORAGE_KEY, newTheme);
    });
  }
})();

/* -------------------------
   SMOOTH NAVIGATION (anchors)
   ------------------------- */
(function smoothNav(){
  const links = $$('nav a[href^="#"]');
  if(links.length === 0) return;
  links.forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = a.getAttribute('href');
      const target = document.querySelector(id);
      if(target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* -------------------------
   REVEAL ON SCROLL (intersection observer)
   ------------------------- */
(function revealOnScroll(){
  const reveals = $$('.reveal, .card, .program-card, .team-card, .slide');
  if(reveals.length === 0) return;
  const obs = new IntersectionObserver((entries, ob) => {
    entries.forEach(ent => {
      if(ent.isIntersecting){
        ent.target.classList.add('active');
        // do not unobserve cards that should animate again; unobserve reveal to boost perf
        if(ent.target.classList.contains('reveal')) ob.unobserve(ent.target);
      }
    });
  }, { threshold: 0.18 });
  reveals.forEach(r => obs.observe(r));
})();

/* -------------------------
   COUNTERS (animate when visible)
   Elements: <h1 class="counter" data-target="150">0</h1>
   ------------------------- */
(function counters(){
  const counters = $$('.counter');
  if(counters.length === 0) return;
  const speed = 1800; // ms duration
  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target')) || 0;
        const start = performance.now();
        const from = 0;
        function update(now){
          const elapsed = now - start;
          const progress = Math.min(elapsed / speed, 1);
          const value = Math.floor(from + (target - from) * easeOutCubic(progress));
          el.textContent = value.toLocaleString();
          if(progress < 1) requestAnimationFrame(update);
          else {
            el.textContent = target.toLocaleString();
            o.unobserve(el);
          }
        }
        requestAnimationFrame(update);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => obs.observe(c));

  function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }
})();

/* -------------------------
   TESTIMONIAL SLIDER (auto + keyboard)
   Structure: .testimonial-slider > .slide (one has .active)
   ------------------------- */
(function testimonialSlider(){
  const slider = $('.testimonial-slider');
  if(!slider) return;
  const slides = $$('.testimonial-slider .slide');
  if(slides.length === 0) return;
  let idx = slides.findIndex(s => s.classList.contains('active'));
  if(idx < 0) idx = 0;
  let timer = null;
  const interval = 5000;

  function show(i){
    slides.forEach((s, k) => s.classList.toggle('active', k === i));
    idx = i;
  }
  function next(){
    show((idx + 1) % slides.length);
  }
  function start(){
    stop();
    timer = setInterval(next, interval);
  }
  function stop(){
    if(timer) { clearInterval(timer); timer = null; }
  }

  // start auto play
  start();

  // pause on hover
  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);

  // keyboard support
  document.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowRight') next();
    if(e.key === 'ArrowLeft') show((idx - 1 + slides.length) % slides.length);
  });
})();

/* -------------------------
   LIGHTBOX (dynamic overlay)
   - opens when clicking any gallery .card img or .gallery img
   - supports next/prev via arrow keys
   ------------------------- */
(function lightbox(){
  // gather gallery images
  const galleryImgs = $$('img'); // we'll filter images inside gallery sections/cards
  const gallery = galleryImgs.filter(i => i.closest('.gallery-grid') || i.closest('.gallery') || i.closest('.card') || i.closest('.gallery-section'));
  if(gallery.length === 0) return;

  // create overlay elements
  const overlay = document.createElement('div');
  overlay.id = 'k-lightbox-overlay';
  overlay.style.cssText = [
    'position:fixed','inset:0','display:none','align-items:center','justify-content:center',
    'background:rgba(0,0,0,0.85)','z-index:99999','padding:30px'
  ].join(';');

  const img = document.createElement('img');
  img.style.maxWidth = '92%';
  img.style.maxHeight = '92%';
  img.style.borderRadius = '10px';
  img.style.boxShadow = '0 20px 60px rgba(0,0,0,0.6)';
  overlay.appendChild(img);

  // close btn (simple)
  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '✕';
  closeBtn.setAttribute('aria-label','Close image');
  closeBtn.style.cssText = 'position:absolute;top:20px;right:24px;font-size:30px;background:transparent;color:white;border:0;cursor:pointer';
  overlay.appendChild(closeBtn);

  document.body.appendChild(overlay);

  let currentIndex = -1;
  const imgs = gallery;

  function open(i){
    currentIndex = i;
    img.src = imgs[i].src;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    img.focus && img.focus();
  }
  function close(){
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  }
  function next(){
    if(currentIndex < 0) return;
    currentIndex = (currentIndex + 1) % imgs.length;
    img.src = imgs[currentIndex].src;
  }
  function prev(){
    if(currentIndex < 0) return;
    currentIndex = (currentIndex - 1 + imgs.length) % imgs.length;
    img.src = imgs[currentIndex].src;
  }

  imgs.forEach((el, i) => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', (e) => {
      e.preventDefault();
      open(i);
    });
  });

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if(e.target === overlay) close();
  });

  document.addEventListener('keydown', (e) => {
    if(overlay.style.display !== 'flex') return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowRight') next();
    if(e.key === 'ArrowLeft') prev();
  });
})();

/* -------------------------
   CONTACT FORM (simple front-end handling)
   .contact-form => inputs and textarea inside
   ------------------------- */
(function contactForm(){
  const form = $('.contact-form');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // basic validation
    const name = form.querySelector('input[type="text"]');
    const email = form.querySelector('input[type="email"]');
    const msg = form.querySelector('textarea');

    if(!name.value.trim() || !email.value.trim() || !msg.value.trim()){
      alert('Please fill all fields before sending.');
      return;
    }

    // show tiny success message and reset
    const orig = form.querySelector('button[type="submit"]') || form.querySelector('button');
    const oldText = orig ? orig.textContent : 'Sent';
    if(orig) orig.textContent = 'Sending...';
    setTimeout(() => {
      if(orig) orig.textContent = 'Message Sent!';
      alert('Thank you — your message was recorded (demo). We will contact you soon.');
      form.reset();
      setTimeout(() => { if(orig) orig.textContent = oldText; }, 1600);
    }, 900);
  });
})();

/* -------------------------
   NEWSLETTER (simple stub)
   .newsletter input + button
   ------------------------- */
(function newsletter(){
  const section = $('.newsletter');
  if(!section) return;
  const input = $('input[type="email"]', section);
  const btn = $('button', section);
  if(!input || !btn) return;
  btn.addEventListener('click', () => {
    const v = input.value.trim();
    if(!v || v.indexOf('@') === -1){
      alert('Please enter a valid email address.');
      return;
    }
    // fake subscribe
    btn.textContent = 'Subscribed ✓';
    input.value = '';
    setTimeout(() => btn.textContent = 'Subscribe', 2200);
  });
})();

/* -------------------------
   HERO CTA (scroll to mission)
   .hero-btn
   ------------------------- */
(function heroCTA(){
  const heroBtn = $('.hero-btn');
  const mission = $('#mission') || $('#about') || $('.info-section');
  if(heroBtn && mission){
    heroBtn.addEventListener('click', (e) => {
      e.preventDefault();
      mission.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
})();

/* -------------------------
   DONATE FLOATING (scroll to contact/support)
   .donate-floating anchor
   ------------------------- */
(function donateFloat(){
  const donate = $('.donate-floating');
  const contact = $('#contact') || $('.contact-section') || $('.support-section');
  if(!donate || !contact) return;
  donate.addEventListener('click', (e) => {
    e.preventDefault();
    contact.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

/* -------------------------
   SCROLL PROGRESS (top thin bar)
   - element with id #scroll-bar (optional)
   ------------------------- */
(function scrollProgress(){
  const bar = $('#scroll-bar');
  if(!bar) return;
  function update(){
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) : 0;
    bar.style.width = Math.min(100, pct * 100) + '%';
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();

/* -------------------------
   SMALL UX POLISH: lazy reveal on load for visible elements
   ------------------------- */
(function initialReveal(){
  // simple stagger for the first screen
  const els = $$('.hero, .title, .subtitle, .hero-btn, .info-section .info-card');
  els.forEach((el, i) => {
    el.style.opacity = 0;
    el.style.transform = 'translateY(10px)';
    setTimeout(()=> {
      el.style.transition = 'all .6s cubic-bezier(.2,.9,.3,1)';
      el.style.opacity = 1;
      el.style.transform = 'translateY(0)';
    }, 220 + i * 80);
  });
})();

/* -------------------------
   Accessibility small helpers
   ------------------------- */
// Make sure focusable cards are keyboard-activated to open lightbox
(function keyboardGallerySupport(){
  const galleryCards = $$('.card');
  if(!galleryCards || galleryCards.length === 0) return;
  galleryCards.forEach(card => {
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' ') {
        // try to find an img inside and 'click' it
        const img = $('img', card);
        if(img) img.click();
      }
    });
  });
})();

/* End of script.js */