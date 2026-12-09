/**
 * Generates the placeholder imagery used by the fictional sample weddings.
 *
 * Stock-photo hosts are not reachable from the development environment, so the
 * sample sites ship with procedurally rendered "photographs" instead: abstract,
 * on-brand scenes (wedding lights on a haveli at night, and so on) that exercise
 * the template exactly like real customer photos would.
 *
 * Replace these with real, licensed photography whenever it is available:
 * drop the files into public/samples/<slug>/ and update the sample's content file.
 *
 * Usage: npm run images:samples
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** Small deterministic PRNG so every run produces identical images. */
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (random, items) => items[Math.floor(random() * items.length)];
const between = (random, min, max) => min + random() * (max - min);
const round = (n) => Math.round(n * 10) / 10;

/** Film grain shared by every scene, so the renders read as photographs. */
const grainFilter = `
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0"/>
  </filter>`;

/**
 * "Shaadi lights": strands of fairy lights draped down a haveli façade at
 * night, the way a Pakistani wedding house is lit for the whole week.
 */
function shaadiLightsScene({ width, height, seed }) {
  const random = createRandom(seed);
  const strands = [];
  const strandCount = 52;

  for (let i = 0; i < strandCount; i++) {
    const depth = random(); // 0 = far away, 1 = close to the lens
    const x0 = (i / strandCount) * width + between(random, -18, 18);
    const length = between(random, height * 0.45, height * 1.05);
    const sway = between(random, 6, 22);
    const phase = between(random, 0, Math.PI * 2);
    const spacing = 20 + depth * 16;
    const radius = 1.6 + depth * 2.6;
    const palette = ["#fff3d1", "#fff3d1", "#ffd98a", "#ffc65a", "#ff9e7d"];
    const dots = [];
    for (let y = between(random, -10, 30); y < length; y += spacing) {
      const x = x0 + Math.sin(y / 140 + phase) * sway;
      dots.push({ x: round(x), y: round(y), color: pick(random, palette) });
    }
    strands.push({ depth, radius, dots });
  }

  const layer = (filter, predicate, scale, opacity) =>
    `<g filter="url(#${filter})">${strands
      .filter((s) => predicate(s.depth))
      .flatMap((s) =>
        s.dots.map(
          (d) =>
            `<circle cx="${d.x}" cy="${d.y}" r="${round(s.radius * scale)}" fill="${d.color}" opacity="${opacity}"/>`,
        ),
      )
      .join("")}</g>`;

  const bokeh = Array.from({ length: 34 }, () => {
    const r = between(random, 40, 150);
    const color = pick(random, ["#ffcf70", "#ffb36b", "#ff8f8f", "#fff0c8"]);
    const x = between(random, -60, width + 60);
    const y = between(random, height * 0.15, height + 40);
    const opacity = round(between(random, 0.08, 0.26) * 100) / 100;
    return `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${color}" opacity="${opacity}"/>`;
  }).join("");

  // Three glowing arched windows and a doorway, softly out of focus.
  const archWindow = (cx, top, w, h) => {
    const spring = top + w * 0.55;
    return `<path d="M${cx - w / 2} ${top + h} V${spring} Q${cx - w / 2} ${top + w * 0.12} ${cx} ${top} Q${cx + w / 2} ${top + w * 0.12} ${cx + w / 2} ${spring} V${top + h} Z" fill="url(#window)"/>`;
  };

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0c0a22"/>
      <stop offset="0.45" stop-color="#24102a"/>
      <stop offset="1" stop-color="#3d1517"/>
    </linearGradient>
    <radialGradient id="window" cx="0.5" cy="0.62" r="0.7">
      <stop offset="0" stop-color="#ffd389"/>
      <stop offset="0.55" stop-color="#e0892f"/>
      <stop offset="1" stop-color="#7a2a14"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.48" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.65"/>
    </radialGradient>
    <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4"/></filter>
    <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="far" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="window-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="bokeh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
    ${grainFilter}
  </defs>
  <rect width="100%" height="100%" fill="url(#sky)"/>
  <rect y="${height * 0.42}" width="100%" height="${height * 0.58}" fill="#1b0a16" opacity="0.85"/>
  <g filter="url(#window-blur)" opacity="0.9">
    ${archWindow(width * 0.2, height * 0.55, width * 0.17, height * 0.2)}
    ${archWindow(width * 0.5, height * 0.5, width * 0.24, height * 0.36)}
    ${archWindow(width * 0.8, height * 0.55, width * 0.17, height * 0.2)}
  </g>
  ${layer("glow", (d) => d < 0.5, 3.2, 0.32)}
  ${layer("far", (d) => d < 0.5, 1, 0.75)}
  ${layer("glow", (d) => d >= 0.5, 3.6, 0.4)}
  ${layer("soft", (d) => d >= 0.5, 1, 0.95)}
  <g filter="url(#bokeh)">${bokeh}</g>
  <rect width="100%" height="100%" fill="url(#vignette)"/>
  <rect width="100%" height="100%" filter="url(#grain)"/>
</svg>`;
}

const svgOpen = (width, height, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${grainFilter}
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
    ${defs}</defs>`;
const svgClose = `<rect width="100%" height="100%" fill="url(#vignette)"/><rect width="100%" height="100%" filter="url(#grain)"/></svg>`;
const blur = (id, sd) =>
  `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const ring = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn((i / count) * 360, i)).join("");

/** A henna mandala drawn on the palm, as for the Mehndi. */
function mehndiScene({ width, height }) {
  const cx = width / 2;
  const cy = height * 0.52;
  const ink = "#6a2810";
  const petal = (r1, r2, w) =>
    `M0 ${-r1} C${w} ${-(r1 + (r2 - r1) * 0.3)} ${w * 0.7} ${-(r1 + (r2 - r1) * 0.8)} 0 ${-r2} C${-w * 0.7} ${-(r1 + (r2 - r1) * 0.8)} ${-w} ${-(r1 + (r2 - r1) * 0.3)} 0 ${-r1}Z`;
  const mandala = [
    `<circle r="42" fill="${ink}"/>`,
    ring(12, (a) => `<circle transform="rotate(${a})" cy="-60" r="6" fill="${ink}"/>`),
    `<circle r="76" fill="none" stroke="${ink}" stroke-width="5"/>`,
    ring(
      16,
      (a) =>
        `<g transform="rotate(${a})"><path d="${petal(80, 170, 30)}" fill="none" stroke="${ink}" stroke-width="5"/><path d="M0 -92 V-150" stroke="${ink}" stroke-width="3"/></g>`,
    ),
    `<circle r="180" fill="none" stroke="${ink}" stroke-width="4"/>`,
    ring(40, (a) => `<circle transform="rotate(${a})" cy="-196" r="5.5" fill="${ink}"/>`),
    ring(
      24,
      (a) =>
        `<path transform="rotate(${a})" d="M-27 -212 A27 27 0 0 1 27 -212" fill="none" stroke="${ink}" stroke-width="4"/>`,
    ),
    ring(
      24,
      (a) =>
        `<path transform="rotate(${a + 7.5})" d="${petal(248, 310, 16)}" fill="${ink}" opacity="0.88"/>`,
    ),
    `<circle r="324" fill="none" stroke="${ink}" stroke-width="4"/>`,
    ring(56, (a) => `<circle transform="rotate(${a})" cy="-340" r="5" fill="${ink}"/>`),
    ring(
      12,
      (a) =>
        `<g transform="rotate(${a})"><path d="${petal(352, 500, 62)}" fill="none" stroke="${ink}" stroke-width="5"/><path d="${petal(380, 470, 30)}" fill="${ink}" opacity="0.85"/></g>`,
    ),
    ring(
      12,
      (a) => `<circle transform="rotate(${a + 15})" cy="-430" r="9" fill="${ink}"/>`,
    ),
  ].join("");
  return `${svgOpen(
    width,
    height,
    `
    <radialGradient id="skin" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stop-color="#e6b38f"/><stop offset="0.7" stop-color="#c98a64"/><stop offset="1" stop-color="#9d6143"/></radialGradient>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3e0" stop-opacity="0.35"/><stop offset="0.6" stop-color="#fff3e0" stop-opacity="0"/></linearGradient>
    ${blur("stain", 0.9)}${blur("crease", 6)}`,
  )}
    <rect width="100%" height="100%" fill="url(#skin)"/>
    <g filter="url(#crease)" stroke="#8a4f34" stroke-width="7" fill="none" opacity="0.35">
      <path d="M${width * 0.05} ${height * 0.35} Q${cx} ${height * 0.25} ${width * 0.95} ${height * 0.42}"/>
      <path d="M${width * 0.1} ${height * 0.7} Q${cx} ${height * 0.58} ${width * 0.85} ${height * 0.2}"/>
    </g>
    <g transform="translate(${cx} ${cy}) rotate(-8)" filter="url(#stain)" opacity="0.93">${mandala}</g>
    <rect width="100%" height="100%" fill="url(#light)"/>
    ${svgClose}`;
}

/** Strings of genda (marigold) flowers with the odd rose, hung for the Mehndi. */
function marigoldScene({ width, height, seed }) {
  const random = createRandom(seed);
  const flower = (id, outer, inner, core) =>
    `<g id="${id}">${ring(11, (a) => `<circle transform="rotate(${a})" cy="-17" r="13" fill="${outer}"/>`)}${ring(8, (a) => `<circle transform="rotate(${a + 20})" cy="-9" r="10" fill="${inner}"/>`)}<circle r="7" fill="${core}"/></g>`;
  const strands = [];
  const count = 9;
  for (let s = 0; s < count; s++) {
    const near = s % 2 === 0;
    const x0 = ((s + 0.5) / count) * width + between(random, -20, 20);
    const scale = near ? between(random, 1.15, 1.35) : between(random, 0.8, 0.95);
    const step = 40 * scale;
    let uses = "";
    for (let y = -30, i = 0; y < height + 40; y += step, i++) {
      const id = i % 7 === 3 ? "rose" : random() < 0.5 ? "gendaOrange" : "gendaYellow";
      const x = x0 + Math.sin(y / 180 + s) * 10;
      uses += `<use href="#${id}" transform="translate(${round(x)} ${round(y)}) rotate(${round(between(random, 0, 360))}) scale(${round(scale * 100) / 100})"/>`;
    }
    strands.push({ near, uses });
  }
  return `${svgOpen(
    width,
    height,
    `
    <linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a10"/><stop offset="1" stop-color="#3a461c"/></linearGradient>
    ${flower("gendaOrange", "#e2701a", "#f08a22", "#b4500f")}${flower("gendaYellow", "#f0a71f", "#f7c13a", "#c97a12")}${flower("rose", "#a3122c", "#c21d3a", "#6e0a1d")}
    ${blur("far", 5)}${blur("glow", 40)}`,
  )}
    <rect width="100%" height="100%" fill="url(#leaf)"/>
    <g filter="url(#glow)" opacity="0.5">${Array.from({ length: 6 }, () => `<circle cx="${round(between(random, 0, width))}" cy="${round(between(random, 0, height))}" r="${round(between(random, 60, 140))}" fill="#ffcf7a" opacity="0.35"/>`).join("")}</g>
    <g filter="url(#far)" opacity="0.8">${strands
      .filter((s) => !s.near)
      .map((s) => s.uses)
      .join("")}</g>
    <g>${strands
      .filter((s) => s.near)
      .map((s) => s.uses)
      .join("")}</g>
    ${svgClose}`;
}

/** Rose petals scattered on ivory silk, ready for the Baraat. */
function petalsScene({ width, height, seed }) {
  const random = createRandom(seed);
  const shape =
    "M0 -30C9 -44 32 -42 35 -16C38 10 18 32 0 40C-18 32 -38 10 -35 -16C-32 -42 -9 -44 0 -30Z";
  const petals = Array.from({ length: 52 }, () => {
    const x = round(between(random, -40, width + 40));
    const y = round(between(random, -40, height + 40));
    const r = round(between(random, 0, 360));
    const s = round(between(random, 1.3, 2.6) * 100) / 100;
    const fill = pick(random, ["url(#rose)", "url(#rose)", "url(#rose2)"]);
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="${shape}" transform="translate(6 9)" fill="#3a1a10" opacity="0.18" filter="url(#shadow)"/><path d="${shape}" fill="${fill}"/><path d="M-22 -18C-14 6 -6 22 0 34M0 -24V30" fill="none" stroke="#5a0716" stroke-width="1.5" opacity="0.25"/><path d="M2 -28C20 -36 30 -24 30 -10" fill="none" stroke="#ffb3bd" stroke-width="4" opacity="0.4"/></g>`;
  }).join("");
  const folds = Array.from({ length: 7 }, (_, i) => {
    const y = (i / 6) * height;
    return `<path d="M-100 ${round(y)} C${width * 0.3} ${round(y - 160)} ${width * 0.6} ${round(y + 180)} ${width + 100} ${round(y - 40)}" stroke="${i % 2 ? "#ffffff" : "#b9a587"}" stroke-width="110" fill="none" opacity="0.28"/>`;
  }).join("");
  return `${svgOpen(
    width,
    height,
    `
    <linearGradient id="silk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7efe2"/><stop offset="1" stop-color="#e4d5bd"/></linearGradient>
    <radialGradient id="rose" cx="0.45" cy="0.35" r="0.8"><stop offset="0" stop-color="#c8173a"/><stop offset="1" stop-color="#7a0b22"/></radialGradient>
    <radialGradient id="rose2" cx="0.45" cy="0.35" r="0.8"><stop offset="0" stop-color="#e0344f"/><stop offset="1" stop-color="#9c1030"/></radialGradient>
    ${blur("folds", 50)}${blur("shadow", 5)}`,
  )}
    <rect width="100%" height="100%" fill="url(#silk)"/>
    <g filter="url(#folds)">${folds}</g>
    ${petals}
    ${svgClose}`;
}

