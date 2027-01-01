/**
 * tamilLandscape.ts — Thanjavur about 1010 CE, for the Tamil hero scene.
 *
 * The view is from the north, looking south: east is on the left, so the sun rises
 * behind the gateways and sets behind the sanctum. From back to front: a far tree line,
 * the temple inside its cloister, an irrigation channel, paddy fields and palms.
 *
 * Sources (Wikipedia, «Brihadisvara Temple, Thanjavur»; IGNCA):
 * - the temple was finished in 1010 and faces east; two gateways stand on the east side,
 *   halls lead to the sanctum, and a pillared cloister surrounds the court;
 * - the tower over the sanctum is 63.4 m high (other measurements give 59.8 m) on a base
 *   30.18 m wide, with 13 tapering storeys, a 7.77 m block with Nandis at its corners, an
 *   eight-sided dome and a gilded finial of 3.81 m; the base mouldings are 1.4 + 3.6 m.
 * Approximate: the height of each storey, the size of the halls, the gateways and the
 * cloister, and the distances along the axis, which are shortened to fit the frame.
 * Left out because they are later: the Nandi pavilion, the Amman and Subrahmanya shrines,
 * and the fort with its moat.
 *
 * The temple is a fixed anchor; palms, fields and egrets change with the seed (the day).
 */

import {
  Monument as SceneMonument,
  Rand,
  SCENE_W,
  SCENE_X0,
  SCENE_X1,
  ShapeDraw,
  ShapeKit,
  buildShape,
  fmt,
  ridge,
  seededRandom,
  tufts,
} from './sceneKit';

export type TamilMonumentKind =
  | 'vimana'
  | 'finial'
  | 'halls'
  | 'innerGate'
  | 'outerGate'
  | 'cloister'
  | 'palm'
  | 'pot';
export type TamilMonument = SceneMonument<TamilMonumentKind>;

/** Ground line of the temple. */
export const TEMPLE_Y = 166;
/** The channel between the temple and the fields. */
export const CHANNEL = { top: 171, bottom: 178 };
/** Units per metre of the tower. */
export const TEMPLE_S = 1.55;
export const VIMANA = { width: 30.18, height: 63.4, cx: 226 };

export interface TamilLandscape {
  farTrees: string;
  temple: TamilMonument[];
  cloister: TamilMonument;
  /** Strip of ground under the temple. */
  court: string;
  channel: string;
  shimmer: string;
  fields: string;
  bunds: string;
  rice: string;
  egrets: string;
  tufts: string;
  palms: TamilMonument[];
  /** Oil lamps in a row on the near bank (festival of lamps). */
  lamps: { x: number; y: number; delay: number }[];
  /** The pot of Thai Pongal. */
  pot: TamilMonument;
  sugarCane: string;
}

// ── The tower ───────────────────────────────────────────────────────────────

const STOREYS = 13;
const WALL_TOP = 15;
const BLOCK_V = 47.5;
const BLOCK_H = 2.2;
const BLOCK_W = 7.77;
const MID = VIMANA.width / 2;

/** Half width of the tower at storey i: a straight taper from the walls to the block. */
const halfAt = (i: number) => 13.6 + ((BLOCK_W / 2 + 0.5 - 13.6) * i) / STOREYS;

const storey = (k: ShapeKit, i: number) => {
  const h = (BLOCK_V - WALL_TOP) / STOREYS;
  const v = WALL_TOP + i * h;
  const half = halfAt(i);
  k.body.rect(MID - half, v, half * 2, h + 0.05);
  // Projecting cornice, and the row of little pavilions that stands on it.
  k.body.rect(MID - half - 0.4, v, half * 2 + 0.8, 0.5);
  k.detail.line(MID - half, v + 0.6, MID + half, v + 0.6);
  const n = Math.max(3, 9 - Math.floor(i / 2));
  const pitch = (half * 2) / n;
  for (let j = 0; j < n; j++) {
    k.relief.dome(MID - half + pitch * (j + 0.5), v + 0.7, pitch * 0.34, h * 0.62);
  }
};

const mouldings = (k: ShapeKit) => {
  k.body.rect(-1.2, 0, VIMANA.width + 2.4, 1.4);
  k.body.rect(-0.5, 1.4, VIMANA.width + 1, 3.6);
  k.detail.line(-1.2, 1.4, VIMANA.width + 1.2, 1.4);
  k.detail.line(-0.5, 3.1, VIMANA.width + 0.5, 3.1);
  k.detail.line(-0.5, 5, VIMANA.width + 0.5, 5);
};

