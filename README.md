# Hoja de vida web — Miguel Borda

Portafolio y hoja de vida de **Miguel Borda**, desarrollador de software Full Stack.
La dirección visual es editorial y de alto contraste: tipografía grande, paneles de color,
etiquetas fantasma, objetos 3D por sección y acentos verde lima. Toma como referencia la
composición y el ritmo de [superlist.craftedbygc.com](https://superlist.craftedbygc.com/).

Construido con **HTML5 + CSS3 + JavaScript vanilla**. No requiere build, frameworks ni
dependencias: se puede abrir `index.html` directamente.

---

## Estructura

```
PROYECTOMIGUELBORDA/
├── index.html                 → Contenido y estructura de todas las secciones
├── assets/
│   ├── css/
│   │   ├── styles.css         → Sistema de diseño, secciones, 3D, responsive e impresión
│   │   └── intro.css          → Pantalla de entrada y animación del portátil
│   ├── js/
│   │   ├── main.js            → Navbar, reveals, interacciones, mascota, toasts
│   │   ├── scene3d.js         → Objetos 3D dibujados en canvas (sin librerías)
│   │   ├── intro.js           → Secuencia de entrada
│   │   └── laptop-3d.js       → Portátil 3D de la intro (WebGL)
│   └── img/                   → Capturas JPG y portadas SVG 1200 × 800 de los proyectos
└── README.md
```

---

## Secciones

| Sección | Ancla | Contenido |
|---|---|---|
| Hero | `#inicio` | Titular a todo el ancho, presentación en dos párrafos, CTAs, código 3D y marquesina |
| Sobre mí | `#sobre-mi` | Perfil, datos rápidos y cuatro fortalezas |
| Experiencia | `#experiencia` | Trayectoria profesional y proyectos personales |
| Proyectos | `#proyectos` | Siete proyectos reales, con Pasion Motors y El Parche Burguers destacados |
| Habilidades | `#habilidades` | Frontend, backend, bases de datos, herramientas y seguridad |
| Certificaciones | `#certificaciones` | Credenciales con enlace de verificación |
| Formación | `#formacion` | Formación académica |
| Contacto | `#contacto` | Correo, GitHub, LinkedIn y descarga del CV |

### Proyectos

| Proyecto | Tipo | Enlace |
|---|---|---|
| Pasion Motors — THE GARAGE | E-commerce de automoción | `https://pasionmotorscol.netlify.app` |
| El Parche Burguers | E-commerce + comunidad | Demo bajo solicitud (`data-link-soon`) |
| Saltitos | Juego móvil / web | `https://saltitos.netlify.app` |
| Foco 21 | PWA de productividad | `https://foco21.netlify.app` |
| Empire Inventory | Sistema interno (privado) | Sin demo público |
| Maison Aven | E-commerce | `https://maisonaven.netlify.app` |
| Orion | Asistente de escritorio con IA (privado) | Sin demo público |

Las portadas de las tarjetas usan capturas reales en `assets/img/project-*.jpg` (1200 × 800,
proporción 3:2) para Pasion Motors, Saltitos, Foco 21, Empire Inventory y Maison Aven. El Parche
Burguers y Orion conservan su ilustración propia en SVG al no tener demo pública o captura
disponible. Para reemplazar una portada, conserva el mismo nombre y proporción (3:2).

---

## Objetos 3D por sección

Cada sección tiene una escena dibujada en su propio `<canvas>`, con un renderizador
propio en `assets/js/scene3d.js` (proyección en perspectiva, ordenado por profundidad,
parallax de puntero y pausa cuando la escena sale del viewport).

| Escena (`data-scene`) | Sección | Objeto |
|---|---|---|
| `cube` | Sobre mí | Cubo |
| `stack` | Experiencia | Pila de placas |
| `gem` | Proyectos | Gema |
| `torus` | Habilidades | Toro |
| `envelope` | Contacto | Sobre que se abre |

El color se controla con `data-tone="lime"` o `data-tone="ink"`. Las paletas y las
geometrías están en `scene3d.js` (objetos `PALETTES` y `builders`). Si el equipo tiene
`prefers-reduced-motion`, se dibuja un único fotograma estático.

---

## Editar la información personal

Todo el contenido está en `index.html`. Busca los textos entre corchetes `[...]`:
son los datos que faltan por completar.

- **Correo:** `mbordaborda@gmail.com` (hero, contacto, footer y JSON-LD).
- **GitHub:** vinculado a `github.com/mbordaborda-ui`.
- **LinkedIn:** vinculado a `linkedin.com/in/miguel-angel-borda-angarita-1b5813333`.
- **Certificaciones:** las tarjetas ya no muestran fecha. Falta completar
  `[Institución emisora]` en las credenciales que no son de Microsoft.
- **Formación:** ya está cargada (Bachiller Académico · Santiago Pérez · 2024 y Técnico en
  Programación de Software · SENA · finaliza el 07 de enero de 2027).

Para duplicar una tarjeta de proyecto o una entrada de experiencia, copia el bloque
completo y cambia su contenido. Las tarjetas usan `article.project`; las entradas de
trayectoria, `li.tl` dentro de `#experiencia`.

### Proyectos privados o sin demo

- Las tarjetas marcadas como privadas no tienen enlace de demo.
- Un enlace con `data-link-soon="mensaje"` muestra un aviso (`toast`) en lugar de navegar.
  Así funciona la tarjeta de El Parche Burguers.

---

## Descargar el CV en PDF

El botón **«Descargar CV»** descarga `Miguel-Borda-CV-ATS.pdf` y el botón
**«Descargar CV (EN)»** descarga `Miguel-Borda-CV-ATS-EN.pdf`. Son dos versiones de
la misma hoja de vida (español e inglés) pensadas para **ATS** (*Applicant Tracking
System*): una sola columna, tipografía estándar (Segoe UI), sin imágenes, iconos, tablas
ni gráficos, con secciones claras y **dos páginas A4**. Incluyen teléfono, correo, GitHub,
LinkedIn y portafolio. El sitio visible no cambia.

El contenido de la versión en español está en el bloque `.print-cv--es` de `index.html`,
el de la versión en inglés en `.print-cv--en`, y sus estilos en la sección **20** de
`styles.css`. La impresión muestra solo el idioma seleccionado (`print-lang-en` en el
`body` para inglés; español por defecto). Si cambias el contenido, regenera el PDF con
**Imprimir → Guardar como PDF**, desactivando «Encabezados y pies de página» para que
no aparezcan fecha ni URL.

El botón **«Ver portafolio digital»** enlaza a `https://mbordasolutions.netlify.app`
(el `href` de `.cv-portfolio`). Al guardar el PDF desde el navegador, el enlace queda
incrustado y es clicable. Si cambias de dominio, actualiza ese `href`.

---

## Características

- Hero a todo el ancho con titular de tres líneas, presentación en dos párrafos y
  elemento gráfico con inclinación 3D.
- Transiciones de color entre secciones (claro, lima, oscuro) y etiquetas fantasma.
- Objetos 3D por sección dibujados en canvas, con parallax y pausa fuera de pantalla.
- Proyectos destacados a ancho completo con portada completa, fondo desenfocado e insignias.
- Marquesina de nombres de proyectos y CTA de cierre.
- Mascota esfera lima que sigue el cursor, parpadea, cambia de expresión y lleva a Contacto;
  en móvil se aparta mientras el hero está en pantalla.
- Reveals al hacer scroll, texto rotativo, botón «volver arriba» y barra de progreso.
- Responsive en escritorio, tablet y móvil, con menú hamburguesa desde 900 px.
- Respeta `prefers-reduced-motion` y desactiva efectos pesados en dispositivos táctiles.
- SEO básico (metaetiquetas, Open Graph, JSON-LD) y accesibilidad (foco visible, `aria`,
  skip link, contraste cuidado).

---

## Ver el sitio localmente

```bash
# Python 3
python -m http.server 8000

# Node
npx serve
```

Luego abre `http://localhost:8000`. También funciona abriendo `index.html` directamente,
aunque el servidor local evita restricciones de algunos navegadores con SVG y fuentes.