/** Rows of diyas (clay oil lamps) on stone steps at night. */
function diyasScene({ width, height }) {
  const diya = (x, y, s, sharp) => {
    const flame = `<g transform="translate(${round(x + 46 * s)} ${round(y - 8 * s)}) scale(${s})"><circle r="70" fill="#ffad4a" opacity="0.35" filter="url(#halo)"/><path d="M0 0C15 -16 11 -42 0 -66C-11 -42 -15 -16 0 0Z" fill="url(#flame)"/></g>`;
    const bowl = `<g transform="translate(${round(x)} ${round(y)}) scale(${s})"><path d="M-62 0Q-58 44 0 46Q58 44 62 0Q78 -6 88 -12Q62 -6 44 -4Z" fill="url(#clay)"/><ellipse rx="62" ry="12" fill="#3b1608"/><ellipse rx="58" ry="9" cy="-1" fill="#e08a2c" opacity="0.55"/></g>`;
    const glow = `<ellipse cx="${round(x)}" cy="${round(y + 56 * s)}" rx="${round(140 * s)}" ry="${round(30 * s)}" fill="#ff9a3c" opacity="0.22" filter="url(#halo)"/>`;
    return `<g ${sharp ? "" : 'filter="url(#dof)"'}>${glow}${bowl}${flame}</g>`;
  };
  const row = (n, y, s, sharp) =>
    Array.from({ length: n }, (_, i) => diya(((i + 0.5) / n) * width, y, s, sharp)).join(
      "",
    );
  return `${svgOpen(
    width,
    height,
    `
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f0705"/><stop offset="0.6" stop-color="#22100a"/><stop offset="1" stop-color="#3a1c10"/></linearGradient>
    <linearGradient id="clay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a24a22"/><stop offset="1" stop-color="#4a1b0b"/></linearGradient>
    <radialGradient id="flame" cx="0.5" cy="0.75" r="0.7"><stop offset="0" stop-color="#fffbe8"/><stop offset="0.45" stop-color="#ffd25e"/><stop offset="1" stop-color="#f07a1c"/></radialGradient>
    ${blur("halo", 18)}${blur("dof", 4)}`,
  )}
    <rect width="100%" height="100%" fill="url(#night)"/>
    <rect y="${height * 0.5}" width="100%" height="4" fill="#5a2a14" opacity="0.4"/>
    <rect y="${height * 0.69}" width="100%" height="5" fill="#5a2a14" opacity="0.5"/>
    ${row(9, height * 0.47, 0.55, false)}${row(7, height * 0.66, 0.8, false)}${row(5, height * 0.88, 1.2, true)}
    ${svgClose}`;
}

