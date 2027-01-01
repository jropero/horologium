// Art of the creatures on the Roman map, one function each (see romanCreatureKit.ts for
// the shared forms and light). Keep every figure inside ±31 and readable at 56 px: a clear
// silhouette first, texture second.

import {
  at,
  Ctx,
  fan,
  form,
  fur,
  INK,
  limb,
  line,
  oval,
  Pt,
  scales,
  spot,
  TAU,
  through,
} from './romanCreatureKit';

const TERRA = '#b0603c';
const OLIVE = '#7f8a48';
const OLIVE_DARK = '#5f6a38';
const OCHRE = '#c09a55';
const OCHRE_DARK = '#94713b';
const UMBER = '#7a5a3c';
const UMBER_DARK = '#54402c';
const SKIN = '#d9b48a';
const SKIN_DARK = '#b98f66';
const CREAM = '#efe6cc';
const GOLD = '#d9a93a';
const BRONZE = '#b5873f';
const FLAME = '#d9562b';
const MOUTH = '#8c2f22';
const SEA = '#9fb9c4';
const SEA_DEEP = '#6b8f9e';
const FOAM = 'rgba(230,238,240,0.9)';

// ── Shared parts ─────────────────────────────────────────────────────────────

const ground = (ctx: Ctx, y = 29, rx = 20) => {
  ctx.fillStyle = 'rgba(60,40,20,0.2)';
  ctx.fill(oval(0, y, rx, 2.2));
  line(
    ctx,
    `M${-rx} ${y}l-1-3M${-rx + 2} ${y}l.6-3.4M${rx - 2} ${y}l-.5-3M${rx} ${y}l1.2-3.4`,
    OLIVE_DARK,
    0.8,
  );
};

const waves = (ctx: Ctx, y = 27) => {
  const row = (x: number, yy: number, n: number) => `M${x} ${yy}${'q3-3.4 6 0t6 0'.repeat(n)}`;
  line(ctx, row(-27, y, 4) + row(-20, y + 3, 3), FOAM, 1.1);
};

/** A quadruped's leg: thigh, hock and paw (or a cloven hoof). */
const leg = (ctx: Ctx, fill: string, pts: [Pt, Pt, Pt], hoof = false, thigh = 7) => {
  limb(ctx, fill, through(...pts), [thigh, 4, 2.6, 2.8]);
  const [x, y] = pts[2];
  if (hoof) {
    form(ctx, UMBER_DARK, `M${x - 1.6} ${y - 1}h3.2l.9 3h-5.4z`, undefined, 0.6);
    line(ctx, `M${x - 0.4} ${y}v2`, CREAM, 0.5);
  } else {
    form(ctx, fill, oval(x - 1, y + 0.6, 2.8, 1.6), undefined, 0.6);
    line(ctx, `M${x - 2.4} ${y + 0.4}v1.4M${x - 1} ${y + 0.4}v1.6`, INK, 0.5);
  }
};

/** A snake's head with open jaws, facing +x. */
const serpentHead = (ctx: Ctx, fill: string) => {
  form(ctx, MOUTH, 'M-1 0L8-1L6.5 3.2L-1 3Z', undefined, 0.4);
  line(ctx, 'M3 1.6Q7 .6 9 1.6L11.5.4M9 1.6L11.5 2.8', FLAME, 0.7);
  form(ctx, fill, 'M-4 1.4Q-4.6 4.6 0 4.8Q4 5 7 3.4Q3 2.4-1 1.6Z', undefined, 0.7);
  form(ctx, fill, 'M-4.4 2Q-5.4-3.4 0-4Q3-4.2 5-2.6Q9-2 9.4-.4Q5 .9 0 .6Z', undefined, 1);
  line(ctx, 'M7.6-.1l-.3 1.7M5.4.3l-.2 1.3', CREAM, 0.7);
  spot(ctx, 1.4, -1.8, 1, GOLD);
  spot(ctx, 1.7, -1.8, 0.5);
};

/** A dog's head with bared teeth, facing +x. */
const dogHead = (ctx: Ctx, fill: string) => {
  form(ctx, MOUTH, 'M1 .5L9 .2L7.5 3.4L1 3.4Z', undefined, 0.4);
  form(ctx, fill, 'M-3 2Q1 2.4 7.6 3.2Q7 5-.2 5Q-4 4.6-4 1Z', undefined, 0.7);
  form(
    ctx,
    fill,
    'M-5 2Q-6.4-4.6-.4-5Q2.4-5 3.4-2.6L9-1.6Q10.8-.8 9.6.8Q5 1.6 1 1Z',
    undefined,
    1,
  );
  form(ctx, UMBER_DARK, 'M-3.6-3.4Q-7-8-5.4-10.4Q-1.6-8.6-.2-4.6Z', undefined, 0.6);
  line(ctx, 'M8.2.9l-.5 1.4M6.2 1.1l-.4 1.2M4.4 1.1l-.3 1.2', CREAM, 0.7);
  spot(ctx, 9.4, -0.9, 0.9);
  spot(ctx, 1.6, -2.4, 0.8);
};

/** A bearded man's head, full face, about 10 units tall. */
const manHead = (ctx: Ctx, hair: string, skin = SKIN) => {
  form(ctx, hair, 'M-5.4 2Q-7-6.4 0-6.8Q7-6.4 5.4 2L4 5H-4Z', undefined, 1);
  form(ctx, skin, 'M-3.8-2Q0-5 3.8-2Q4.4 3 0 5.4Q-4.4 3-3.8-2Z', undefined, 0.9);
  form(ctx, hair, 'M-4.2.8Q-2.4 2.6 0 1.8Q2.4 2.6 4.2.8Q4.6 6.6 0 9Q-4.6 6.6-4.2.8Z', () =>
    line(ctx, 'M-2 3.4l.6 4M0 3v5M2 3.4l-.6 4', INK, 0.4),
  );
  line(ctx, 'M-2.8-1.6h1.8M1-1.6h1.8M0-1l-.5 2h1M-1.2 3h2.4', INK, 0.7);
  spot(ctx, -1.8, -0.5, 0.55);
  spot(ctx, 1.8, -0.5, 0.55);
};

const TORSO = 'M-9-8Q-4-11 0-9.4Q4-11 9-8Q10-2 6.6 3L6 10H-6L-6.6 3Q-10-2-9-8Z';
/** A muscled bare torso, 18 wide at the shoulders, waist at y 10. */
const torso = (ctx: Ctx, skin = SKIN) => {
  form(ctx, skin, TORSO);
  line(
    ctx,
    'M0-7V8M-6.4-2.4Q-3 .6 0-2.4Q3 .6 6.4-2.4M-3.6 2.4h7.2M-3.4 5.2h6.8',
    'rgba(70,40,20,.65)',
    0.6,
  );
};

