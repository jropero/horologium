// Drawing kit for the map creatures (romanCreatureArt.ts). Every figure is built from
// shaded forms: a silhouette gets a fill, an optional texture, a light crescent on the
// upper left, a dark one on the lower right and then its ink outline, so all creatures
// are lit from the same side. Units are the 64×64 art box centred on (0, 0), y down.

export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];

export const INK = '#2b2118';
export const TAU = Math.PI * 2;
const SHADE = 'rgba(38,24,14,0.34)';
const LIGHT = 'rgba(255,246,218,0.38)';

/** Everything outside `p` moved by (dx, dy); clipped to `p` it leaves a crescent. */
const outside = (p: Path2D, dx: number, dy: number) => {
  const q = new Path2D();
  q.rect(-80, -80, 160, 160);
  q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  return q;
};

/** A shaded, outlined silhouette. `d` is an SVG path or a ready Path2D. */
export const form = (
  ctx: Ctx,
  fill: string,
  d: string | Path2D,
  texture?: () => void,
  depth = 1.6,
) => {
  const p = typeof d === 'string' ? new Path2D(d) : d;
  ctx.fillStyle = fill;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  texture?.();
  ctx.fillStyle = SHADE;
  ctx.fill(outside(p, -depth, -depth), 'evenodd');
  ctx.fillStyle = LIGHT;
  ctx.fill(outside(p, depth * 0.6, depth * 0.6), 'evenodd');
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke(p);
};

export const oval = (x: number, y: number, rx: number, ry: number, rot = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, rot, 0, TAU);
  return p;
};

/** A thin drawn line: wrinkles, hair, ribs, rigging. */
export const line = (ctx: Ctx, d: string, color = INK, width = 0.6) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(d));
};

/** A flat spot without outline: eyes, sparks, claws. */
export const spot = (ctx: Ctx, x: number, y: number, r: number, color = INK) => {
  ctx.fillStyle = color;
  ctx.fill(oval(x, y, r, r));
};

/** Runs `draw` with the origin at (x, y), turned by `rot` and mirrored when `dir` is −1. */
export const at = (
  ctx: Ctx,
  x: number,
  y: number,
  draw: () => void,
  { rot = 0, scale = 1, dir = 1 }: { rot?: number; scale?: number; dir?: number } = {},
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * dir, scale);
  ctx.rotate(rot);
  draw();
  ctx.restore();
};

interface CurvePoint {
  x: number;
  y: number;
  /** Unit normal. */
  nx: number;
  ny: number;
}
export type Curve = (t: number) => CurvePoint;

/** A smooth curve through the given points (Catmull-Rom). */
export const through = (...pts: Pt[]): Curve => {
  const last = pts.length - 1;
  const p = (i: number) => pts[Math.max(0, Math.min(last, i))];
  const coord = (i: number, u: number, k: 0 | 1) => {
    const [a, b, c, d] = [p(i - 1)[k], p(i)[k], p(i + 1)[k], p(i + 2)[k]];
    return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  };
  const pos = (t: number): Pt => {
    const s = Math.max(0, Math.min(1, t)) * last;
    const i = Math.min(last - 1, Math.floor(s));
    return [coord(i, s - i, 0), coord(i, s - i, 1)];
  };
  return t => {
    const [x, y] = pos(t);
    const [x0, y0] = pos(t - 0.01);
    const [x1, y1] = pos(t + 0.01);
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    return { x, y, nx: -(y1 - y0) / len, ny: (x1 - x0) / len };
  };
};

const widthAt = (widths: number[], t: number) => {
  const s = t * (widths.length - 1);
  const i = Math.min(widths.length - 2, Math.floor(s));
  return widths[i] + (widths[i + 1] - widths[i]) * (s - i);
};

/** The outline of a limb, neck or tail whose thickness follows `widths` along the curve. */
const limbPath = (curve: Curve, widths: number[]) => {
  const N = 28;
  const p = new Path2D();
  const side = (i: number, sign: number) => {
    const c = curve(i / N);
    const w = (widthAt(widths, i / N) / 2) * sign;
    p.lineTo(c.x + c.nx * w, c.y + c.ny * w);
  };
  for (let i = 0; i <= N; i++) side(i, 1);
  for (let i = N; i >= 0; i--) side(i, -1);
  p.closePath();
  return p;
};

/** A limb; `rings` > 0 crosses it with that many bands (belly plates, tail segments). */
export const limb = (ctx: Ctx, fill: string, curve: Curve, widths: number[], rings = 0) =>
  form(
    ctx,
    fill,
    limbPath(curve, widths),
    () => {
      for (let i = 1; i < rings; i++) {
        const t = i / rings;
        const c = curve(t);
        const w = widthAt(widths, t) / 2;
        line(
          ctx,
          `M${c.x + c.nx * w} ${c.y + c.ny * w}L${c.x - c.nx * w * 0.1} ${c.y - c.ny * w * 0.1}`,
          INK,
          0.5,
        );
      }
    },
    Math.min(1.4, Math.max(...widths) * 0.22),
  );

/** Rows of fish or snake scales; call it as a texture, inside the clip. */
export const scales = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, step = 3) => {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  for (let row = 0, y = y0; y <= y1; row++, y += step * 0.7)
    for (let x = x0 + (row % 2) * (step / 2); x <= x1; x += step) {
      ctx.moveTo(x - step / 2, y);
      ctx.arc(x, y, step / 2, Math.PI, 0, true);
    }
  ctx.stroke();
};

/** Short strokes of fur leaning by (dx, dy); call it as a texture, inside the clip. */
export const fur = (
  ctx: Ctx,
  [x0, y0, x1, y1]: [number, number, number, number],
  dx = 1.4,
  dy = 1.8,
) => {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  for (let row = 0, y = y0; y <= y1; row++, y += 2.6)
    for (let x = x0 + (row % 2) * 1.7; x <= x1; x += 3.4) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
    }
  ctx.stroke();
};

/** One lens-shaped feather, lock or flame from the origin of a fan. */
const blade = (x: number, y: number, angle: number, len: number, width: number) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const px = (u: number, v: number) => `${x + c * u - s * v} ${y + s * u + c * v}`;
  return `M${px(0, 0)}Q${px(len * 0.55, -width)} ${px(len, 0)}Q${px(len * 0.55, width)} ${px(0, 0)}Z`;
};

/** A fan of feathers between two angles, lengths going from `len[0]` to `len[1]`. */
export const fan = (
  ctx: Ctx,
  fill: string,
  [x, y]: Pt,
  [a0, a1]: [number, number],
  len: [number, number],
  { n = 7, width = 2.4, quill = false }: { n?: number; width?: number; quill?: boolean } = {},
) => {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = a0 + (a1 - a0) * t;
    const l = len[0] + (len[1] - len[0]) * t;
    form(ctx, fill, blade(x, y, a, l, width), undefined, 0.7);
    if (quill)
      line(
        ctx,
        `M${x + Math.cos(a) * l * 0.4} ${y + Math.sin(a) * l * 0.4}L${x + Math.cos(a) * l * 0.9} ${
          y + Math.sin(a) * l * 0.9
        }`,
        INK,
        0.4,
      );
  }
};