/** Afternoon sun falling through a carved jaali onto a sandstone wall. */
function jaaliScene({ width, height }) {
  const star = (R, r) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (Math.PI / 8) * i - Math.PI / 2;
      const d = i % 2 === 0 ? R : r;
      return `${round(Math.cos(a) * d)},${round(Math.sin(a) * d)}`;
    }).join(" ");
  return `${svgOpen(
    width,
    height,
    `
    <radialGradient id="wall" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#c98a55"/><stop offset="1" stop-color="#8c5532"/></radialGradient>
    <filter id="stone"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0.35 0"/></filter>
    <pattern id="lattice" width="90" height="90" patternUnits="userSpaceOnUse"><polygon points="${star(36, 22)}" transform="translate(45 45)" fill="#fff0c8"/><rect x="41" y="-6" width="8" height="12" fill="#fff0c8"/><rect x="-6" y="41" width="12" height="8" fill="#fff0c8"/></pattern>
    <radialGradient id="patch" cx="0.5" cy="0.5" r="0.5"><stop offset="0.6" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="window"><ellipse cx="${width * 0.55}" cy="${height * 0.55}" rx="${width * 0.42}" ry="${height * 0.4}" fill="url(#patch)"/></mask>
    ${blur("soft", 3.5)}`,
  )}
    <rect width="100%" height="100%" fill="url(#wall)"/>
    <rect width="100%" height="100%" filter="url(#stone)"/>
    <g mask="url(#window)" filter="url(#soft)" opacity="0.85">
      <rect x="-${width}" y="-${height}" width="${width * 3}" height="${height * 3}" fill="url(#lattice)" transform="translate(${width * 0.1} 0) skewX(-18) scale(1.25 1)"/>
    </g>
    ${svgClose}`;
}