const spear = (ctx: Ctx, [x0, y0]: Pt, [x1, y1]: Pt) => {
  limb(ctx, UMBER, through([x0, y0], [x1, y1]), [1.3, 1.3]);
  const a = Math.atan2(y1 - y0, x1 - x0);
  at(ctx, x1, y1, () => form(ctx, CREAM, 'M-1-1.7L5 0L-1 1.7Z', undefined, 0.6), { rot: a });
};

/** A forked fish tail fin opening along +x. */
const fluke = (ctx: Ctx, fill = SEA_DEEP) =>
  form(
    ctx,
    fill,
    'M-1 0Q4-2 7-8Q10-3 6.4 0Q10 3 7 8Q4 2-1 0Z',
    () => line(ctx, 'M1 0L8-5M1 0L8 5M1 0L7-2M1 0L7 2', INK, 0.4),
    0.9,
  );

// ── Creatures ────────────────────────────────────────────────────────────────

const HYDRA_HEADS: [number, number, number, number][] = [
  // x, y, direction, tilt
  [-3, -25, -1, -0.5],
  [12, -23, 1, -0.4],
  [-16, -19, -1, -0.2],
  [21, -13, 1, -0.1],
  [-22, -7, -1, 0.1],
  [22, -1, 1, 0.3],
  [-20, 6, -1, 0.4],
];
export const hydra = (ctx: Ctx) => {
  ground(ctx);
  limb(
    ctx,
    OLIVE,
    through([8, 20], [20, 27], [29, 22], [25, 14], [20, 17]),
    [9, 6, 4, 2.5, 0.6],
    16,
  );
  for (const [x, y, dir, rot] of HYDRA_HEADS) {
    limb(
      ctx,
      OLIVE,
      through(
        [dir * 2, 14],
        [x * 0.35 + dir * 3, y * 0.3 + 6],
        [x * 0.95 - dir * 5, y * 0.6 + 5],
        [x, y],
      ),
      [6.5, 4.6, 3.6, 4],
      15,
    );
    at(ctx, x, y, () => serpentHead(ctx, OLIVE), { dir, rot, scale: 0.72 });
  }
  limb(ctx, OLIVE_DARK, through([8, 17], [13, 22], [10, 28]), [7, 4.5, 3]);
  form(ctx, OLIVE, 'M-13 20Q-13 9 0 8Q13 9 13 20Q11 28 0 28Q-11 28-13 20Z', () =>
    scales(ctx, -14, 8, 14, 29, 3.4),
  );
  form(ctx, CREAM, 'M-5 12Q0 9 5 12Q7 21 3.5 27.4H-3.5Q-7 21-5 12Z', () =>
    line(ctx, 'M-7 14h14M-7 17h14M-7 20h14M-7 23h14M-7 26h14', INK, 0.5),
  );
  limb(ctx, OLIVE, through([-9, 17], [-15, 22], [-11, 28]), [7, 4.5, 3]);
  line(
    ctx,
    'M-13 28.5l-2 1.2M-11 29l-.8 1.6M-9.6 28.6l.6 1.6M8.6 28.6l-.6 1.6M10.6 29l.6 1.6M12 28.4l1.8 1.2',
    CREAM,
    1,
  );
};

export const scylla = (ctx: Ctx) => {
  for (const dir of [-1, 1]) {
    limb(
      ctx,
      SEA,
      through([dir * 4, 14], [dir * 16, 23], [dir * 27, 16], [dir * 23, 5], [dir * 19, 2]),
      [10, 7.5, 5, 3, 1.8],
      18,
    );
    at(ctx, dir * 20, 3, () => fluke(ctx), { dir, rot: -2, scale: 0.85 });
  }
  limb(ctx, SKIN, through([-6, -7], [-14, -9], [-16, -18]), [3.8, 3, 2.2]);
  form(
    ctx,
    UMBER_DARK,
    'M-5-14Q-7-25 1-25Q8-24 7-15Q12-10 9-2Q12 2 8 5Q5-4 3-8L-4-8Q-8-5-10 0Q-10-8-5-14Z',
    () => line(ctx, 'M7-18Q8-10 7 0M4-20Q7-8 8 3M-5-14Q-8-9-9-3', OCHRE_DARK, 0.5),
  );
  limb(ctx, SKIN, through([-2, -12], [-2, -8]), [3, 3.4]);
  form(ctx, SKIN, 'M-7-7Q0-10 6-7Q7-3 4.6 2L6 11H-7L-5 2Q-8-3-7-7Z');
  line(ctx, 'M-5.4-1.6Q-3.4 1-1-1.4Q1.6 1 4-1.6M-.6 4v3', 'rgba(70,40,20,.7)', 0.6);
  form(ctx, SKIN, 'M-5-18Q-4-22 0-22Q4-21 3-16Q1-12-1.6-12Q-5-13-5-18Z', undefined, 0.9);
  line(ctx, 'M-4-18h1.8M-.4-18h2M-1.6-17l-.6 2M-2.6-13.8h1.8', INK, 0.6);
  limb(ctx, SKIN, through([5, -6], [13, -6], [16, -14]), [3.8, 3, 2.2]);
  spear(ctx, [18, 2], [15, -28]);
  line(ctx, 'M11.4-29Q11-24 15.4-24Q19.6-24.4 18.6-29.6', CREAM, 1.3);
  form(ctx, SEA_DEEP, 'M-9 8Q0 5 9 8L11 17Q0 22-11 17Z', () => scales(ctx, -12, 7, 12, 22, 3));
  at(ctx, -9, 14, () => dogHead(ctx, OCHRE), { dir: -1, rot: -0.1, scale: 0.9 });
  at(ctx, 10, 13, () => dogHead(ctx, OCHRE), { rot: -0.15, scale: 0.9 });
  at(ctx, -1, 19, () => dogHead(ctx, UMBER), { rot: 0.25, scale: 0.9 });
  waves(ctx);
};