/** Two rows of niches between pilasters on the upright walls. */
const walls = (k: ShapeKit) => {
  k.body.rect(0.6, 5, VIMANA.width - 1.2, WALL_TOP - 5);
  k.detail.line(0.6, 10, VIMANA.width - 0.6, 10);
  k.detail.line(0.2, WALL_TOP, VIMANA.width - 0.2, WALL_TOP);
  for (let i = 0; i < 5; i++) {
    const u = 3.2 + i * 5.94;
    k.relief.rect(u - 1.9, 5.3, 0.55, 9.2).rect(u + 1.35, 5.3, 0.55, 9.2);
    k.open.arch(u - 0.75, 5.8, 1.5, 3.2);
    k.open.arch(u - 0.75, 10.6, 1.5, 3);
  }
};

/** A seated bull in profile, `dir` +1 facing right. */
const nandi = (k: ShapeKit, u: number, v: number, dir: number) => {
  k.body
    .M(u - 1.1 * dir, v)
    .C(u - 1.2 * dir, v + 1.1, u - 0.3 * dir, v + 1.1, u, v + 1)
    .C(u + 0.3 * dir, v + 1.7, u + 0.9 * dir, v + 1.7, u + 1.1 * dir, v + 1.1)
    .L(u + 0.8 * dir, v)
    .Z();
};

const drawVimana: ShapeDraw = k => {
  mouldings(k);
  walls(k);
  for (let i = 0; i < STOREYS; i++) storey(k, i);
  k.body.rect(MID - BLOCK_W / 2, BLOCK_V, BLOCK_W, BLOCK_H);
  const top = BLOCK_V + BLOCK_H;
  nandi(k, MID - 3.1, top, -1);
  nandi(k, MID + 3.1, top, 1);
  // Neck and ribbed dome.
  k.body.rect(MID - 2.3, top, 4.6, 2.2);
  k.open.arch(MID - 0.6, top + 0.2, 1.2, 1.8);
  const domeV = top + 2.2;
  const stupiV = VIMANA.height - 3.81;
  const domeH = stupiV - domeV;
  k.body
    .M(MID - 3, domeV)
    .C(MID - 4.9, domeV + domeH * 0.45, MID - 3, domeV + domeH * 0.9, MID, stupiV + 0.3)
    .C(MID + 3, domeV + domeH * 0.9, MID + 4.9, domeV + domeH * 0.45, MID + 3, domeV)
    .Z();
  for (const r of [-1.9, -0.7, 0.7, 1.9]) {
    k.detail
      .M(MID + r, domeV)
      .C(MID + r * 1.5, domeV + domeH * 0.5, MID + r, domeV + domeH * 0.8, MID, stupiV);
  }
};

/** The gilded finial, on its own because it keeps its gold in any light. */
const drawFinial: ShapeDraw = k => {
  const v = VIMANA.height - 3.81;
  k.body.rect(MID - 0.35, v, 0.7, 1.2).dome(MID, v + 0.5, 0.95, 1.7);
  k.body.poly([MID - 0.3, v + 2, MID + 0.3, v + 2, MID, VIMANA.height]);
};

// ── Halls, gateways, cloister ───────────────────────────────────────────────

const HALLS_W = 58;

/** The closed halls east of the sanctum, flat-roofed, with steps at the front. */
const drawHalls: ShapeDraw = k => {
  k.body.rect(4, 0, 54, 4.6).rect(5, 4.6, 53, 6.6).rect(4.4, 11.2, 53.6, 0.9);
  k.body.rect(24, 12, 34, 2.2);
  k.body.poly([0, 0, 4, 0, 4, 4.2, 3, 4.2, 3, 3.1, 2, 3.1, 2, 2, 1, 2, 1, 1, 0, 1]);
  k.detail.line(4, 2, 58, 2).line(4, 4.6, 58, 4.6).line(4.4, 11.2, 58, 11.2);
  for (let u = 8; u < 56; u += 5) {
    k.relief.rect(u, 4.9, 0.6, 6);
    k.open.arch(u + 2, 5.4, 1.4, 3.2);
  }
};