const maroonVelvet = { light: "#6a1828", dark: "#2a0710", pile: [0.2, 0.02, 0.05] };
const tealVelvet = { light: "#17575c", dark: "#05201f", pile: [0.02, 0.16, 0.16] };

/** Motia (jasmine) gajras laid on velvet: maroon by default. */
function gajraScene({ width, height, seed, velvet = maroonVelvet }) {
  const random = createRandom(seed);
  const bud = (x, y, a, s) =>
    `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(a)}) scale(${round(s * 100) / 100})"><ellipse rx="9" ry="15" fill="url(#bud)"/><ellipse cy="13" rx="5" ry="4" fill="#7c8f4a"/></g>`;
  const bloom = (x, y, s) =>
    `<g transform="translate(${round(x)} ${round(y)}) scale(${round(s * 100) / 100})">${ring(5, (a) => `<ellipse transform="rotate(${a})" cy="-12" rx="8" ry="12" fill="url(#bud)"/>`)}<circle r="5" fill="#e9d98c"/></g>`;
  let flowers = "";
  for (let s = 0; s < 6; s++) {
    const y0 = ((s + 0.5) / 6) * height;
    const amp = between(random, 60, 140);
    const phase = between(random, 0, Math.PI * 2);
    for (let x = -30; x < width + 30; x += 15) {
      const y = y0 + Math.sin(x / 210 + phase) * amp;
      const a = Math.atan2((Math.cos(x / 210 + phase) * amp) / 210, 1) * (180 / Math.PI);
      flowers +=
        random() < 0.08
          ? bloom(x, y, between(random, 1.1, 1.5))
          : bud(
              x,
              y + between(random, -9, 9),
              a + 90 + between(random, -35, 35),
              between(random, 0.85, 1.25),
            );
    }
  }
  return `${svgOpen(
    width,
    height,
    `
    <radialGradient id="velvet" cx="0.4" cy="0.35" r="0.9"><stop offset="0" stop-color="${velvet.light}"/><stop offset="1" stop-color="${velvet.dark}"/></radialGradient>
    <radialGradient id="bud" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6ddc8"/></radialGradient>
    <filter id="pile"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 ${velvet.pile[0]}  0 0 0 0 ${velvet.pile[1]}  0 0 0 0 ${velvet.pile[2]}  0 0 0 0.25 0"/></filter>
    ${blur("shade", 4)}`,
  )}
    <rect width="100%" height="100%" fill="url(#velvet)"/>
    <rect width="100%" height="100%" filter="url(#pile)"/>
    <g transform="translate(5 9)" filter="url(#shade)" opacity="0.45"><g style="filter:brightness(0)">${flowers}</g></g>
    ${flowers}
    ${svgClose}`;
}