export const cyclopes = (ctx: Ctx) => {
  ground(ctx);
  limb(ctx, SKIN, through([-5, 11], [-8, 19], [-7, 27]), [8, 6, 4]);
  limb(ctx, SKIN, through([5, 11], [9, 19], [9, 27]), [8, 6, 4]);
  form(ctx, SKIN, oval(-9, 28, 4, 1.8), undefined, 0.7);
  form(ctx, SKIN, oval(11, 28, 4, 1.8), undefined, 0.7);
  // Club, raised behind the head.
  limb(ctx, UMBER, through([12, -12], [20, -20], [26, -27]), [3, 5.5, 8]);
  line(ctx, 'M19-22l2.4.6M22-20l.6-2.4M25-28l-1 2.6M27-24l-2.4-.4', INK, 0.8);
  limb(ctx, SKIN, through([9, -5], [18, -5], [15, -14]), [7.5, 5.5, 4]);
  limb(ctx, SKIN, through([-9, -5], [-19, 0], [-20, 10]), [7.5, 5.5, 4]);
  form(ctx, '#9a9184', 'M-27 12L-24 7L-17 8L-14 13L-17 19L-24 19Z', () =>
    line(ctx, 'M-24 7l2 5l-5 1M-22 12l5 1l-1 6', INK, 0.5),
  );
  at(ctx, 0, 1, () => torso(ctx), { scale: 1.25 });
  form(ctx, OCHRE, 'M-10 8Q0 12 10 8L12 18L8 16L5 20L1 17L-3 20.6L-6 16.6L-11 19Z', () =>
    fur(ctx, [-12, 8, 12, 20]),
  );
  // Head: one great eye under a single brow.
  form(
    ctx,
    UMBER_DARK,
    'M-8-10Q-11-26 0-27Q11-26 8-10L5-6H-5Z',
    () => line(ctx, 'M-7-12Q-8-20-3-25M7-12Q8-20 3-25', OCHRE_DARK, 0.6),
    1.2,
  );
  form(ctx, SKIN, 'M-6-17Q0-22 6-17Q7-9 0-6Q-7-9-6-17Z');
  form(ctx, UMBER_DARK, 'M-7-12Q-3-9 0-10.4Q3-9 7-12Q8-3 0 1Q-8-3-7-12Z', () =>
    line(ctx, 'M-4-7l1.4 5M0-7v7M4-7l-1.4 5', OCHRE_DARK, 0.6),
  );
  line(ctx, 'M-2.4-8h4.8', MOUTH, 1.1);
  form(ctx, CREAM, oval(0, -15.4, 3.6, 2.5), undefined, 0.5);
  spot(ctx, 0, -15.3, 1.8, TERRA);
  spot(ctx, 0, -15.3, 0.9);
  line(ctx, 'M-5-18.4Q0-20.6 5-18.4', INK, 1.5);
};

export const cynocephali = (ctx: Ctx) => {
  ground(ctx, 29, 17);
  // Hide cloak hanging behind.
  form(ctx, UMBER_DARK, 'M-5-9Q-15-2-15 21L-11 18L-8 22L-3 17L2-6Z', () =>
    fur(ctx, [-16, -9, 2, 22], -1, 2),
  );
  limb(ctx, UMBER, through([-3, 11], [-7, 19], [-7, 27]), [7, 5, 3]);
  limb(ctx, UMBER, through([4, 11], [8, 18], [6, 27]), [7, 5, 3]);
  form(ctx, UMBER, oval(-5.4, 28, 3.6, 1.6), undefined, 0.6);
  form(ctx, UMBER, oval(8, 28, 3.6, 1.6), undefined, 0.6);
  spear(ctx, [14, 28], [19, -25]);
  at(ctx, 0, 1, () => torso(ctx, UMBER), { scale: 0.92 });
  form(ctx, TERRA, 'M-8 7Q0 10 8 7L10 18L6 16L3 20L-1 16.6L-5 20L-9 16.6Z', () =>
    fur(ctx, [-10, 7, 10, 20]),
  );
  limb(ctx, UMBER, through([7, -5], [12, 2], [17, -2]), [5, 4, 3]);
  limb(ctx, UMBER, through([-7, -5], [-13, 2], [-9, 9]), [5, 4, 3]);
  limb(ctx, UMBER, through([-1, -6], [0, -13]), [8, 6.5]);
  form(ctx, TERRA, 'M-8-7Q0-3 8-7L7-3Q0 1-7-3Z', undefined, 0.8);
  at(ctx, 0, -17, () => dogHead(ctx, UMBER), { scale: 1.25, rot: -0.15 });
};

export const blemmyae = (ctx: Ctx) => {
  ground(ctx, 29, 17);
  limb(ctx, SKIN, through([-5, 14], [-8, 20], [-7, 27]), [7, 5.5, 3.4]);
  limb(ctx, SKIN, through([5, 14], [8, 20], [7, 27]), [7, 5.5, 3.4]);
  form(ctx, SKIN, oval(-9, 28, 3.8, 1.6), undefined, 0.6);
  form(ctx, SKIN, oval(9, 28, 3.8, 1.6), undefined, 0.6);
  spear(ctx, [21, 28], [21, -26]);
  limb(ctx, SKIN, through([12, -11], [18, -4], [21, 3]), [7, 5, 3.4]);
  limb(ctx, SKIN, through([-12, -11], [-19, -3], [-18, 7]), [7, 5, 3.4]);
  // Headless trunk: the shoulders are its crown.
  form(
    ctx,
    SKIN,
    'M-14-12Q-9-19-3-16.6Q0-15.6 3-16.6Q9-19 14-12Q16-4 11 4L10 15H-10L-11 4Q-16-4-14-12Z',
    undefined,
    2,
  );
  line(ctx, 'M-4-16Q0-13.6 4-16', INK, 0.7);
  for (const x of [-5.4, 5.4]) {
    form(ctx, CREAM, oval(x, -6.4, 3.7, 2.5), undefined, 0.5);
    spot(ctx, x, -6.2, 1.6, UMBER);
    spot(ctx, x, -6.2, 0.8);
    line(ctx, `M${x - 4} -9.4Q${x} -12 ${x + 4} -9.6`, INK, 1.3);
  }
  form(ctx, SKIN_DARK, 'M-1.4-6Q-3.4 0-2.8 1Q0 2.6 2.8 1Q3.4 0 1.4-6', undefined, 0.8);
  form(ctx, MOUTH, 'M-6.4 4.6Q0 3.4 6.4 4.6Q3.6 9.4 0 9.4Q-3.6 9.4-6.4 4.6Z', undefined, 0.5);
  line(ctx, 'M-4.6 5.1H4.6', CREAM, 1.2);
  form(ctx, TERRA, 'M-10.6 11.6Q0 14.6 10.6 11.6L11.6 20L4 19L0 23L-4 19L-11.6 20Z', () =>
    line(ctx, 'M-7 13l-1 7M-3 14v6M3 14v6M7 13l1 7', INK, 0.5),
  );
  form(ctx, BRONZE, oval(-19, 9, 6.6, 8));
  line(ctx, 'M-19 3.6Q-15 9-19 14.4Q-23 9-19 3.6', INK, 0.6);
  spot(ctx, -19, 9, 1.5, CREAM);
};