/**
 * Gateway seen from the side: stepped storeys under a barrel vault, whose end shows its
 * horseshoe gable. Local width `w`, height `h`.
 */
const drawGate =
  (w: number, h: number, storeys: number): ShapeDraw =>
  k => {
    const baseH = h * 0.42;
    const c = w / 2;
    k.body
      .rect(0, 0, w, baseH)
      .rect(-0.5, 0, w + 1, 1.2)
      .rect(-0.4, baseH - 0.6, w + 0.8, 0.8);
    for (let u = 1; u < w - 0.8; u += 2.4) k.relief.rect(u, 1.4, 0.5, baseH - 2.2);
    k.open.arch(c - 1, 1.4, 2, baseH * 0.55);
    const step = (h * 0.32) / storeys;
    let half = c;
    for (let i = 0; i < storeys; i++) {
      half = c - 0.9 * (i + 1);
      const v = baseH + i * step;
      k.body.rect(c - half, v, half * 2, step + 0.05);
      k.detail.line(c - half, v + step - 0.3, c + half, v + step - 0.3);
      for (const t of [-0.6, 0, 0.6])
        k.relief.dome(c + half * t, v + 0.3, half * 0.17, step * 0.6);
    }
    const v = baseH + storeys * step;
    const top = h - v;
    k.body
      .M(c - half * 0.8, v)
      .C(c - half * 1.15, v + top * 0.55, c - half * 0.5, v + top * 0.85, c, v + top)
      .C(c + half * 0.5, v + top * 0.85, c + half * 1.15, v + top * 0.55, c + half * 0.8, v)
      .Z();
    k.open.arch(c - half * 0.35, v + 0.2, half * 0.7, top * 0.55);
    k.torch(c - 2, baseH * 0.4);
    k.torch(c + 2, baseH * 0.4);
  };

const CLOISTER_W = 200;

/** Outer wall of the cloister; the temple rises behind it. */
const drawCloister: ShapeDraw = k => {
  k.body.rect(0, 0, CLOISTER_W, 4.4).rect(-0.3, 4.4, CLOISTER_W + 0.6, 0.6);
  k.detail.line(0, 0.9, CLOISTER_W, 0.9).line(0, 4.3, CLOISTER_W, 4.3);
  for (let u = 2; u < CLOISTER_W - 1; u += 4) k.relief.rect(u, 1, 0.45, 3.2);
};

// ── Palms ───────────────────────────────────────────────────────────────────

const PALM_W = 30;
const FRONDS = [-0.45, -0.05, 0.35, 0.8, 1.25, 1.75, 2.2, 2.75, 3.15, 3.6];

/** Coconut palm: a thin leaning trunk, long drooping fronds and a few nuts. */
const drawCoconut =
  (h: number, lean: number): ShapeDraw =>
  (k, rand) => {
    const foot = PALM_W / 2;
    const cx = foot + lean;
    k.body
      .M(foot - 0.9, 0)
      .C(foot - 0.4, h * 0.35, cx - 0.9, h * 0.7, cx - 0.4, h)
      .L(cx + 0.4, h)
      .C(cx - 0.1, h * 0.7, foot + 0.5, h * 0.35, foot + 0.9, 0)
      .Z();
    for (const angle of FRONDS) {
      const a = angle + (rand() - 0.5) * 0.3;
      const len = 10 + rand() * 3.5;
      const du = Math.cos(a) * len;
      const rise = Math.sin(a) * len * 0.75;
      const droop = 2 + Math.abs(du) * 0.55;
      const [tu, tv] = [cx + du, h + rise - droop];
      const [mu, mv] = [cx + du * 0.5, h + rise * 0.85 + 1.6];
      k.body
        .M(cx, h + 0.4)
        .C(cx + du * 0.2, h + rise * 0.6 + 1.4, mu, mv + 0.7, tu, tv)
        .C(mu - du * 0.05, mv - 1.5, cx + du * 0.2, h + rise * 0.4, cx, h - 0.5)
        .Z();
    }
    k.relief.dome(cx - 0.9, h - 1.7, 0.75, 1.3).dome(cx + 0.9, h - 1.9, 0.75, 1.3);
  };