/** Lahore at night: a crescent moon over Mughal domes and minarets. */
function lahoreScene({ width, height, seed }) {
  const random = createRandom(seed);
  const base = height * 0.8;
  const dome = (cx, y, w) =>
    `<path d="M${cx - w / 2} ${y}C${cx - w / 2} ${y - w * 0.72} ${cx - w * 0.14} ${y - w * 0.78} ${cx} ${y - w * 1.12}C${cx + w * 0.14} ${y - w * 0.78} ${cx + w / 2} ${y - w * 0.72} ${cx + w / 2} ${y}Z"/><rect x="${cx - 3}" y="${y - w * 1.3}" width="6" height="${w * 0.2}"/>`;
  const minaret = (cx, top) =>
    `<path d="M${cx - 26} ${base} L${cx - 18} ${top} H${cx + 18} L${cx + 26} ${base}Z"/><rect x="${cx - 32}" y="${top - 8}" width="64" height="10"/><rect x="${cx - 26}" y="${top - 48}" width="52" height="40" fill="#0c0912"/>${dome(cx, top - 48, 58)}`;
  const windows = Array.from({ length: 7 }, (_, i) => {
    const x = width * 0.3 + i * width * 0.067;
    return `<path d="M${x - 16} ${base - 20} V${base - 70} Q${x - 16} ${base - 92} ${x} ${base - 104} Q${x + 16} ${base - 92} ${x + 16} ${base - 70} V${base - 20}Z" fill="#f2b35a"/>`;
  }).join("");
  const stars = Array.from(
    { length: 140 },
    () =>
      `<circle cx="${round(between(random, 0, width))}" cy="${round(between(random, 0, height * 0.55))}" r="${round(between(random, 0.6, 2))}" fill="#fff" opacity="${round(between(random, 0.25, 0.9) * 100) / 100}"/>`,
  ).join("");
  const city = Array.from(
    { length: 60 },
    () =>
      `<circle cx="${round(between(random, 0, width))}" cy="${round(between(random, base + 30, height))}" r="${round(between(random, 4, 16))}" fill="${pick(random, ["#ffcf7a", "#ffb35c", "#fff0c8"])}" opacity="${round(between(random, 0.3, 0.8) * 100) / 100}"/>`,
  ).join("");
  return `${svgOpen(
    width,
    height,
    `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1130"/><stop offset="0.55" stop-color="#2a1d4a"/><stop offset="0.8" stop-color="#7a3b3a"/><stop offset="1" stop-color="#c0693a"/></linearGradient>
    <mask id="crescent"><rect width="100%" height="100%" fill="#fff"/><circle cx="${width * 0.78 + 26}" cy="${height * 0.2 - 14}" r="54" fill="#000"/></mask>
    ${blur("glow", 14)}${blur("bokeh", 6)}`,
  )}
    <rect width="100%" height="100%" fill="url(#sky)"/>
    ${stars}
    <g mask="url(#crescent)"><circle cx="${width * 0.78}" cy="${height * 0.2}" r="60" fill="#f6e7c1" filter="url(#glow)" opacity="0.6"/><circle cx="${width * 0.78}" cy="${height * 0.2}" r="58" fill="#f6e7c1"/></g>
    <g fill="#0c0912">
      <rect x="${width * 0.18}" y="${base - 150}" width="${width * 0.64}" height="${height - base + 150}"/>
      ${dome(width * 0.5, base - 150, 230)}${dome(width * 0.33, base - 150, 150)}${dome(width * 0.67, base - 150, 150)}
      ${minaret(width * 0.12, base - 430)}${minaret(width * 0.88, base - 430)}
    </g>
    <g filter="url(#glow)" opacity="0.7">${windows}</g>${windows}
    <g filter="url(#bokeh)">${city}</g>
    ${svgClose}`;
}