export const sciapodae = (ctx: Ctx) => {
  ground(ctx, 29, 25);
  // The sun it hides from.
  fan(ctx, GOLD, [21, -22], [0, TAU * 0.9], [9, 9], { n: 10, width: 1.6 });
  form(ctx, GOLD, oval(21, -22, 4.4, 4.4));
  limb(ctx, SKIN, through([8, 23], [15, 12], [10, 0]), [8, 6, 4.6]);
  // The great foot as a parasol, sole towards us: heel, arch, ball and five toes.
  at(
    ctx,
    0,
    -8,
    () => {
      for (const [x, y, rx, ry] of [
        [-19.5, -7.4, 4.6, 3.6],
        [-21.6, -1.8, 3.4, 2.3],
        [-21, 2.4, 3, 2],
        [-19.4, 6.2, 2.7, 1.9],
        [-17, 9.4, 2.4, 1.8],
      ])
        form(ctx, SKIN, oval(x, y, rx, ry), undefined, 0.8);
      form(
        ctx,
        SKIN,
        'M-15-11Q-6-13 1-8Q9-5 17-7Q25-6 25 1Q24 8 15 7Q7 5 0 9Q-9 14-16 9Q-20 0-15-11Z',
        () => {
          ctx.fillStyle = 'rgba(190,110,80,.35)';
          ctx.fill(oval(-10, 0, 6.5, 8));
          ctx.fill(oval(18, 0, 4.6, 4.6));
        },
        2,
      );
      line(ctx, 'M-3-7Q0 0-4 8M1-5Q4 0 1 6M5-3Q7 1 5 4', 'rgba(70,40,20,.55)', 0.7);
    },
    { rot: 0.08 },
  );
  // Reclining body, arm under the head.
  form(ctx, SKIN, 'M-16 20Q-8 15 2 18Q12 17 13 23Q12 28 2 27.6Q-10 28-16 26Z');
  form(ctx, TERRA, 'M-3 17.4Q8 15.6 14 20Q15 27 9 28Q1 28.4-3 27.6Q-1 22-3 17.4Z', () =>
    line(ctx, 'M1 17q2 5 0 11M5 17q2 5 0 11M9 18q2 5 0 10', INK, 0.5),
  );
  limb(ctx, SKIN, through([-13, 21], [-9, 13], [-19, 12]), [4, 3.4, 2.6]);
  at(ctx, -21, 18, () => manHead(ctx, UMBER_DARK), { rot: -1.1, scale: 0.95 });
  limb(ctx, SKIN, through([-11, 24], [-4, 23], [2, 25]), [4, 3.2, 2.4]);
};

export const hippocampus = (ctx: Ctx) => {
  limb(
    ctx,
    SEA,
    through([2, 8], [12, 20], [25, 18], [26, 5], [16, 2], [15, 9]),
    [14, 11, 7.5, 5, 3.4, 2],
    24,
  );
  at(ctx, 15, 8, () => fluke(ctx), { rot: 1.9, scale: 0.75 });
  form(
    ctx,
    SEA_DEEP,
    'M6 4Q13-4 20-5Q18 1 21 4Q14 4 9 11Z',
    () => line(ctx, 'M8 6L19-4M8 8L19 3', INK, 0.5),
    0.9,
  );
  for (const pts of [
    [
      [-5, 8],
      [-16, 6],
      [-17, 14],
    ],
    [
      [-3, 11],
      [-13, 14],
      [-11, 22],
    ],
  ] as [Pt, Pt, Pt][]) {
    limb(ctx, SEA, through(...pts), [7, 4, 2.6]);
    at(ctx, pts[2][0], pts[2][1], () => fluke(ctx), { rot: 1.8, scale: 0.55 });
  }
  form(ctx, SEA, 'M-10-13Q-3-18 2-10Q9-2 9 6Q7 16-2 15Q-10 13-9 3Q-8-4-12-8Z', () =>
    scales(ctx, 1, 1, 12, 17, 3),
  );
  // Mane as a row of fins.
  fan(ctx, SEA_DEEP, [-2, -13], [-1.7, 1], [9, 9], { n: 7, width: 2 });
  fan(ctx, SEA_DEEP, [3, -5], [-0.9, 0.9], [8, 7], { n: 5, width: 2 });
  form(
    ctx,
    SEA,
    'M-3-21Q3-17 0-9Q-4-6-9-8L-16-5Q-20-3.6-22-6.4Q-23-9-20-11L-12-18Q-9-22-3-21Z',
    undefined,
    1.4,
  );
  form(ctx, SEA, 'M-6-20Q-8-27-4-29Q-1-25-2-20Z', undefined, 0.8);
  line(ctx, 'M-21.6-6.6Q-19-7.4-17-6.2M-9-8Q-5-10-5-14', INK, 0.7);
  spot(ctx, -20, -9.4, 0.7);
  form(ctx, CREAM, oval(-11, -15, 1.9, 1.4, -0.4), undefined, 0.3);
  spot(ctx, -11.2, -14.9, 0.8);
  waves(ctx);
};

