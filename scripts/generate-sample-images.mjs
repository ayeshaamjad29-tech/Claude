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

const outputs = [
  {
    file: "public/samples/zara-and-rayan/hero.jpg",
    svg: shaadiLightsScene({ width: 1600, height: 2000, seed: 2027 }),
  },
];

for (const { file, svg } of outputs) {
  const target = path.join(root, file);
  await mkdir(path.dirname(target), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(target);
  const meta = await sharp(target).metadata();
  console.log(`✓ ${file} (${meta.width}×${meta.height})`);
}