/** Fanoos: pierced brass lanterns hung at different heights, glowing at dusk. */
function lanternsScene({ width, height, seed }) {
  const random = createRandom(seed);
  const body = "M-34 -58 L34 -58 L46 4 L32 66 L-32 66 L-46 4Z";
  const lantern = ({ x, y, depth }) => {
    const s = round((0.45 + depth * 1.15) * 100) / 100;
    const focus =
      depth < 0.45 ? 'filter="url(#far)"' : depth < 0.7 ? 'filter="url(#mid)"' : "";
    return `<g ${focus} opacity="${round((0.55 + depth * 0.45) * 100) / 100}">
      <line x1="${round(x)}" y1="-10" x2="${round(x)}" y2="${round(y - 127 * s)}" stroke="#3a2610" stroke-width="${round(2.2 * s)}"/>
      <circle cx="${round(x)}" cy="${round(y)}" r="${round(170 * s)}" fill="#ff9a3c" opacity="0.2" filter="url(#halo)"/>
      <g transform="translate(${round(x)} ${round(y)}) scale(${s})">
        <circle cy="-124" r="7" fill="none" stroke="#9a7230" stroke-width="3"/>
        <path d="M-26 -62 Q0 -120 26 -62Z" fill="url(#brass)"/>
        <rect x="-36" y="-66" width="72" height="9" rx="3" fill="#b8893a"/>
        <path d="${body}" fill="url(#brass)"/>
        <path d="${body}" fill="url(#pierce)"/>
        <path d="${body}" fill="url(#inner)"/>
        <path d="M-12 -58 L-16 66 M12 -58 L16 66" stroke="#4a2f10" stroke-width="3" opacity="0.6"/>
        <rect x="-34" y="64" width="68" height="8" rx="3" fill="#b8893a"/>
        <path d="M-14 72 L14 72 L0 98Z" fill="url(#brass)"/>
      </g></g>`;
  };
  const lanterns = Array.from({ length: 15 }, (_, i) => ({
    x: ((i + between(random, 0.1, 0.9)) / 15) * width,
    y: between(random, height * 0.2, height * 0.82),
    depth: random(),
  }))
    .sort((a, b) => a.depth - b.depth)
    .map(lantern)
    .join("");
  const bokeh = Array.from(
    { length: 46 },
    () =>
      `<circle cx="${round(between(random, 0, width))}" cy="${round(between(random, 0, height))}" r="${round(between(random, 6, 26))}" fill="${pick(random, ["#ffcf7a", "#ffb35c", "#f6e3b0"])}" opacity="${round(between(random, 0.12, 0.4) * 100) / 100}"/>`,
  ).join("");
  return `${svgOpen(
    width,
    height,
    `
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03171a"/><stop offset="0.6" stop-color="#0b3236"/><stop offset="1" stop-color="#1a4a48"/></linearGradient>
    <radialGradient id="warm" cx="0.7" cy="0.85" r="0.6"><stop offset="0" stop-color="#e8891c" stop-opacity="0.22"/><stop offset="1" stop-color="#e8891c" stop-opacity="0"/></radialGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e1c0a"/><stop offset="0.3" stop-color="#7a5522"/><stop offset="0.55" stop-color="#c9973f"/><stop offset="0.8" stop-color="#6b4a1c"/><stop offset="1" stop-color="#2a1908"/></linearGradient>
    <pattern id="pierce" width="14" height="12" patternUnits="userSpaceOnUse"><circle cx="7" cy="3" r="2.4" fill="#ffe7a8"/><circle cx="0" cy="9" r="2.4" fill="#ffd27a"/><circle cx="14" cy="9" r="2.4" fill="#ffd27a"/></pattern>
    <radialGradient id="inner" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#ffcf6e" stop-opacity="0.55"/><stop offset="1" stop-color="#ffcf6e" stop-opacity="0"/></radialGradient>
    ${blur("halo", 30)}${blur("far", 5)}${blur("mid", 1.6)}${blur("bokeh", 9)}`,
  )}
    <rect width="100%" height="100%" fill="url(#dusk)"/>
    <rect width="100%" height="100%" fill="url(#warm)"/>
    <g filter="url(#bokeh)">${bokeh}</g>
    ${lanterns}
    ${svgClose}`;
}

