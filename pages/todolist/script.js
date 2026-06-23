/* ================================================================
   FILE: script.js
   OPERATION: TASK FORCE // Raka Pratama
   Cari section dengan Ctrl+F memakai label di komentar header.
   ================================================================ */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  var isTouchDevice = window.matchMedia(
    "(pointer: coarse), (hover: none)",
  ).matches;

  /* ============ SECTION: THEME TOGGLE ============ */
  (function themeToggle() {
    var html = document.documentElement;
    var btn = document.getElementById("theme-toggle");
    var saved = localStorage.getItem("lf-theme");

    if (saved) html.setAttribute("data-theme", saved);

    btn.addEventListener("click", function () {
      var current = html.getAttribute("data-theme");
      var next = current === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("lf-theme", next);
    });
  })();

  /* ============ SECTION: AIM CURSOR / CROSSHAIR ============
     Pakai event delegation supaya tetap terdeteksi pada elemen
     task-item yang dirender ulang secara dinamis. */
  (function aimCursor() {
    if (isTouchDevice) return;

    var cursor = document.getElementById("aim-cursor");
    var label = cursor.querySelector(".aim-label");
    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;
    var renderX = targetX;
    var renderY = targetY;
    var speed = prefersReducedMotion ? 1 : 0.22;
    var hoverEl = null;

    window.addEventListener("mousemove", function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    function loop() {
      renderX += (targetX - renderX) * speed;
      renderY += (targetY - renderY) * speed;
      cursor.style.transform =
        "translate(" + renderX + "px, " + renderY + "px) translate(-50%, -50%)";
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.addEventListener("mouseover", function (e) {
      var el = e.target.closest(".interactive");
      if (!el || el === hoverEl) return;
      hoverEl = el;
      var isLock = el.hasAttribute("data-target-lock");
      cursor.classList.add(isLock ? "is-lock" : "is-hover");
      label.textContent = isLock ? "EXECUTE" : "TARGET";
      el.classList.add("aim-focus");
    });

    document.addEventListener("mouseout", function (e) {
      var el = e.target.closest(".interactive");
      if (!el) return;
      if (el.contains(e.relatedTarget)) return;
      el.classList.remove("aim-focus");
      if (el === hoverEl) {
        hoverEl = null;
        cursor.classList.remove("is-hover", "is-lock");
      }
    });
  })();

  /* ============ SECTION: HUD LIVE STATS (decorative) ============ */
  (function hudStats() {
    var fpsEl = document.getElementById("hud-fps");
    var pingEl = document.getElementById("hud-ping");
    var coordEl = document.getElementById("hud-coord");

    if (!prefersReducedMotion) {
      setInterval(function () {
        fpsEl.textContent = 138 + Math.floor(Math.random() * 10);
        pingEl.textContent = 9 + Math.floor(Math.random() * 9);
      }, 1400);
    }

    window.addEventListener("mousemove", function (e) {
      var x = String(
        Math.floor((e.clientX / window.innerWidth) * 9999),
      ).padStart(4, "0");
      var y = String(
        Math.floor((e.clientY / window.innerHeight) * 9999),
      ).padStart(4, "0");
      coordEl.textContent = "X:" + x + " Y:" + y;
    });
  })();

  /* ============ SECTION: SCROLL REVEAL ============ */
  (function scrollReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (prefersReducedMotion) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );
    items.forEach(function (el) {
      observer.observe(el);
    });
  })();

  /* ============ SECTION: FLOATING PARTICLES (canvas, lightweight) ============ */
  (function floatingParticles() {
    var canvas = document.getElementById("particles");
    var ctx = canvas.getContext("2d");
    var particles = [];
    var count = prefersReducedMotion ? 0 : window.innerWidth < 760 ? 22 : 40;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function colorFromTheme() {
      var theme = document.documentElement.getAttribute("data-theme");
      return theme === "light" ? "0,145,168" : "0,255,255";
    }

    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        vy: Math.random() * 0.18 + 0.04,
        vx: (Math.random() - 0.5) * 0.08,
        a: Math.random() * 0.5 + 0.15,
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var rgb = colorFromTheme();
      particles.forEach(function (p) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + rgb + "," + p.a + ")";
        ctx.fill();
      });
      if (count > 0) requestAnimationFrame(draw);
    }
    if (count > 0) requestAnimationFrame(draw);
  })();

  /* ============ SECTION: TODOLIST LOGIC ============ */
  (function todolist() {
    var STORAGE_KEY = "lf-todos";

    var inputEl = document.getElementById("task-input");
    var addBtn = document.getElementById("task-add");
    var listEl = document.getElementById("task-list");
    var emptyEl = document.getElementById("task-empty");
    var countEl = document.getElementById("task-count");
    var clearBtn = document.getElementById("clear-completed");
    var filterTabs = document.querySelectorAll(".filter-tab");

    var currentFilter = "all";
    var draggingId = null;

    var CHECK_SVG =
      '<svg viewBox="0 0 24 24" fill="none"><path d="M4 12.5l5 5L20 6.5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    function loadTasks() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (err) {
        /* fall through to seed data */
      }
      return [
        { id: 1001, text: "Riset komponen UI baru", done: true },
        { id: 1002, text: "Refactor state management cart", done: false },
        { id: 1003, text: "Push update ke staging", done: false },
        { id: 1004, text: "Review pull request tim", done: true },
      ];
    }

    function saveTasks() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    var tasks = loadTasks();

    function escapeHTML(str) {
      var div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    function getFiltered() {
      if (currentFilter === "active")
        return tasks.filter(function (t) {
          return !t.done;
        });
      if (currentFilter === "completed")
        return tasks.filter(function (t) {
          return t.done;
        });
      return tasks;
    }

    function render() {
      var filtered = getFiltered();

      listEl.innerHTML = filtered
        .map(function (t) {
          return (
            '<li class="task-item' +
            (t.done ? " is-done" : "") +
            '" draggable="true" data-id="' +
            t.id +
            '">' +
            '<button class="task-toggle interactive" aria-label="Tandai selesai">' +
            '<span class="task-toggle-check">' +
            CHECK_SVG +
            "</span>" +
            "</button>" +
            '<span class="task-text">' +
            escapeHTML(t.text) +
            "</span>" +
            '<span class="task-drag interactive" aria-hidden="true" title="Geser untuk reorder">&#10074;&#10074;</span>' +
            '<button class="task-delete interactive" data-target-lock aria-label="Hapus misi">&times;</button>' +
            "</li>"
          );
        })
        .join("");

      emptyEl.hidden = filtered.length !== 0;

      var remaining = tasks.filter(function (t) {
        return !t.done;
      }).length;
      countEl.textContent =
        remaining + (remaining === 1 ? " misi tersisa" : " misi tersisa");
    }

    function addTask() {
      var value = inputEl.value.trim();
      if (!value) return;
      tasks.push({ id: Date.now(), text: value, done: false });
      inputEl.value = "";
      saveTasks();
      render();
      inputEl.focus();
    }

    function toggleTask(id) {
      var task = tasks.find(function (t) {
        return String(t.id) === String(id);
      });
      if (!task) return;
      task.done = !task.done;
      saveTasks();
      render();
    }

    function deleteTask(id) {
      tasks = tasks.filter(function (t) {
        return String(t.id) !== String(id);
      });
      saveTasks();
      render();
    }

    function reorderTasks(draggedId, targetId) {
      var fromIndex = tasks.findIndex(function (t) {
        return String(t.id) === String(draggedId);
      });
      var toIndex = tasks.findIndex(function (t) {
        return String(t.id) === String(targetId);
      });
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
      var moved = tasks.splice(fromIndex, 1)[0];
      tasks.splice(toIndex, 0, moved);
      saveTasks();
      render();
    }

    /* ---- add task ---- */
    addBtn.addEventListener("click", addTask);
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") addTask();
    });

    /* ---- filter tabs ---- */
    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        filterTabs.forEach(function (t) {
          t.classList.remove("is-active");
        });
        tab.classList.add("is-active");
        currentFilter = tab.getAttribute("data-filter");
        render();
      });
    });

    /* ---- clear completed ---- */
    clearBtn.addEventListener("click", function () {
      tasks = tasks.filter(function (t) {
        return !t.done;
      });
      saveTasks();
      render();
    });

    /* ---- list interactions: toggle / delete (event delegation) ---- */
    listEl.addEventListener("click", function (e) {
      var li = e.target.closest(".task-item");
      if (!li) return;
      var id = li.getAttribute("data-id");

      if (e.target.closest(".task-toggle")) toggleTask(id);
      else if (e.target.closest(".task-delete")) deleteTask(id);
    });

    /* ---- drag & drop reorder ---- */
    listEl.addEventListener("dragstart", function (e) {
      var li = e.target.closest(".task-item");
      if (!li) return;
      draggingId = li.getAttribute("data-id");
      li.classList.add("is-dragging");
    });

    listEl.addEventListener("dragend", function (e) {
      var li = e.target.closest(".task-item");
      if (li) li.classList.remove("is-dragging");
      listEl.querySelectorAll(".is-dragover").forEach(function (el) {
        el.classList.remove("is-dragover");
      });
    });

    listEl.addEventListener("dragover", function (e) {
      e.preventDefault();
      var li = e.target.closest(".task-item");
      if (!li) return;
      li.classList.add("is-dragover");
    });

    listEl.addEventListener("dragleave", function (e) {
      var li = e.target.closest(".task-item");
      if (li) li.classList.remove("is-dragover");
    });

    listEl.addEventListener("drop", function (e) {
      e.preventDefault();
      var li = e.target.closest(".task-item");
      if (!li) return;
      li.classList.remove("is-dragover");
      var targetId = li.getAttribute("data-id");
      if (draggingId && targetId && draggingId !== targetId)
        reorderTasks(draggingId, targetId);
      draggingId = null;
    });

    render();
  })();
})();
