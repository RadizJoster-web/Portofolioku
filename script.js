/* ================================================================
   FILE: script.js
   PORTOFOLIO FPS // Raka Pratama
   Cari section dengan Ctrl+F memakai label di komentar header.
   ================================================================ */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouchDevice = window.matchMedia('(pointer: coarse), (hover: none)').matches;

  /* ============ SECTION: THEME TOGGLE ============ */
  (function themeToggle() {
    var html = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    var saved = localStorage.getItem('lf-theme');

    if (saved) {
      html.setAttribute('data-theme', saved);
    }

    btn.addEventListener('click', function () {
      var current = html.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('lf-theme', next);
    });
  })();

  /* ============ SECTION: MOBILE NAV MENU ============ */
  (function mobileMenu() {
    var menuBtn = document.getElementById('menu-toggle');
    var navLinks = document.querySelector('.nav-links');

    menuBtn.addEventListener('click', function () {
      menuBtn.classList.toggle('is-open');
      navLinks.classList.toggle('is-open');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuBtn.classList.remove('is-open');
        navLinks.classList.remove('is-open');
      });
    });
  })();

  /* ============ SECTION: AIM CURSOR / CROSSHAIR ============ */
  (function aimCursor() {
    if (isTouchDevice) return;

    var cursor = document.getElementById('aim-cursor');
    var label = cursor.querySelector('.aim-label');
    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;
    var renderX = targetX;
    var renderY = targetY;
    var speed = prefersReducedMotion ? 1 : 0.22; /* lerp factor: smooth follow */

    window.addEventListener('mousemove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    function loop() {
      renderX += (targetX - renderX) * speed;
      renderY += (targetY - renderY) * speed;
      cursor.style.transform = 'translate(' + renderX + 'px, ' + renderY + 'px) translate(-50%, -50%)';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    /* detect interactive elements -> focus effect on AIM + element itself */
    var interactiveEls = document.querySelectorAll('.interactive');

    interactiveEls.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var isLockTarget = el.hasAttribute('data-target-lock');
        cursor.classList.add(isLockTarget ? 'is-lock' : 'is-hover');
        label.textContent = isLockTarget ? 'LOCKED' : 'TARGET';
        el.classList.add('aim-focus');
        if (isLockTarget) el.classList.add('is-locked');
      });
      el.addEventListener('mouseleave', function () {
        cursor.classList.remove('is-hover', 'is-lock');
        el.classList.remove('aim-focus', 'is-locked');
      });
    });
  })();

  /* ============ SECTION: HUD LIVE STATS (decorative) ============ */
  (function hudStats() {
    var fpsEl = document.getElementById('hud-fps');
    var pingEl = document.getElementById('hud-ping');
    var coordEl = document.getElementById('hud-coord');

    if (!prefersReducedMotion) {
      setInterval(function () {
        fpsEl.textContent = 138 + Math.floor(Math.random() * 10);
        pingEl.textContent = 9 + Math.floor(Math.random() * 9);
      }, 1400);
    }

    window.addEventListener('mousemove', function (e) {
      var x = String(Math.floor((e.clientX / window.innerWidth) * 9999)).padStart(4, '0');
      var y = String(Math.floor((e.clientY / window.innerHeight) * 9999)).padStart(4, '0');
      coordEl.textContent = 'X:' + x + ' Y:' + y;
    });
  })();

  /* ============ SECTION: NAVBAR SCROLL STATE ============ */
  (function navbarScroll() {
    var navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function () {
      navbar.style.boxShadow = window.scrollY > 12 ? '0 6px 24px rgba(0,0,0,0.35)' : 'none';
    }, { passive: true });
  })();

  /* ============ SECTION: SCROLL REVEAL (IntersectionObserver) ============ */
  (function scrollReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (prefersReducedMotion) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var delay = (i % 4) * 90; /* staggered reveal */
          setTimeout(function () {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { observer.observe(el); });
  })();

  /* ============ SECTION: SKILL BAR FILL ANIMATION ============ */
  (function skillBars() {
    var fills = document.querySelectorAll('.skill-fill');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var level = el.getAttribute('data-level') || '0';
          el.style.setProperty('--w', level + '%');
          el.classList.add('is-filled');
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.4 });

    fills.forEach(function (el) { observer.observe(el); });
  })();

  /* ============ SECTION: ABOUT STAT COUNTERS ============ */
  (function statCounters() {
    var counters = document.querySelectorAll('.counter');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-target'), 10);
        var duration = prefersReducedMotion ? 0 : 1100;
        var startTime = null;

        function tick(now) {
          if (startTime === null) startTime = now;
          var progress = duration === 0 ? 1 : Math.min((now - startTime) / duration, 1);
          el.textContent = Math.floor(progress * target);
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { observer.observe(el); });
  })();

  /* ============ SECTION: HERO PARALLAX (mouse-based) ============ */
  (function heroParallax() {
    if (prefersReducedMotion || isTouchDevice) return;
    var radar = document.querySelector('.radar');
    var frame = document.querySelector('.hero-frame');
    var hero = document.querySelector('.hero');
    if (!hero) return;

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;

      if (radar) radar.style.transform = 'translateY(-50%) translate(' + (px * -16) + 'px,' + (py * -16) + 'px)';
      if (frame) frame.style.transform = 'translate(' + (px * 10) + 'px,' + (py * 10) + 'px)';
    });
  })();

  /* ============ SECTION: FLOATING PARTICLES (canvas, lightweight) ============ */
  (function floatingParticles() {
    var canvas = document.getElementById('particles');
    var ctx = canvas.getContext('2d');
    var particles = [];
    var count = prefersReducedMotion ? 0 : (window.innerWidth < 760 ? 28 : 55);

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function colorFromTheme() {
      var theme = document.documentElement.getAttribute('data-theme');
      return theme === 'light' ? '0,145,168' : '0,255,255';
    }

    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        vy: Math.random() * 0.18 + 0.04,
        vx: (Math.random() - 0.5) * 0.08,
        a: Math.random() * 0.5 + 0.15
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var rgb = colorFromTheme();
      particles.forEach(function (p) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',' + p.a + ')';
        ctx.fill();
      });
      if (count > 0) requestAnimationFrame(draw);
    }
    if (count > 0) requestAnimationFrame(draw);
  })();

  /* ============ SECTION: TERMINAL TYPED EFFECT (Contact) ============ */
  (function terminalTyped() {
    var el = document.getElementById('terminal-typed');
    if (!el) return;
    var fullText = '> Connection established. Operator status: ONLINE. Ready to collaborate.';

    if (prefersReducedMotion) {
      el.textContent = fullText;
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var i = 0;
        var typer = setInterval(function () {
          el.textContent = fullText.slice(0, i);
          i++;
          if (i > fullText.length) clearInterval(typer);
        }, 22);
        observer.unobserve(el);
      });
    }, { threshold: 0.3 });
    observer.observe(el);
  })();

})();