export const physeter = (ctx: Ctx) => {
  // The column it raises, falling back in plumes.
  line(
    ctx,
    'M-9-3Q-10-16-9-24M-7-3Q-6-16-7-24M-9-22Q-12-31-19-25Q-22-21-20-16M-9-24Q-13-27-16-22L-16-17M-7-22Q-4-31 3-25Q6-21 4-16M-7-24Q-3-27 0-22L0-17',
    FOAM,
    1.5,
  );
  for (const [x, y] of [
    [-21, -12],
    [-15, -13],
    [0, -13],
    [5, -12],
    [-8, -29],
  ])
    spot(ctx, x, y, 0.9, FOAM);
  limb(ctx, SEA_DEEP, through([12, 14], [22, 14], [26, 4], [23, -4]), [16, 9, 5, 3.4]);
  at(ctx, 23, -4, () => fluke(ctx, SEA_DEEP), { rot: -1.75, scale: 1.05 });
  form(ctx, CREAM, 'M-27 13Q-20 15-10 14L10 20Q0 26-12 25Q-24 23-27 13Z', () =>
    line(ctx, 'M-24 17Q-10 21 8 20M-22 20Q-10 24 4 22M-26 15Q-10 18 10 18', INK, 0.5),
  );
  form(
    ctx,
    SEA_DEEP,
    'M-29 10Q-29-3-12-4Q8-6 20 9Q22 18 10 21Q3 15-9 14Q-20 15-29 10Z',
    () => {
      line(ctx, 'M-4-3Q-2 2-4 6M2-3Q4 2 2 8M8-1Q10 5 8 10', 'rgba(30,50,60,.5)', 0.7);
      for (const [x, y] of [
        [-20, 2],
        [-16, -1],
        [12, 7],
        [14, 11],
        [5, 2],
      ])
        spot(ctx, x, y, 0.9, 'rgba(235,240,240,.5)');
    },
    2.2,
  );
  line(ctx, 'M-25 12.4v2M-22 13v2M-19 13.3v2M-16 13.4v2M-13 13.4v2', CREAM, 1.1);
  form(ctx, SEA_DEEP, 'M-3 13Q3 14 8 22Q10 27 5 27Q-3 24-6 16Z', () =>
    line(ctx, 'M-2 16l7 9M1 16l6 8', INK, 0.5),
  );
  form(ctx, CREAM, oval(-13, 7, 2.3, 1.7), undefined, 0.3);
  spot(ctx, -13.3, 7.1, 1);
  line(ctx, 'M-17 4.6Q-13 2.6-9.6 5', INK, 1);
  waves(ctx, 26);
};

export const manticora = (ctx: Ctx) => {
  ground(ctx, 29, 22);
  // Scorpion tail: bulging segments and a sting.
  const tail = through([15, 4], [26, 0], [27, -13], [18, -22], [8, -21]);
  limb(ctx, TERRA, tail, [5, 4, 4, 4, 4]);
  for (let i = 1; i <= 8; i++) {
    const c = tail(i / 8);
    form(ctx, TERRA, oval(c.x, c.y, 2.9, 2.5), undefined, 0.8);
  }
  form(ctx, UMBER_DARK, 'M9-24Q3-25 0-17Q5-20 9-18.6Z', undefined, 0.7);
  leg(ctx, OCHRE_DARK, [
    [-5, 10],
    [-9, 19],
    [-8, 27],
  ]);
  leg(ctx, OCHRE_DARK, [
    [10, 10],
    [13, 19],
    [10, 27],
  ]);
  form(ctx, OCHRE, 'M-14 1Q-4-4 6-1Q17-2 18 7Q18 16 11 15Q3 12-4 16Q-14 17-16 8Z', () =>
    line(ctx, 'M0 2Q2 7 0 12M4 2Q6 7 4 12M12 3Q8 8 12 14', 'rgba(70,40,20,.5)', 0.7),
  );
  leg(ctx, OCHRE, [
    [-10, 10],
    [-15, 19],
    [-16, 27],
  ]);
  leg(
    ctx,
    OCHRE,
    [
      [14, 8],
      [18, 18],
      [17, 27],
    ],
    false,
    9,
  );
  // Mane, then a man's face with a triple row of teeth.
  fan(ctx, TERRA, [-13, -6], [0, TAU * 0.94], [15, 15], { n: 17, width: 3.2 });
  fan(ctx, FLAME, [-13, -6], [0.2, TAU * 0.96], [11, 11], { n: 15, width: 2.6 });
  form(ctx, SKIN, 'M-20-9Q-19-15-13-15Q-7-15-6-9Q-6 1-13 4Q-20 1-20-9Z');
  for (const x of [-21, -5]) form(ctx, SKIN, oval(x, -7, 1.6, 2.4), undefined, 0.5);
  form(ctx, MOUTH, 'M-18.4-2.6Q-13-4.4-7.6-2.6Q-8 3-13 3.4Q-18 3-18.4-2.6Z', undefined, 0.4);
  line(ctx, 'M-17.4-2H-8.6M-17-.2H-9M-16 1.6H-10', CREAM, 1.1);
  line(ctx, 'M-16-3v6M-14-3v6M-12-3v6M-10-3v6', MOUTH, 0.5);
  line(ctx, 'M-18.6-10.6l4 1.4M-7.4-10.6l-4 1.4M-13-9l-1 3.6h2.2', INK, 1);
  spot(ctx, -16, -7.9, 1, '#5c8aa0');
  spot(ctx, -10, -7.9, 1, '#5c8aa0');
  spot(ctx, -16, -7.9, 0.5);
  spot(ctx, -10, -7.9, 0.5);
};

const wingOf = (
  ctx: Ctx,
  [x, y]: Pt,
  colors: [string, string, string],
  spread: [number, number],
  len: [number, number],
) => {
  fan(ctx, colors[0], [x, y], spread, len, { n: 6, width: 4.2, quill: true });
  fan(ctx, colors[1], [x, y], spread, [len[0] * 0.68, len[1] * 0.68], { n: 5, width: 4 });
  fan(ctx, colors[2], [x, y], spread, [len[0] * 0.4, len[1] * 0.4], { n: 4, width: 3.6 });
};

export const gryps = (ctx: Ctx) => {
  ground(ctx, 29, 22);
  limb(ctx, OCHRE, through([15, 8], [25, 10], [28, 0], [23, -6]), [3.4, 2.6, 2.2, 2]);
  fan(ctx, UMBER, [23, -5], [-2.6, -0.8], [7, 7], { n: 4, width: 2 });
  wingOf(ctx, [-1, 2], [OCHRE_DARK, OCHRE, CREAM], [-1.9, -0.7], [27, 24]);
  leg(ctx, OCHRE_DARK, [
    [10, 11],
    [13, 19],
    [10, 27],
  ]);
  limb(ctx, OCHRE_DARK, through([-5, 10], [-7, 19], [-5, 27]), [6, 3.4, 2.4]);
  form(ctx, OCHRE, 'M-13 2Q-5-3 5 2Q17 0 18 9Q18 17 11 16Q3 13-4 17Q-13 17-14 8Z', () =>
    line(ctx, 'M12 4Q8 9 12 15M3 5Q5 9 3 13', 'rgba(70,40,20,.5)', 0.7),
  );
  leg(
    ctx,
    OCHRE,
    [
      [14, 10],
      [18, 18],
      [17, 27],
    ],
    false,
    9,
  );
  // Eagle forequarters.
  limb(ctx, GOLD, through([-10, 10], [-14, 18], [-13, 27]), [7, 3.4, 2.2]);
  line(
    ctx,
    'M-13 27l-4 1.6M-13 27l-1.4 2.6M-13 27l2.4 2M-5 27l-3.4 2M-5 27l-.4 2.6M-5 27l2.4 1.6',
    UMBER_DARK,
    1.3,
  );
  wingOf(ctx, [2, 5], [OCHRE, '#d8bb80', CREAM], [-1.55, -0.35], [29, 23]);
  form(
    ctx,
    CREAM,
    'M-10-16Q-4-15-5-8Q-1-2 1 5Q-2 13-9 13Q-15 9-13 0Q-16-6-16-11Q-15-16-10-16Z',
    () => fur(ctx, [-17, -7, 2, 14], 0.4, 2),
  );
  form(ctx, CREAM, 'M-9-16Q-6-22-4-22Q-4-18-5-13Z', undefined, 0.6);
  form(ctx, GOLD, 'M-15-13Q-22-14-24-8Q-24-5-22.4-4Q-21-7.6-15-7.4Z', undefined, 0.9);
  line(ctx, 'M-22-8.6Q-18-10-15-9.4M-15-14.6l4.4 1.4', INK, 1);
  spot(ctx, -12, -11.4, 1.3, GOLD);
  spot(ctx, -12.2, -11.4, 0.7);
  for (const [x, y, r] of [
    [-24, 28, 2.2],
    [-20.6, 28.6, 1.7],
    [-22.4, 25.6, 1.6],
  ])
    form(ctx, GOLD, oval(x, y, r, r * 0.85), undefined, 0.6);
};

