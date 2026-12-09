/**
 * Geometry for a Mughal cusped arch: a pointed arch whose inner edge is made
 * of small lobes, as in the Diwan-i-Aam at Lahore Fort.
 *
 * The shape is computed once, in a 400 × 500 drawing space that matches the
 * 4:5 photo frame, and exported both as an SVG outline and as a unit-space
 * clip path for masking the photograph.
 */

export const ARCH_WIDTH = 400;
export const ARCH_HEIGHT = 500;

/** Where the curve springs from the straight sides, from the top. */
const SPRING = 172;
const LOBES_PER_SIDE = 4;
/** Lobe radius relative to its chord. 0.5 is a semicircle; larger is shallower. */
const LOBE_RADIUS = 0.62;

type Point = { x: number; y: number };

function cubic(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u ** 3 * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t ** 3 * p3.x,
    y: u ** 3 * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t ** 3 * p3.y,
  };
}

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

/** Points spaced evenly along the curve's length, so every lobe is the same size. */
function evenlySpaced(curve: Point[], segments: number): Point[] {
  const lengths = [0];
  for (let i = 1; i < curve.length; i++) {
    lengths.push(lengths[i - 1] + distance(curve[i - 1], curve[i]));
  }
  const total = lengths[lengths.length - 1];
  const result: Point[] = [];
  for (let s = 0; s <= segments; s++) {
    const target = (s / segments) * total;
    const i = Math.max(
      1,
      lengths.findIndex((l) => l >= target),
    );
    const span = lengths[i] - lengths[i - 1] || 1;
    const t = (target - lengths[i - 1]) / span;
    result.push({
      x: curve[i - 1].x + (curve[i].x - curve[i - 1].x) * t,
      y: curve[i - 1].y + (curve[i].y - curve[i - 1].y) * t,
    });
  }
  return result;
}

const leftHalf = evenlySpaced(
  Array.from({ length: 240 }, (_, i) =>
    cubic(
      { x: 0, y: SPRING },
      { x: 0, y: SPRING * 0.4 },
      { x: ARCH_WIDTH * 0.3, y: ARCH_HEIGHT * 0.045 },
      { x: ARCH_WIDTH / 2, y: 0 },
      i / 239,
    ),
  ),
  LOBES_PER_SIDE,
);
const rightHalf = [...leftHalf].reverse().map((p) => ({ x: ARCH_WIDTH - p.x, y: p.y }));
/** From the left springing point, over the apex, to the right springing point. */
const crown = [...leftHalf, ...rightHalf.slice(1)];

const fixed = (n: number) => Number(n.toFixed(5));

/** Lobes as SVG arcs. Each bulges outwards (sweep flag 1 on this clockwise path). */
function lobes(scaleX: number, scaleY: number) {
  let d = "";
  for (let i = 1; i < crown.length; i++) {
    const r = distance(crown[i - 1], crown[i]) * LOBE_RADIUS;
    d += ` A${fixed(r * scaleX)} ${fixed(r * scaleY)} 0 0 1 ${fixed(crown[i].x * scaleX)} ${fixed(crown[i].y * scaleY)}`;
  }
  return d;
}

/** The arch outline in the 400 × 500 drawing space, open at the bottom like a doorway. */
export const archOutlinePath = `M0 ${ARCH_HEIGHT} L0 ${SPRING}${lobes(1, 1)} L${ARCH_WIDTH} ${ARCH_HEIGHT}`;

/** The same shape in 0–1 units, for clipPathUnits="objectBoundingBox". */
export const archClipPath = `M0 1 L0 ${fixed(SPRING / ARCH_HEIGHT)}${lobes(
  1 / ARCH_WIDTH,
  1 / ARCH_HEIGHT,
)} L1 1 Z`;
