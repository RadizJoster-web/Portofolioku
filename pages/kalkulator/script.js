/* ================================================================
   FILE: script.js
   TACTICAL CALCULATOR // Raka Pratama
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

    if (saved) html.setAttribute('data-theme', saved);

    btn.addEventListener('click', function () {
      var current = html.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('lf-theme', next);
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
    var speed = prefersReducedMotion ? 1 : 0.22;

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

    function bindInteractive(el) {
      el.addEventListener('mouseenter', function () {
        var isLockTarget = el.hasAttribute('data-target-lock');
        cursor.classList.add(isLockTarget ? 'is-lock' : 'is-hover');
        label.textContent = isLockTarget ? 'EXECUTE' : 'TARGET';
        el.classList.add('aim-focus');
      });
      el.addEventListener('mouseleave', function () {
        cursor.classList.remove('is-hover', 'is-lock');
        el.classList.remove('aim-focus');
      });
    }
    document.querySelectorAll('.interactive').forEach(bindInteractive);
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

  /* ============ SECTION: SCROLL REVEAL ============ */
  (function scrollReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (prefersReducedMotion) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el) { observer.observe(el); });
  })();

  /* ============ SECTION: FLOATING PARTICLES (canvas, lightweight) ============ */
  (function floatingParticles() {
    var canvas = document.getElementById('particles');
    var ctx = canvas.getContext('2d');
    var particles = [];
    var count = prefersReducedMotion ? 0 : (window.innerWidth < 760 ? 22 : 40);

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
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

  /* ============ SECTION: CALCULATOR LOGIC ============ */
  (function calculator() {
    var resultEl = document.getElementById('calc-result');
    var historyEl = document.getElementById('calc-history');
    var keys = document.querySelectorAll('.key');
    var opButtons = document.querySelectorAll('.key-op');

    var current = '0';      /* value currently being typed / shown big */
    var previous = '';      /* the operand waiting for the operator to complete */
    var operator = null;    /* '+', '-', '*', '/' */
    var justEvaluated = false; /* true right after pressing "=" */

    var SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

    function formatNumber(numStr) {
      if (numStr === 'ERR') return numStr;
      var num = parseFloat(numStr);
      if (isNaN(num)) return '0';
      /* avoid floating point noise, keep up to 10 significant digits */
      var rounded = Math.round((num + Number.EPSILON) * 1e10) / 1e10;
      return rounded.toString();
    }

    function updateDisplay() {
      resultEl.textContent = current;
      if (operator && previous !== '') {
        historyEl.textContent = previous + ' ' + SYMBOLS[operator];
      } else if (justEvaluated && previous === '' && historyEl.dataset.lastExpr) {
        historyEl.textContent = historyEl.dataset.lastExpr;
      } else {
        historyEl.textContent = '\u00A0';
      }
    }

    function setError() {
      current = 'ERR';
      operator = null;
      previous = '';
      resultEl.classList.add('is-error');
      historyEl.textContent = 'DIVISION BY ZERO';
      resultEl.textContent = current;
    }

    function clearError() {
      resultEl.classList.remove('is-error');
    }

    function inputNumber(digit) {
      clearError();
      if (current === 'ERR' || justEvaluated) {
        current = digit === '.' ? '0.' : digit;
        justEvaluated = false;
        updateDisplay();
        return;
      }
      if (current === '0' && digit !== '.') {
        current = digit;
      } else {
        if (current.length >= 14) return; /* prevent overflow */
        current += digit;
      }
      updateDisplay();
    }

    function inputDecimal() {
      clearError();
      if (current === 'ERR' || justEvaluated) {
        current = '0.';
        justEvaluated = false;
        updateDisplay();
        return;
      }
      if (!current.includes('.')) current += '.';
      updateDisplay();
    }

    function chooseOperator(op) {
      clearError();
      if (current === 'ERR') return;

      if (operator && previous !== '' && !justEvaluated) {
        compute();
      }
      previous = current;
      operator = op;
      current = '0';
      justEvaluated = false;
      updateDisplay();
      highlightOperator(op);
    }

    function highlightOperator(op) {
      opButtons.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-value') === op);
      });
    }

    function compute() {
      var prevNum = parseFloat(previous);
      var currNum = parseFloat(current);
      if (isNaN(prevNum) || isNaN(currNum) || !operator) return;

      var result;
      switch (operator) {
        case '+': result = prevNum + currNum; break;
        case '-': result = prevNum - currNum; break;
        case '*': result = prevNum * currNum; break;
        case '/':
          if (currNum === 0) { setError(); highlightOperator(null); return; }
          result = prevNum / currNum;
          break;
        default: return;
      }

      var expr = formatNumber(previous) + ' ' + SYMBOLS[operator] + ' ' + formatNumber(current) + ' =';
      historyEl.dataset.lastExpr = expr;
      current = formatNumber(result.toString());
      previous = '';
      operator = null;
      justEvaluated = true;
      highlightOperator(null);
    }

    function percent() {
      clearError();
      if (current === 'ERR') return;
      var num = parseFloat(current);
      if (isNaN(num)) return;
      current = formatNumber((num / 100).toString());
      updateDisplay();
    }

    function backspace() {
      clearError();
      if (current === 'ERR' || justEvaluated) {
        clearAll();
        return;
      }
      current = current.length > 1 ? current.slice(0, -1) : '0';
      updateDisplay();
    }

    function clearAll() {
      clearError();
      current = '0';
      previous = '';
      operator = null;
      justEvaluated = false;
      historyEl.dataset.lastExpr = '';
      highlightOperator(null);
      updateDisplay();
    }

    function flashResult() {
      if (prefersReducedMotion) return;
      resultEl.classList.add('is-flash');
      setTimeout(function () { resultEl.classList.remove('is-flash'); }, 260);
    }

    function pressVisual(el) {
      el.classList.add('is-pressed');
      setTimeout(function () { el.classList.remove('is-pressed'); }, 110);
    }

    /* ---- click handling ---- */
    keys.forEach(function (key) {
      key.addEventListener('click', function () {
        var action = key.getAttribute('data-action');
        var value = key.getAttribute('data-value');

        if (action === 'number') inputNumber(value);
        else if (action === 'decimal') inputDecimal();
        else if (action === 'operator') chooseOperator(value);
        else if (action === 'percent') percent();
        else if (action === 'backspace') backspace();
        else if (action === 'clear') clearAll();
        else if (action === 'equals') { compute(); updateDisplay(); flashResult(); }

        pressVisual(key);
      });
    });

    /* ---- keyboard handling ---- */
    window.addEventListener('keydown', function (e) {
      var key = e.key;
      var matchedEl = null;

      if (key >= '0' && key <= '9') {
        inputNumber(key);
        matchedEl = document.querySelector('.key-num[data-value="' + key + '"]');
      } else if (key === '.') {
        inputDecimal();
        matchedEl = document.querySelector('[data-action="decimal"]');
      } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        chooseOperator(key);
        matchedEl = document.querySelector('.key-op[data-value="' + key + '"]');
      } else if (key === 'Enter' || key === '=') {
        compute(); updateDisplay(); flashResult();
        matchedEl = document.querySelector('.key-equals');
      } else if (key === 'Backspace') {
        backspace();
        matchedEl = document.querySelector('[data-action="backspace"]');
      } else if (key === 'Escape') {
        clearAll();
        matchedEl = document.querySelector('[data-action="clear"]');
      } else if (key === '%') {
        percent();
        matchedEl = document.querySelector('[data-action="percent"]');
      } else {
        return;
      }

      e.preventDefault();
      if (matchedEl) pressVisual(matchedEl);
    });

    updateDisplay();
  })();

})();