export const amphisbaena = (ctx: Ctx) => {
  ground(ctx, 26, 24);
  const body = through(
    [-21, -13],
    [-11, -8],
    [-17, 8],
    [-21, 20],
    [-2, 24],
    [18, 20],
    [13, 7],
    [-3, 9],
    [2, 16],
    [17, 8],
    [11, -8],
    [21, -15],
  );
  limb(ctx, OLIVE, body, [5, 6.5, 8, 8.4, 8, 6.5, 5], 54);
  for (let i = 1; i < 23; i++) {
    const c = body(i / 23);
    at(
      ctx,
      c.x,
      c.y,
      () => form(ctx, i % 2 ? TERRA : OCHRE, 'M-1.9 0L0-1.5L1.9 0L0 1.5Z', undefined, 0.3),
      { rot: Math.atan2(-c.nx, c.ny) },
    );
  }
  at(ctx, -21, -14, () => serpentHead(ctx, OLIVE), { dir: -1, rot: -0.15, scale: 1.05 });
  at(ctx, 21, -16, () => serpentHead(ctx, OLIVE), { rot: -0.15, scale: 1.05 });
};

export const basiliscus = (ctx: Ctx) => {
  ground(ctx, 29, 22);
  // Lesser snakes flee its hiss.
  for (const [x, y, dir] of [
    [-24, 24, -1],
    [25, 18, 1],
  ]) {
    limb(
      ctx,
      UMBER,
      through([x - dir * 7, y], [x - dir * 3, y - 2.6], [x, y + 1], [x + dir * 4, y - 1]),
      [0.6, 1.8, 1.8, 2.2],
    );
  }
  const body = through(
    [20, 27],
    [8, 23],
    [-10, 28],
    [-15, 20],
    [0, 15],
    [12, 19],
    [8, 9],
    [-5, 3],
    [-5, -9],
    [2, -16],
  );
  limb(ctx, OLIVE, body, [0.8, 4, 7, 8, 8, 7.4, 7, 7.6, 6], 44);
  for (let i = 6; i < 27; i++) {
    const c = body(i / 28);
    spot(ctx, c.x + c.nx * -1.6, c.y + c.ny * -1.6, 0.9, GOLD);
  }
  at(
    ctx,
    3,
    -17,
    () => {
      serpentHead(ctx, OLIVE);
      form(
        ctx,
        CREAM,
        'M-4.4-3L-6-10L-2.6-6.6L-1-12L1-6.8L4.6-10.4L3.4-3.6Q0-5-4.4-3Z',
        undefined,
        0.8,
      );
      for (const [x, y] of [
        [-6, -10],
        [-1, -12],
        [4.6, -10.4],
      ])
        spot(ctx, x, y, 1, GOLD);
    },
    { scale: 1.35, rot: -0.08 },
  );
  line(ctx, 'M21-20l5-2.6M22-16h5.6M21-12l5 2.4', TERRA, 1);
};

export const triton = (ctx: Ctx) => {
  limb(
    ctx,
    SEA,
    through([0, 6], [-5, 18], [8, 25], [22, 20], [25, 8]),
    [13, 12, 9, 5.5, 3],
    22,
  );
  at(ctx, 25, 8, () => fluke(ctx), { rot: -1.8, scale: 0.9 });
  limb(ctx, SKIN, through([8, -7], [16, -1], [12, 7]), [6, 4.6, 3]);
  torsoAt(ctx, 0, -1, 0.95);
  form(
    ctx,
    SEA_DEEP,
    'M-7 6Q0 9 7 6L10 13L5 12L2 17L-2 12.6L-7 16L-9 10Z',
    () => scales(ctx, -10, 6, 10, 17, 2.8),
    1,
  );
  // Conch at the lips.
  at(ctx, 0, -17, () => manHead(ctx, SEA_DEEP), { rot: -0.15, scale: 1.05 });
  limb(ctx, SKIN, through([-8, -7], [-17, -4], [-15, -14]), [6, 4.6, 3]);
  form(
    ctx,
    CREAM,
    'M-3-14Q-10-15-15-20Q-22-28-28-25Q-31-19-25-14Q-19-9-11-11Q-6-12-3-14Z',
    () => line(ctx, 'M-11-18Q-12-14-10-11M-15-20Q-17-15-14-11M-19-24Q-22-18-19-12', TERRA, 0.9),
  );
  form(ctx, TERRA, 'M-28-25Q-31-19-25-14Q-24-20-28-25Z', undefined, 0.6);
  line(ctx, 'M8 1L22-25M17-27Q16-22 20.6-20.6Q25-20 26.4-23.6M22-25l1.6-3.6', GOLD, 1.5);
  waves(ctx);
};
function torsoAt(ctx: Ctx, x: number, y: number, scale: number) {
  at(ctx, x, y, () => torso(ctx), { scale });
}