/** Sunset over the Arabian Sea from Karachi's Seaview. */
function seaScene({ width, height, seed }) {
  const random = createRandom(seed);
  const horizon = height * 0.56;
  const sunX = width * 0.62;
  const glints = Array.from({ length: 70 }, (_, i) => {
    const t = i / 70;
    const y = horizon + 6 + t ** 1.4 * (height - horizon);
    const w = between(random, 30, 150) * (1 + t * 3);
    const x = sunX + between(random, -1, 1) * (10 + t * 140);
    return `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(w / 2)}" ry="${round(1.6 + t * 3)}" fill="#ffd99e" opacity="${round((1 - t) * 0.75 * 100) / 100}"/>`;
  }).join("");
  const waves = Array.from({ length: 140 }, () => {
    const t = random();
    const y = horizon + 10 + t ** 1.6 * (height - horizon - 10);
    const len = between(random, 30, 140) * (1 + t * 2.5);
    const x = between(random, -100, width);
    return `<line x1="${round(x)}" y1="${round(y)}" x2="${round(x + len)}" y2="${round(y)}" stroke="#bfe3dc" stroke-width="${round(1 + t * 2.5)}" opacity="${round(between(random, 0.08, 0.24) * 100) / 100}"/>`;
  }).join("");
  const lights = Array.from(
    { length: 22 },
    () =>
      `<circle cx="${round(between(random, 10, width * 0.3))}" cy="${round(horizon - between(random, 2, 14))}" r="${round(between(random, 1.4, 3))}" fill="#ffe2a6"/>`,
  ).join("");
  return `${svgOpen(
    width,
    height,
    `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3a44"/><stop offset="0.45" stop-color="#3f7d80"/><stop offset="0.8" stop-color="#e8a46a"/><stop offset="1" stop-color="#f7cd8e"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d6e6c"/><stop offset="0.3" stop-color="#174649"/><stop offset="1" stop-color="#06232a"/></linearGradient>
    ${blur("glow", 40)}${blur("cloud", 14)}${blur("haze", 2)}`,
  )}
    <rect width="100%" height="${round(horizon)}" fill="url(#sky)"/>
    <g filter="url(#cloud)" fill="#f2b08a" opacity="0.45">
      <ellipse cx="${round(width * 0.25)}" cy="${round(horizon * 0.55)}" rx="${round(width * 0.22)}" ry="16"/>
      <ellipse cx="${round(width * 0.72)}" cy="${round(horizon * 0.42)}" rx="${round(width * 0.18)}" ry="12"/>
      <ellipse cx="${round(width * 0.55)}" cy="${round(horizon * 0.7)}" rx="${round(width * 0.25)}" ry="10"/>
    </g>
    <circle cx="${round(sunX)}" cy="${round(horizon - 10)}" r="200" fill="#ffcf8a" opacity="0.55" filter="url(#glow)"/>
    <circle cx="${round(sunX)}" cy="${round(horizon - 10)}" r="48" fill="#fff1c9"/>
    <rect y="${round(horizon)}" width="100%" height="${round(height - horizon)}" fill="url(#sea)"/>
    <path d="M0 ${round(horizon)} V${round(horizon - 16)} Q${round(width * 0.12)} ${round(horizon - 30)} ${round(width * 0.24)} ${round(horizon - 12)} L${round(width * 0.32)} ${round(horizon)}Z" fill="#0c2a2e" filter="url(#haze)"/>
    ${lights}
    <g filter="url(#haze)">${glints}</g>
    ${waves}
    <g transform="translate(${round(width * 0.3)} ${round(horizon + 46)})" fill="#06191c"><path d="M-60 0 Q0 16 64 0 L52 12 Q0 22 -48 12Z"/><rect x="-2" y="-70" width="3" height="70"/><path d="M2 -66 L40 -8 L2 -8Z" opacity="0.85"/></g>
    ${svgClose}`;
}