const buildPalms = (rand: Rand): TamilMonument[] =>
  [
    [-26, 199, 1.05, 52, 7],
    [4, 204, 0.9, 40, -4],
    [292, 204, 1.05, 46, -7],
    [318, 200, 0.9, 56, -3],
  ].map(([x, base, s, h, lean]) =>
    buildShape(
      'palm',
      drawCoconut(h + rand() * 6, lean + (rand() - 0.5) * 2),
      PALM_W,
      x - (PALM_W / 2) * s + (rand() - 0.5) * 6,
      base,
      s,
      false,
      rand,
    ),
  );

// ── Fields ──────────────────────────────────────────────────────────────────

const FIELD_ROWS = [CHANNEL.bottom + 2, 185, 192, 201];

/** Earth banks of one row of paddies; they run away from the viewer towards the middle. */
const bundsOfRow = (y0: number, y1: number) => {
  let d = `M${SCENE_X0 - 5} ${y0}H${SCENE_X1 + 5}`;
  for (let i = -6; i <= 6; i++) {
    const at = (y: number) => fmt(150 + i * (34 + (y - 180) * 1.6));
    d += `M${at(y0)} ${y0}L${at(y1)} ${y1}`;
  }
  return d;
};

const riceOfRow = (rand: Rand, row: number, y0: number, y1: number) => {
  let d = '';
  const gap = 2.6 + row * 0.9;
  for (let y = y0 + 2; y < y1 - 0.6; y += 1.9 + row * 0.5) {
    for (let x = SCENE_X0 + rand() * gap; x < SCENE_X1; x += gap) {
      const h = 1 + row * 0.45 + rand() * 0.5;
      d += `M${fmt(x)} ${fmt(y)}l${fmt(-h * 0.35)} ${fmt(-h)}M${fmt(x)} ${fmt(y)}l${fmt(h * 0.3)} ${fmt(-h)}`;
    }
  }
  return d;
};

/** Flooded paddies between earth banks, wider towards the viewer. */
const buildFields = (rand: Rand) => {
  const rows = FIELD_ROWS.slice(1).map((y1, i) => [FIELD_ROWS[i], y1] as const);
  return {
    bunds: rows.map(([y0, y1]) => bundsOfRow(y0, y1)).join(''),
    rice: rows.map(([y0, y1], i) => riceOfRow(rand, i, y0, y1)).join(''),
  };
};

/** A white egret standing in the water. */
const egret = (x: number, y: number, s: number, dir: number) =>
  `M${fmt(x)} ${fmt(y - 2 * s)}q${fmt(1.6 * s * dir)} ${fmt(-1.5 * s)} ${fmt(2.6 * s * dir)} ${fmt(-1.2 * s)}` +
  `q${fmt(0.9 * s * dir)} ${fmt(-0.7 * s)} ${fmt(0.5 * s * dir)} ${fmt(-2 * s)}` +
  `q${fmt(0.2 * s * dir)} ${fmt(-0.8 * s)} ${fmt(1.7 * s * dir)} ${fmt(-0.3 * s)}` +
  `l${fmt(-1.1 * s * dir)} ${fmt(0.25 * s)}q${fmt(0.9 * s * dir)} ${fmt(2.2 * s)} ${fmt(-0.6 * s * dir)} ${fmt(3 * s)}` +
  `q${fmt(-1.4 * s * dir)} ${fmt(1 * s)} ${fmt(-3 * s * dir)} ${fmt(0.25 * s)}Z`;

const buildEgrets = (rand: Rand) => {
  let d = '';
  const n = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    d += egret(50 + rand() * 200, 186 + rand() * 10, 0.9 + rand() * 0.3, rand() < 0.5 ? 1 : -1);
  }
  return d;
};

const buildShimmer = (rand: Rand) => {
  let d = '';
  for (let i = 0; i < 46; i++) {
    const y = CHANNEL.top + 1 + rand() * (CHANNEL.bottom - CHANNEL.top - 2);
    d += `M${fmt(SCENE_X0 + rand() * SCENE_W)} ${fmt(y)}h${fmt(2 + rand() * 7)}`;
  }
  return d;
};

// ── Festive details ─────────────────────────────────────────────────────────

const POT_X = 92;

