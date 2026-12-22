/* ЭКРАНСНАБ: интерактив главной страницы */
(function () {
  "use strict";

  document.body.classList.add("js");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- LED-канвас в hero ---------- */
  var canvas = document.getElementById("pxcanvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var GAP = 26;            // шаг сетки «пикселей»
    var DOT = 3;             // размер точки
    var mouse = { x: -9999, y: -9999 };
    var W = 0, H = 0, cols = 0, rows = 0, dpr = 1;
    var running = true;

    function resize() {
      var hero = canvas.parentElement;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.offsetWidth;
      H = hero.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / GAP) + 1;
      rows = Math.ceil(H / GAP) + 1;
    }
    resize();
    window.addEventListener("resize", resize);

    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("pointerleave", function () {
      mouse.x = -9999; mouse.y = -9999;
    });

    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running && !reduced) requestAnimationFrame(frame);
    });

    var t = 0;
    function frame() {
      if (!running) return;
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < cols; i++) {
        for (var j = 0; j < rows; j++) {
          var x = i * GAP, y = j * GAP;
          /* волна яркости: два синуса + затухание к низу */
          var wave = Math.sin(i * 0.35 + t * 1.6) * Math.sin(j * 0.5 - t * 0.9);
          var base = 0.05 + 0.09 * Math.max(0, wave);
          /* свечение вокруг курсора */
          var dx = x - mouse.x, dy = y - mouse.y;
          var d2 = dx * dx + dy * dy;
          var glow = d2 < 32400 ? (1 - Math.sqrt(d2) / 180) : 0;
          var a = Math.min(0.85, base + glow * 0.8);
          var fade = 1 - y / H;                 /* сверху ярче, к низу гаснет */
          a *= 0.35 + 0.65 * fade;
          if (a < 0.03) continue;
          ctx.fillStyle = glow > 0.05
            ? "rgba(255,176,32," + a.toFixed(3) + ")"
            : "rgba(122,150,178," + (a * 0.55).toFixed(3) + ")";
          ctx.fillRect(x, y, DOT, DOT);
        }
      }
      requestAnimationFrame(frame);
    }

    if (reduced) {
      /* статичная сетка без анимации */
      t = 1.2;
      running = false;
      ctx.clearRect(0, 0, W, H);
      for (var i2 = 0; i2 < cols; i2++) {
        for (var j2 = 0; j2 < rows; j2++) {
          ctx.fillStyle = "rgba(122,150,178,0.08)";
          ctx.fillRect(i2 * GAP, j2 * GAP, DOT, DOT);
        }
      }
    } else {
      requestAnimationFrame(frame);
    }
  }

  /* ---------- Подбор шага пикселя ---------- */
  var dist = document.getElementById("dist");
  if (dist) {
    var out = document.getElementById("distOut");
    var pitch = document.getElementById("pitchOut");
    var note = document.getElementById("pitchNote");
    var PITCHES = [1.2, 1.5, 1.8, 2, 2.5, 3, 4, 5, 6, 8, 10];

    var update = function () {
      var m = parseInt(dist.value, 10);
      out.textContent = m;
      /* правило отрасли: дистанция в метрах = шаг в мм; берём ближайший шаг не крупнее дистанции */
      var best = PITCHES[0];
      for (var k = 0; k < PITCHES.length; k++) {
        if (PITCHES[k] <= m) best = PITCHES[k];
      }
      pitch.textContent = "P" + String(best).replace(".", ",");
      var word = (m % 10 === 1 && m % 100 !== 11) ? "метра"
               : "метров";
      if (m === 1) word = "метра";
      note.textContent = "Рекомендуем для просмотра с " + m + " " + word;
      dist.style.setProperty("--fill", ((m - 1) / 29 * 100) + "%");
    };
    dist.addEventListener("input", update);
    update();
  }

  /* ---------- Появление секций при скролле ---------- */
  var toReveal = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    toReveal.forEach(function (el) { io.observe(el); });
  } else {
    toReveal.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector(".burger");
  var mob = document.getElementById("mobmenu");
  if (burger && mob) {
    burger.addEventListener("click", function () {
      var open = mob.classList.toggle("open");
      mob.hidden = false;
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mob.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        mob.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Форма ---------- */

})();