export const leucrocuta = (ctx: Ctx) => {
  ground(ctx, 29, 22);
  limb(ctx, OCHRE, through([16, 2], [24, 4], [25, 14]), [3, 2, 1.6]);
  fan(ctx, UMBER_DARK, [25, 13], [0.9, 2.2], [7, 7], { n: 4, width: 1.7 });
  leg(
    ctx,
    OCHRE_DARK,
    [
      [-5, 8],
      [-6, 18],
      [-5, 26],
    ],
    true,
  );
  leg(
    ctx,
    OCHRE_DARK,
    [
      [10, 7],
      [14, 17],
      [10, 26],
    ],
    true,
  );
  form(ctx, OCHRE, 'M-14-3Q-6-6 4-2Q15-5 19 4Q19 12 12 12Q3 9-4 14Q-13 14-15 5Z', () => {
    for (const [x, y] of [
      [2, 2],
      [6, 5],
      [10, 1],
      [14, 5],
      [8, 9],
      [0, 7],
      [13, 9],
    ])
      spot(ctx, x, y, 1, 'rgba(84,64,44,.65)');
  });
  leg(
    ctx,
    OCHRE,
    [
      [-10, 8],
      [-12, 18],
      [-12, 26],
    ],
    true,
  );
  leg(
    ctx,
    OCHRE,
    [
      [14, 6],
      [19, 16],
      [16, 26],
    ],
    true,
    9,
  );
  // Lion's neck, badger's head, jaws split to the ears.
  form(ctx, TERRA, 'M-5-15Q1-8-1 2Q-4 12-11 12Q-16 6-16-3Z', () =>
    fur(ctx, [-17, -15, 1, 13], 1.6, 2),
  );
  form(ctx, UMBER_DARK, 'M-9-3Q-16 1-26-.4Q-27 3-23 4Q-13 6-6 0Z', undefined, 0.8);
  form(ctx, MOUTH, 'M-5-7L-27-5L-26 0L-15 1L-6-2Z', undefined, 0.3);
  form(ctx, CREAM, 'M-6-5Q-16-2-27-4L-27-2Q-16 .4-7-3Z', undefined, 0.3);
  form(ctx, CREAM, 'M-8-2Q-16 1.8-26 .2L-25.6 1.8Q-16 3.4-8 0Z', undefined, 0.3);
  form(ctx, UMBER, 'M-3-9Q-4-17-12-17Q-17-16-20-11L-28-8.6Q-30-6-27.6-4Q-16-2.6-5-5.4Z', () =>
    line(ctx, 'M-11-17Q-15-13-26-8', CREAM, 2),
  );
  form(ctx, UMBER_DARK, 'M-9-15Q-10-23-6-24Q-2-20-4-13Z', undefined, 0.7);
  spot(ctx, -28, -7, 1.1);
  spot(ctx, -14.4, -10.6, 1.3, GOLD);
  spot(ctx, -14.7, -10.6, 0.6);
};

export const phoenix = (ctx: Ctx) => {
  // Halo of rays, the sun's own bird.
  fan(ctx, GOLD, [0, -19], [-Math.PI - 0.3, 0.3], [11, 11], { n: 11, width: 0.9 });
  for (const dir of [-1, 1])
    at(ctx, 0, 0, () => wingOf(ctx, [3, -3], [TERRA, FLAME, GOLD], [-1.15, 0.45], [29, 22]), {
      dir,
    });
  fan(ctx, TERRA, [0, 6], [0.7, Math.PI - 0.7], [21, 21], { n: 7, width: 2.4, quill: true });
  form(ctx, FLAME, 'M-3.4-14Q-8-4-7 3Q-5 12 0 13Q5 12 7 3Q8-4 3.4-14Z', () =>
    fur(ctx, [-8, -10, 8, 13], 0, 1.8),
  );
  form(ctx, GOLD, 'M-4-13Q0-9 4-13Q5-9 3-6L0-3L-3-6Q-5-9-4-13Z', undefined, 0.6);
  form(ctx, FLAME, 'M-3.6-17Q-3-22 1-22Q5-21 4-16Q3-11 0-11Q-4-12-3.6-17Z', undefined, 0.9);
  form(ctx, GOLD, 'M3.4-19Q8-19 8.6-15.4Q6-16.4 3.6-16Z', undefined, 0.5);
  line(ctx, 'M0-22Q-3-26-6-26M1-22Q0-27-2-30M2-22Q4-26 4-29', FLAME, 1.2);
  spot(ctx, 1.6, -18, 1);
  // Nest of spice twigs, already alight.
  fan(ctx, FLAME, [0, 30], [-Math.PI + 0.35, -0.35], [17, 17], { n: 9, width: 3 });
  fan(ctx, GOLD, [0, 30], [-Math.PI + 0.6, -0.6], [10, 10], { n: 7, width: 2.2 });
  form(ctx, UMBER, 'M-17 24Q0 29 17 24Q14 31 0 31Q-14 31-17 24Z', undefined, 1);
  line(ctx, 'M-19 23L4 30M19 23L-4 30M-15 29L8 25M15 29L-8 25M-20 26L-6 30', UMBER_DARK, 0.9);
};

export const alces = (ctx: Ctx) => {
  const hide = '#8a6a48';
  ground(ctx, 29, 24);
  // The tree, half sawn by the hunters, that it leans on to sleep.
  limb(ctx, UMBER, through([21, 29], [20, 8], [22, -12]), [8, 5.6, 4.6]);
  line(ctx, 'M20 26q-1-8 0-15M22.6 27q-1-10 0-20M21-2q-.6-4 .4-8M21 0l6-7', INK, 0.5);
  form(ctx, CREAM, 'M25.6 21.6L19 23L25.6 24.4Z', undefined, 0.3);
  for (const [x, y, r] of [
    [27, -12, 5],
    [15, -14, 6],
    [21, -22, 7.4],
    [26, -18, 5],
  ])
    form(ctx, OLIVE, oval(x, y, r, r * 0.8), () =>
      scales(ctx, x - r, y - r, x + r, y + r, 2.8),
    );
  leg(
    ctx,
    UMBER,
    [
      [-6, 6],
      [-5, 17],
      [-3, 26],
    ],
    true,
    6,
  );
  leg(
    ctx,
    UMBER,
    [
      [9, 5],
      [11, 16],
      [13, 26],
    ],
    true,
    6,
  );
  form(ctx, hide, 'M-13-7Q-7-12-1-6Q8-7 16-4Q19 4 14 9Q4 7-4 11Q-13 11-15 2Z', () =>
    fur(ctx, [-16, -11, 18, 11]),
  );
  leg(
    ctx,
    hide,
    [
      [-10, 6],
      [-11, 17],
      [-9, 26],
    ],
    true,
    7,
  );
  leg(
    ctx,
    hide,
    [
      [13, 4],
      [15, 15],
      [17, 26],
    ],
    true,
    8,
  );
  // Broad palmate antlers.
  const antler =
    'M0 0Q2-6-3-8Q-10-8-13-14L-9.6-13L-10-18L-6.4-14.6L-5-20L-2-15L1.6-20L2.6-14L6.6-16Q7-7 3 0Z';
  at(ctx, -14, -12, () => form(ctx, OCHRE_DARK, antler, undefined, 0.9), {
    rot: 0.25,
    dir: -1,
    scale: 0.8,
  });
  form(
    ctx,
    hide,
    'M-7-9Q-4-1-12 1Q-15-1-16-6Q-22-4-26-1Q-30 0-30-3.6Q-29-7-24-9Q-19-15-13-14Q-9-13-7-9Z',
    undefined,
    1.4,
  );
  form(
    ctx,
    UMBER_DARK,
    'M-15-3Q-13 1-15.4 6Q-18 3-17.6-4Z',
    () => line(ctx, 'M-16-2v6', OCHRE, 0.5),
    0.5,
  );
  form(ctx, hide, 'M-11-13Q-6-17-3-15Q-5-11-9-10Z', undefined, 0.6);
  at(ctx, -15, -12, () => form(ctx, OCHRE, antler, undefined, 1), { scale: 0.85 });
  spot(ctx, -18.6, -9, 1);
  spot(ctx, -28, -3.8, 0.7);
  line(ctx, 'M-29-1.6Q-26-2-24-3.4', INK, 0.7);
};