/** Clay pot on three stones over a fire, with the rice foaming over the rim. */
const drawPot: ShapeDraw = k => {
  k.body.dome(2, 0, 1.6, 1.8).dome(10, 0, 1.6, 1.8);
  k.body
    .M(3.6, 1.8)
    .C(-0.6, 4, 0, 9, 3.4, 10)
    .L(3, 11.2)
    .L(9, 11.2)
    .L(8.6, 10)
    .C(12, 9, 12.6, 4, 8.4, 1.8)
    .Z();
  k.relief.dome(4.4, 11, 1.7, 1.5).dome(6.4, 11.1, 1.8, 2.2).dome(8.2, 11, 1.5, 1.4);
  k.detail.line(1.3, 8.2, 10.7, 8.2);
  k.open.poly([4, 0, 5, 1.9, 6, 0.7, 7, 2, 8, 0]);
  k.torch(6, 0.8);
};

const cane = (x: number, h: number, lean: number) => {
  const top = `${fmt(x + lean)} ${fmt(198 - h)}`;
  let d = `M${fmt(x)} 198L${top}`;
  for (const [dx, dy] of [
    [-7, -3],
    [-4, -8],
    [3, -9],
    [7, -4],
  ]) {
    d += `M${top}q${fmt(dx * 0.4)} ${fmt(dy)} ${dx} ${fmt(dy + 5)}`;
  }
  return d;
};

const SUGAR_CANE = cane(78, 36, 6) + cane(82, 31, 5) + cane(122, 36, -6) + cane(118, 32, -5);

const buildLamps = (rand: Rand) =>
  Array.from({ length: 30 }, (_, i) => ({
    x: SCENE_X0 + 8 + i * 12.5,
    y: CHANNEL.bottom + 1.2,
    delay: rand() * 4,
  }));

// ── Landscape ───────────────────────────────────────────────────────────────

const GATE_FAR_X = -2;
const GATE_NEAR_X = 62;

const buildTemple = (rand: Rand): TamilMonument[] => {
  const at = (
    kind: TamilMonumentKind,
    draw: ShapeDraw,
    width: number,
    x: number,
    s = TEMPLE_S,
  ) => buildShape(kind, draw, width, x, TEMPLE_Y, s, false, rand);
  const vimanaX = VIMANA.cx - (VIMANA.width / 2) * TEMPLE_S;
  return [
    at('halls', drawHalls, HALLS_W, vimanaX - 56.5 * TEMPLE_S),
    at('vimana', drawVimana, VIMANA.width, vimanaX),
    at('finial', drawFinial, VIMANA.width, vimanaX),
    at('innerGate', drawGate(13, 21, 2), 13, GATE_NEAR_X),
    at('outerGate', drawGate(15, 29, 4), 15, GATE_FAR_X),
  ];
};

const band = (y0: number, y1: number) =>
  `M${SCENE_X0 - 5} ${y0}L${SCENE_X1 + 5} ${y0}L${SCENE_X1 + 5} ${y1}L${SCENE_X0 - 5} ${y1}Z`;

/** Layers that must span the whole visible width. */
export const fullWidthLayers = (land: TamilLandscape) => [
  land.farTrees,
  land.court,
  land.channel,
  land.fields,
];

export const generateTamilLandscape = (seed: number): TamilLandscape => {
  // The temple has its own generator: its lamps don't change from day to day.
  const fixed = seededRandom(1010);
  const rand = seededRandom(seed);
  const phase = rand() * 6;
  return {
    temple: buildTemple(fixed),
    cloister: buildShape(
      'cloister',
      drawCloister,
      CLOISTER_W,
      GATE_NEAR_X + 8,
      TEMPLE_Y + 2,
      TEMPLE_S,
      false,
      fixed,
    ),
    farTrees: ridge(
      x => 158 + Math.sin(x * 0.11 + phase) * 1.8 + Math.sin(x * 0.37 + phase * 2) * 1.5,
      TEMPLE_Y + 1,
    ),
    court: band(TEMPLE_Y, CHANNEL.top + 0.5),
    channel: band(CHANNEL.top, CHANNEL.bottom),
    shimmer: buildShimmer(rand),
    fields: band(CHANNEL.bottom, 207),
    ...buildFields(rand),
    egrets: buildEgrets(rand),
    tufts: tufts(rand, 60, () => CHANNEL.top),
    palms: buildPalms(rand),
    lamps: buildLamps(rand),
    pot: buildShape('pot', drawPot, 12, POT_X - 6, 197, 1.9, false, rand),
    sugarCane: SUGAR_CANE,
  };
};
