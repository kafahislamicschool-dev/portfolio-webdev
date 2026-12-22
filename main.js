/* Riva Imanudin — Portfolio interactions */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var nav = document.getElementById('nav');
  var pillnav = document.getElementById('pillnav');
  var burger = document.getElementById('burger');
  var progress = document.getElementById('progress');
  var links = pillnav ? Array.prototype.slice.call(pillnav.querySelectorAll('a')) : [];

  /* ---------------- scroll progress ---------------- */
  function paintProgress() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, pct)) + '%';
  }

  /* ---------------- scroll spy ----------------
     Sections are ordered by their position in the document, not by the
     order of the nav links. Taking "the last one that passed" only works
     if the array is sorted by offsetTop. */
  var sections = links
    .map(function (a) {
      var id = a.getAttribute('href');
      var el = id && id.charAt(0) === '#' ? document.querySelector(id) : null;
      return el ? { link: a, el: el } : null;
    })
    .filter(Boolean)
    .sort(function (a, b) {
      return a.el.getBoundingClientRect().top + window.scrollY -
             (b.el.getBoundingClientRect().top + window.scrollY);
    });

  function spy() {
    if (!sections.length) return;
    var probe = window.scrollY + 140;
    var active = sections[0];

    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].el.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) active = sections[i];
    }

    // Bottom of the page: the last section must win even if it is short.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      active = sections[sections.length - 1];
    }

    for (var j = 0; j < sections.length; j++) {
      sections[j].link.classList.toggle('on', sections[j] === active);
    }
  }

  /* ---------------- nav state ---------------- */
  function onScroll() {
    if (nav) nav.classList.toggle('stuck', window.scrollY > 24);
    paintProgress();
    spy();
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      ticking = false;
    });
  }, { passive: true });

  /* ---------------- mobile menu ---------------- */
  function setMenu(open) {
    if (!pillnav || !burger) return;
    pillnav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  }

  if (burger) {
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!pillnav.classList.contains('open'));
    });
  }

  links.forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  document.addEventListener('click', function (e) {
    if (!pillnav || !pillnav.classList.contains('open')) return;
    if (pillnav.contains(e.target) || (burger && burger.contains(e.target))) return;
    setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------------- reveal on scroll ---------------- */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.rv'));

  if (reduce || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    // Stagger siblings inside the same parent so a grid arrives in sequence
    // instead of all at once.
    var seen = new Map();
    revealables.forEach(function (el) {
      var p = el.parentNode;
      var n = seen.get(p) || 0;
      seen.set(p, n + 1);
      el.style.transitionDelay = Math.min(n * 70, 350) + 'ms';
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- footer year ---------------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ---------------- init ---------------- */
  onScroll();
})();

/* ---------------- project popup ---------------- */
(function(){
  var modal = document.getElementById('pmodal');
  if(!modal) return;
  var titleEl = document.getElementById('pmodal-title');
  var bodyEl  = document.getElementById('pmodal-body');
  var cards = document.querySelectorAll('.ppopup[data-full]');

  function open(card){
    var h = card.querySelector('h3,h4');
    titleEl.textContent = h ? h.textContent : 'Detail Proyek';
    bodyEl.innerHTML = card.getAttribute('data-full');
    var im = document.getElementById('pmodal-img');
    if(im){ var src = card.getAttribute('data-img'); im.src = src || ''; im.style.display = src ? '' : 'none'; }
    modal.classList.add('open');
    document.body.classList.add('pmodal-lock');
  }
  function close(){
    modal.classList.remove('open');
    document.body.classList.remove('pmodal-lock');
  }

  cards.forEach(function(c){
    c.setAttribute('tabindex','0');
    c.addEventListener('click', function(e){
      if(e.target.closest('a')) return;
      open(c);
    });
    c.addEventListener('keydown', function(e){
      if(e.key==='Enter' || e.key===' '){ e.preventDefault(); open(c); }
    });
  });

  modal.addEventListener('click', function(e){
    if(e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape' && modal.classList.contains('open')) close();
  });
})();


  /* ---------------- language switcher ---------------- */
  var langBtns = document.querySelectorAll('.lang-btn');
  function setLang(lang){
    document.documentElement.setAttribute('lang', lang);
    langBtns.forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-lang')===lang);
      b.setAttribute('aria-pressed', b.getAttribute('data-lang')===lang ? 'true' : 'false');
    });
    try{ localStorage.setItem('site-lang', lang); }catch(e){}
  }
  if(langBtns.length){
    var saved = null;
    try{ saved = localStorage.getItem('site-lang'); }catch(e){}
    if(saved==='en'||saved==='id') setLang(saved);
    langBtns.forEach(function(b){
      b.addEventListener('click', function(){ setLang(b.getAttribute('data-lang')); });
    });
  }
