/* =============================================================
   MIGUEL BORDA · PORTAFOLIO
   scene3d.js — Objetos 3D dibujados en canvas
   -------------------------------------------------------------
   Un renderizador propio, sin dependencias:
   · Cubo        → Sobre mí
   · Pila        → Experiencia
   · Gema        → Proyectos
   · Toro        → Habilidades
   · Sobre       → Contacto
   -------------------------------------------------------------
   Respeta prefers-reduced-motion, pausa fuera del viewport
   y escucha el puntero para un parallax suave.
   ============================================================= */
(function () {
  "use strict";

  var nodes = Array.prototype.slice.call(
    document.querySelectorAll(".scene3d[data-scene]")
  );
  if (!nodes.length) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TAU = Math.PI * 2;
  var DIST = 3.8;

  /* -----------------------------------------------------------
     Geometrías básicas
     ----------------------------------------------------------- */
  function makeBox(w, h, d) {
    var x = w / 2, y = h / 2, z = d / 2;
    return {
      verts: [
        [-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z],
        [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]
      ],
      faces: [
        [0, 1, 2, 3], [4, 5, 6, 7],
        [0, 1, 5, 4], [3, 2, 6, 7],
        [0, 3, 7, 4], [1, 2, 6, 5]
      ]
    };
  }

  function makeOcta(h, r) {
    return {
      verts: [
        [0, h, 0], [r, 0, 0], [0, 0, r],
        [-r, 0, 0], [0, 0, -r], [0, -h, 0]
      ],
      faces: [
        [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
        [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
      ]
    };
  }

  function makeTorus(R, r, seg, ring) {
    var verts = [], faces = [], i, j, u, v;
    for (i = 0; i < seg; i++) {
      u = (i / seg) * TAU;
      for (j = 0; j < ring; j++) {
        v = (j / ring) * TAU;
        verts.push([
          (R + r * Math.cos(v)) * Math.cos(u),
          r * Math.sin(v),
          (R + r * Math.cos(v)) * Math.sin(u)
        ]);
      }
    }
    for (i = 0; i < seg; i++) {
      for (j = 0; j < ring; j++) {
        faces.push([
          i * ring + j,
          ((i + 1) % seg) * ring + j,
          ((i + 1) % seg) * ring + (j + 1) % ring,
          i * ring + (j + 1) % ring
        ]);
      }
    }
    return { verts: verts, faces: faces };
  }

  /* -----------------------------------------------------------
     Escenas: cada una devuelve piezas con su propia transformación
     ----------------------------------------------------------- */
  var builders = {
    cube: function () {
      return [{ shape: makeBox(1.55, 1.55, 1.55) }];
    },

    stack: function (t) {
      var parts = [];
      var sizes = [1.5, 1.72, 1.3];
      for (var i = 0; i < 3; i++) {
        parts.push({
          shape: makeBox(sizes[i], 0.24, sizes[i]),
          offset: [0, -0.58 + i * 0.55 + Math.sin(t * 0.9 + i * 0.7) * 0.07, 0],
          ry: i * 0.16,
          alpha: 0.9 - i * 0.12
        });
      }
      return parts;
    },

    gem: function () {
      return [{ shape: makeOcta(1.45, 0.98), offset: [0, 0, 0] }];
    },

    torus: function () {
      return [{ shape: makeTorus(0.95, 0.36, 22, 9) }];
    },

    envelope: function (t) {
      var open = 0.5 + 0.5 * Math.sin(t * 0.55 - 1.1);
      var a = 0.06 + open * 2.15;
      var hx = 0.56, hz = 0.1;
      var cos = Math.cos(a), sin = Math.sin(a);

      function flapPoint(x, y) {
        var dy = y - hx;
        return [x, hx + dy * cos, hz + dy * sin];
      }

      var body = makeBox(1.82, 1.12, 0.18);
      var flap = {
        verts: [
          flapPoint(-0.91, 0.56),
          flapPoint(0.91, 0.56),
          flapPoint(0, -0.44)
        ],
        faces: [[0, 1, 2]]
      };
      var paper = makeBox(1.5, 0.94, 0.05);

      var LIME = [202, 242, 75];
      var LIME_DARK = [154, 196, 42];
      var PAPER = [249, 249, 244];
      var INK = [11, 11, 12];

      return [
        { shape: paper, offset: [0, -0.18 + open * 0.8, 0.04], alpha: 0.98, fill: PAPER, edge: INK },
        { shape: body, offset: [0, 0, 0], alpha: 0.92, fill: LIME },
        { shape: flap, offset: [0, 0, 0], alpha: 1, fill: LIME_DARK }
      ];
    }
  };

  /* -----------------------------------------------------------
     Paletas (se adaptan al fondo de la sección)
     ----------------------------------------------------------- */
  var PALETTES = {
    lime: { fill: [202, 242, 75], edge: [11, 11, 12], base: 0.26, range: 0.5, edgeAlpha: 0.72 },
    ink: { fill: [12, 12, 14], edge: [202, 242, 75], base: 0.52, range: 0.4, edgeAlpha: 0.6 }
  };

  /* -----------------------------------------------------------
     Utilidades de transformación
     ----------------------------------------------------------- */
  function rotateX(v, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  }
  function rotateY(v, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }

  /* -----------------------------------------------------------
     Estado por escena
     ----------------------------------------------------------- */
  var scenes = nodes.map(function (el) {
    var canvas = el.querySelector("canvas");
    return {
      el: el,
      canvas: canvas,
      ctx: canvas ? canvas.getContext("2d") : null,
      type: el.getAttribute("data-scene"),
      tone: el.getAttribute("data-tone") === "ink" ? "ink" : "lime",
      visible: false,
      w: 0,
      h: 0
    };
  }).filter(function (s) { return s.ctx; });

  if (!scenes.length) return;

  function resize(scene) {
    var rect = scene.el.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    if (w === scene.w && h === scene.h) return;
    scene.w = w;
    scene.h = h;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    scene.canvas.width = Math.round(w * dpr);
    scene.canvas.height = Math.round(h * dpr);
    scene.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* -----------------------------------------------------------
     Dibujo de una escena
     ----------------------------------------------------------- */
  function render(scene, time) {
    var ctx = scene.ctx;
    var w = scene.w, h = scene.h;
    if (!w || !h) return;

    ctx.clearRect(0, 0, w, h);

    var builder = builders[scene.type];
    if (!builder) return;

    var pal = PALETTES[scene.tone];
    var parts = builder(time);
    var cx = w / 2;
    var cy = h / 2 + Math.sin(time * 0.75) * Math.min(w, h) * 0.018;
    var scale = Math.min(w, h) * 0.34;

    var rotY = time * 0.34 + pointer.x * 0.55;
    var rotX = pointer.y * 0.38;
    if (scene.type === "cube") rotX += -0.34 + Math.sin(time * 0.5) * 0.1;
    if (scene.type === "gem") rotX += 0.12;
    if (scene.type === "stack") rotX += 0.2 + Math.sin(time * 0.45) * 0.06;
    if (scene.type === "torus") rotX += 1.08 + Math.sin(time * 0.4) * 0.12;
    if (scene.type === "envelope") {
      rotY = Math.sin(time * 0.4) * 0.42 + pointer.x * 0.45;
      rotX = -0.08 + pointer.y * 0.25;
    }

    var polys = [];
    var i, j, k;

    for (i = 0; i < parts.length; i++) {
      var part = parts[i];
      var shape = part.shape;
      var rot = part.ry || 0;
      var off = part.offset || [0, 0, 0];
      var alphaMod = part.alpha == null ? 1 : part.alpha;
      var pts = [];

      for (j = 0; j < shape.verts.length; j++) {
        var v = shape.verts[j];
        if (rot) v = rotateY(v, rot);
        v = [v[0] + off[0], v[1] + off[1], v[2] + off[2]];
        v = rotateX(v, rotX);
        v = rotateY(v, rotY);

        var persp = DIST / (DIST - v[2]);
        pts.push([
          cx + v[0] * scale * persp,
          cy - v[1] * scale * persp,
          v[2]
        ]);
      }

      for (j = 0; j < shape.faces.length; j++) {
        var face = shape.faces[j];
        var zSum = 0;
        var fp = [];
        for (k = 0; k < face.length; k++) {
          fp.push(pts[face[k]]);
          zSum += pts[face[k]][2];
        }

        // Normal en pantalla: sirve para sombrear caras vistas de canto
        var ax = fp[1][0] - fp[0][0], ay = fp[1][1] - fp[0][1];
        var bx = fp[2][0] - fp[0][0], by = fp[2][1] - fp[0][1];
        var la = Math.hypot(ax, ay) || 1;
        var lb = Math.hypot(bx, by) || 1;
        var shade = Math.min(1, Math.abs(ax * by - ay * bx) / (la * lb));

        polys.push({
          pts: fp,
          z: zSum / face.length,
          shade: shade,
          alphaMod: alphaMod,
          fill: part.fill,
          edge: part.edge
        });
      }
    }

    polys.sort(function (a, b) { return a.z - b.z; });

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1, Math.min(w, h) / 300);

    for (i = 0; i < polys.length; i++) {
      var poly = polys[i];
      var p = poly.pts;
      var alpha = (pal.base + poly.shade * pal.range) * poly.alphaMod;
      var fill = poly.fill || pal.fill;
      var edge = poly.edge || pal.edge;

      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      for (j = 1; j < p.length; j++) ctx.lineTo(p[j][0], p[j][1]);
      ctx.closePath();

      ctx.fillStyle = "rgba(" + fill[0] + "," + fill[1] + "," + fill[2] + "," + alpha.toFixed(3) + ")";
      ctx.fill();

      ctx.strokeStyle = "rgba(" + edge[0] + "," + edge[1] + "," + edge[2] + "," +
        (pal.edgeAlpha * (0.4 + poly.shade * 0.6)).toFixed(3) + ")";
      ctx.stroke();
    }
  }

  /* -----------------------------------------------------------
     Parallax de puntero
     ----------------------------------------------------------- */
  var pointer = { x: 0, y: 0 };
  var target = { x: 0, y: 0 };

  if (!reduced) {
    window.addEventListener(
      "pointermove",
      function (e) {
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true }
    );
  }

  /* -----------------------------------------------------------
     Ciclo de animación (solo escenas visibles)
     ----------------------------------------------------------- */
  var frame = null;
  var clock = 0;
  var last = 0;

  function tick(now) {
    frame = requestAnimationFrame(tick);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    clock += dt;

    pointer.x += (target.x - pointer.x) * 0.055;
    pointer.y += (target.y - pointer.y) * 0.055;

    for (var i = 0; i < scenes.length; i++) {
      if (!scenes[i].visible) continue;
      resize(scenes[i]);
      render(scenes[i], clock);
    }
  }

  function start() {
    if (frame || reduced) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var scene = scenes.filter(function (s) { return s.el === entry.target; })[0];
          if (!scene) return;
          scene.visible = entry.isIntersecting;
        });
        if (scenes.some(function (s) { return s.visible; })) start();
        else stop();
      },
      { rootMargin: "140px 0px", threshold: 0.01 }
    );

    scenes.forEach(function (scene) {
      resize(scene);
      io.observe(scene.el);
    });
  } else {
    scenes.forEach(function (scene) {
      scene.visible = true;
      resize(scene);
    });
    start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (scenes.some(function (s) { return s.visible; })) start();
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      scenes.forEach(function (scene) {
        scene.w = 0;
        scene.h = 0;
        resize(scene);
        if (reduced) render(scene, 0.8);
      });
    }, 160);
  });

  /* Movimiento reducido: un único fotograma estático */
  if (reduced) {
    scenes.forEach(function (scene) {
      resize(scene);
      render(scene, 0.8);
    });
    var once;
    window.addEventListener("load", function () {
      clearTimeout(once);
      once = setTimeout(function () {
        scenes.forEach(function (scene) {
          scene.w = 0;
          scene.h = 0;
          resize(scene);
          render(scene, 0.8);
        });
      }, 120);
    });
  }
})();