export const geryon = (ctx: Ctx) => {
  ground(ctx, 29, 22);
  for (const [x, foot] of [
    [-10, -14],
    [-4, -5],
    [4, 5],
    [10, 14],
  ]) {
    limb(ctx, SKIN, through([x, 13], [x * 1.15, 20], [foot, 27]), [6, 4.8, 3]);
    form(ctx, BRONZE, `M${foot - 2.2} 20.5h4.6l-.6 7h-3.4z`, undefined, 0.7);
  }
  for (const [x, y] of [
    [-19, -26],
    [19, -26],
  ])
    spear(ctx, [x * 0.85, 26], [x * 1.25, y]);
  const bodies: [number, number, number][] = [
    [-12, 1, -1],
    [12, 1, 1],
    [0, -2, 1],
  ];
  for (const [x, y, dir] of bodies) {
    at(
      ctx,
      x,
      y,
      () => {
        form(ctx, BRONZE, TORSO);
        line(ctx, 'M0-7V8M-6-2.4Q-3 .6 0-2.4Q3 .6 6-2.4M-4 3.4h8', INK, 0.6);
      },
      { scale: 0.86 },
    );
    form(ctx, TERRA, `M${x - 6.4} ${y + 7}h12.8l1.6 9h-16z`, () =>
      line(ctx, `M${x - 4} ${y + 7}l-.6 9M${x} ${y + 7}v9M${x + 4} ${y + 7}l.6 9`, INK, 0.6),
    );
    // Corinthian helmet with its crest.
    at(
      ctx,
      x,
      y - 14,
      () => {
        form(
          ctx,
          FLAME,
          'M-5-3Q-7-12 2-12.6Q9-12 9-2L6.6-1Q6-7.6 1-8Q-3-8-3-3Z',
          () =>
            line(
              ctx,
              'M-4-6l-2-1.6M-2-8.6l-1.4-2.4M1.4-9l.2-3M4.6-8l2-2.4M6.4-5l2.4-1',
              INK,
              0.5,
            ),
          0.8,
        );
        form(ctx, BRONZE, 'M-5-1Q-5-8 0.6-8Q6-7.6 6 0L5.4 6L1 7L.4 1.6L-1 1.6L-1.6 7L-4.6 5Z');
        form(ctx, INK, oval(-2.6, 0.2, 1.5, 0.9, 0.2), undefined, 0);
        form(ctx, INK, oval(2.6, 0.2, 1.5, 0.9, -0.2), undefined, 0);
      },
      { dir, scale: 0.92 },
    );
  }
  for (const [x, y, color] of [
    [-17, 9, TERRA],
    [17, 9, OLIVE_DARK],
    [0, 9, CREAM],
  ] as const) {
    form(ctx, BRONZE, oval(x, y, 7.6, 7.8));
    form(ctx, color, oval(x, y, 5.6, 5.8), undefined, 0.9);
    fan(ctx, GOLD, [x, y], [0, TAU * 0.8], [4.8, 4.8], { n: 5, width: 2 });
  }
};

export const panotii = (ctx: Ctx) => {
  ground(ctx, 29, 15);
  limb(ctx, SKIN, through([-3, 15], [-5, 21], [-4, 27]), [5.4, 4.4, 2.8]);
  limb(ctx, SKIN, through([3, 15], [5, 21], [4, 27]), [5.4, 4.4, 2.8]);
  form(ctx, SKIN, oval(-5.6, 28, 3.2, 1.5), undefined, 0.6);
  form(ctx, SKIN, oval(5.6, 28, 3.2, 1.5), undefined, 0.6);
  at(ctx, 0, 0, () => torso(ctx), { scale: 0.8 });
  form(ctx, TERRA, 'M-6 6Q0 8.6 6 6L8 18L3 17L0 20L-3 17L-8 18Z', () =>
    line(ctx, 'M-3 8l-1 9M0 8v10M3 8l1 9', INK, 0.5),
  );
  for (const dir of [-1, 1])
    at(
      ctx,
      0,
      0,
      () => {
        // Ear falling from the temple to the knee like a cloak.
        form(
          ctx,
          SKIN,
          'M4-19Q12-27 21-20Q30-10 27 5Q24 20 13 23Q7 22 8 14Q11 4 6-5Q3-12 4-19Z',
          undefined,
          2,
        );
        form(
          ctx,
          '#c58a6c',
          'M8-17Q14-22 19.6-16Q26-8 23.6 4Q21 16 14 19Q11 18 12 12Q15 2 10-7Q7-13 8-17Z',
          () =>
            line(
              ctx,
              'M9-15Q18-8 18 4Q18 12 14 17M13-11Q20-12 23-6M16-4Q21-3 23 2M18 4Q20 6 21 9',
              MOUTH,
              0.6,
            ),
          1.2,
        );
        limb(ctx, SKIN, through([6, -6], [10, 1], [14, 2]), [4, 3.2, 2.4]);
        line(ctx, 'M14 1l2.4-.6M14 2l2.6.6M13.6 3l2 1.4', INK, 0.7);
      },
      { dir },
    );
  at(ctx, 0, -17, () => manHead(ctx, UMBER_DARK), { scale: 1.1 });
};