/** Hand-painted Multani kashi tiles: cobalt and turquoise flowers on white glaze. */
function tilesScene({ width, height }) {
  const size = 300;
  const c = size / 2;
  const petals = (count, cy, rx, ry, fill, offset = 0) =>
    ring(
      count,
      (a) =>
        `<ellipse transform="translate(${c} ${c}) rotate(${round(a + offset)})" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`,
    );
  const corner = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="44" fill="#1d3f8f"/><circle cx="${x}" cy="${y}" r="30" fill="#18a0a4"/><circle cx="${x}" cy="${y}" r="11" fill="#f3f1ea"/>`;
  const leaves = [45, 135, 225, 315]
    .map(
      (a) =>
        `<ellipse transform="translate(${c} ${c}) rotate(${a}) translate(0 -98)" rx="13" ry="30" fill="#18a0a4"/><path transform="translate(${c} ${c}) rotate(${a}) translate(0 -98)" d="M0 -28 V28" stroke="#1d3f8f" stroke-width="2.5"/>`,
    )
    .join("");
  const dots = ring(
    16,
    (a) =>
      `<circle transform="translate(${c} ${c}) rotate(${round(a + 11.25)})" cy="-118" r="4.5" fill="#1d3f8f"/>`,
  );
  return `${svgOpen(
    width,
    height,
    `
    <filter id="brush"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <radialGradient id="glaze" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#fbfaf5"/><stop offset="1" stop-color="#e7e2d4"/></radialGradient>
    <pattern id="tile" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
      <rect width="${size}" height="${size}" fill="url(#glaze)"/>
      <g filter="url(#brush)">
        ${corner(0, 0)}${corner(size, 0)}${corner(0, size)}${corner(size, size)}
        ${leaves}${dots}
        ${petals(8, -58, 22, 50, "#1d3f8f")}${petals(8, -40, 12, 30, "#18a0a4", 22.5)}
        <circle cx="${c}" cy="${c}" r="20" fill="#1d3f8f"/><circle cx="${c}" cy="${c}" r="8" fill="#f3f1ea"/>
      </g>
      <rect x="1.5" y="1.5" width="${size - 3}" height="${size - 3}" fill="none" stroke="#cfc7b5" stroke-width="3"/>
    </pattern>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.18"/></linearGradient>`,
  )}
    <rect x="-70" y="-40" width="${width + 140}" height="${height + 80}" fill="url(#tile)"/>
    <rect width="100%" height="100%" fill="url(#sheen)"/>
    ${svgClose}`;
}

const zara = "public/samples/zara-and-rayan";
const mahnoor = "public/samples/mahnoor-and-hamza";

const outputs = [
  {
    file: `${zara}/hero.jpg`,
    svg: shaadiLightsScene({ width: 1600, height: 2000, seed: 2027 }),
  },
  { file: `${zara}/gallery/mehndi.jpg`, svg: mehndiScene({ width: 1200, height: 1500 }) },
  {
    file: `${zara}/gallery/marigolds.jpg`,
    svg: marigoldScene({ width: 1200, height: 1800, seed: 12 }),
  },
  {
    file: `${zara}/gallery/petals.jpg`,
    svg: petalsScene({ width: 1800, height: 1200, seed: 27 }),
  },
  { file: `${zara}/gallery/diyas.jpg`, svg: diyasScene({ width: 1800, height: 1200 }) },
  { file: `${zara}/gallery/jaali.jpg`, svg: jaaliScene({ width: 1400, height: 1400 }) },
  {
    file: `${zara}/gallery/gajra.jpg`,
    svg: gajraScene({ width: 1200, height: 1500, seed: 5 }),
  },
  {
    file: `${zara}/gallery/lahore.jpg`,
    svg: lahoreScene({ width: 1800, height: 1200, seed: 1947 }),
  },
  {
    file: `${mahnoor}/hero.jpg`,
    svg: lanternsScene({ width: 1600, height: 2000, seed: 1903 }),
  },
  {
    file: `${mahnoor}/gallery/sea.jpg`,
    svg: seaScene({ width: 1800, height: 1200, seed: 24 }),
  },
  {
    file: `${mahnoor}/gallery/tiles.jpg`,
    svg: tilesScene({ width: 1200, height: 1500 }),
  },
  {
    file: `${mahnoor}/gallery/motia.jpg`,
    svg: gajraScene({ width: 1200, height: 1500, seed: 9, velvet: tealVelvet }),
  },
  {
    file: `${mahnoor}/gallery/fanoos.jpg`,
    svg: lanternsScene({ width: 1800, height: 1200, seed: 67 }),
  },
];

for (const { file, svg } of outputs) {
  const target = path.join(root, file);
  await mkdir(path.dirname(target), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(target);
  const meta = await sharp(target).metadata();
  console.log(`✓ ${file} (${meta.width}×${meta.height})`);
}
