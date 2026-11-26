/* =============================================================
   INTRO CINEMATOGRÁFICA — MIGUEL.OS
   Añade la pantalla de inicio del portátil sobre la hoja de vida
   original sin modificar su contenido ni el muñeco.
   ============================================================= */
(function () {
  "use strict";

  var intro = document.getElementById("intro");
  if (!intro) return;

  var enterBtn = document.getElementById("intro-enter");
  var skipBtn = intro.querySelector("[data-intro-skip]");
  var threeContainer = document.getElementById("intro-3d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var use3D = false;

  var done = false;
  var timers = [];
  var locked = [];

  function later(fn, ms) {
    var id = window.setTimeout(function () {
      timers = timers.filter(function (t) { return t !== id; });
      fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }

  /* El sitio usa scroll suave: se fuerza un salto real al inicio. */
  function jumpTop() {
    var root = document.documentElement;
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }

  /* Bloquea el resto de la página mientras la intro está visible */
  function lockPage() {
    document.body.classList.add("intro-lock");

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    jumpTop();

    Array.prototype.forEach.call(document.body.children, function (node) {
      if (node === intro) return;
      if (node.tagName === "SCRIPT" || node.tagName === "STYLE") return;
      locked.push(node);
      node.setAttribute("inert", "");
      node.setAttribute("aria-hidden", "true");
    });
  }

  function unlockPage() {
    document.body.classList.remove("intro-lock");
    document.body.classList.add("intro-reveal");
    locked.forEach(function (node) {
      node.removeAttribute("inert");
      node.removeAttribute("aria-hidden");
    });
    locked = [];
  }

  function restoreFocus() {
    var target = document.getElementById("inicio") || document.querySelector("main");
    if (!target) return;
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.addEventListener(
      "blur",
      function () { target.removeAttribute("tabindex"); },
      { once: true }
    );
  }

  function reveal() {
    if (done) return;
    done = true;
    clearTimers();

    intro.classList.add("is-done");
    unlockPage();
    jumpTop();

    document.removeEventListener("keydown", onKeyDown, true);
    window.dispatchEvent(new CustomEvent("intro:done"));

    later(function () {
      intro.hidden = true;
      if (window.MiguelLaptop && window.MiguelLaptop.destroy) {
        window.MiguelLaptop.destroy();
      }
      restoreFocus();
    }, reduced ? 0 : 620);
  }

  function enter() {
    if (done) return;
    if (intro.classList.contains("is-entering")) return;

    if (reduced) {
      reveal();
      return;
    }

    intro.classList.add("is-entering");

    if (enterBtn) {
      enterBtn.disabled = true;
      enterBtn.textContent = "ABRIENDO…";
    }

    // Si el portátil 3D original está montado, él controla la apertura y la cámara.
    if (use3D && window.MiguelLaptop) {
      window.MiguelLaptop.enter();
      later(function () { intro.classList.add("is-booting"); }, 2500);
      later(reveal, 4400);
      return;
    }

    later(function () { intro.classList.add("is-zooming"); }, 1200);
    later(function () { intro.classList.add("is-booting"); }, 1800);
    later(reveal, 3350);
  }

  function onKeyDown(event) {
    if (done) return;

    if (event.key === "Escape") {
      event.preventDefault();
      reveal();
      return;
    }

    if (event.key === "Enter" && !event.repeat) {
      var target = event.target;
      var interactive =
        target &&
        target.closest &&
        target.closest("button, a, input, textarea, select");
      if (interactive) return; // deja que el botón haga su trabajo
      event.preventDefault();
      enter();
    }
  }

  /* Arranque */
  intro.hidden = false;
  lockPage();

  /* Monta el portátil 3D ORIGINAL si el equipo lo soporta. */
  function canUse3D() {
    if (reduced || !threeContainer || !window.MiguelLaptop) return false;
    if (window.innerWidth < 1024) return false;
    try {
      var probe = document.createElement("canvas");
      return !!(probe.getContext("webgl2") || probe.getContext("webgl"));
    } catch (error) {
      return false;
    }
  }

  if (canUse3D()) {
    try {
      window.MiguelLaptop.mount(threeContainer, {});
      intro.classList.add("is-3d");
      use3D = true;
    } catch (error) {
      use3D = false;
    }
  }

  if (enterBtn) {
    enterBtn.addEventListener("click", enter);
    try {
      enterBtn.focus({ preventScroll: true });
    } catch (error) {
      enterBtn.focus();
    }
  }

  if (skipBtn) skipBtn.addEventListener("click", reveal);

  document.addEventListener("keydown", onKeyDown, true);

  /* Si algo falla, el sitio nunca queda bloqueado. */
  window.setTimeout(function () {
    if (!done && !intro.classList.contains("is-entering")) {
      intro.classList.add("is-ready");
    }
  }, 60);
})();
