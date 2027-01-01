// Mythological creatures hidden on the Roman map (RomanMapCanvas), revealed from
// zoom 3. Pliny's regional marvels mixed with Greco-Roman monsters. Descriptions are
// classical Latin: exact quotations cite the passage; "cf." marks an abridged or
// grammatically adapted line. The art lives in romanCreatureArt.ts, drawn once per creature
// in a 64×64 box centred on (0, 0), y down; the idle motion is CSS (.creature-* in index.css).

import * as art from './romanCreatureArt';

export interface MapCreature {
  key: string;
  name: string; // Latin, all caps
  lat: number;
  lng: number;
  sea: boolean; // sea creatures bob, land creatures breathe
  desc: string; // one-line Latin description
  source: string;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export const CREATURES: MapCreature[] = [
  {
    key: 'hydra',
    name: 'HYDRA',
    lat: 38.5,
    lng: 25.3,
    sea: false,
    desc: 'quinquaginta atris immanis hiatibus Hydra',
    source: 'Verg. Aen. VI.576',
    draw: art.hydra,
  },
  {
    key: 'scylla',
    name: 'SCYLLA',
    lat: 38.7,
    lng: 15.5,
    sea: true,
    desc: 'prima hominis facies et pulchro pectore virgo, postrema immani corpore pistrix',
    source: 'Verg. Aen. III.426–427',
    draw: art.scylla,
  },
  {
    key: 'cyclopes',
    name: 'CYCLOPES',
    lat: 37.3,
    lng: 14.2,
    sea: false,
    desc: 'monstrum horrendum, informe, ingens, cui lumen ademptum',
    source: 'Verg. Aen. III.658',
    draw: art.cyclopes,
  },
  {
    key: 'cynocephali',
    name: 'CYNOCEPHALI',
    lat: 48.0,
    lng: 12.0,
    sea: false,
    desc: 'capitibus caninis ferarum pellibus velantur, pro voce latratum edunt',
    source: 'cf. Plin. NH VII.23',
    draw: art.cynocephali,
  },
  {
    key: 'blemmyae',
    name: 'BLEMMYAE',
    lat: 28.0,
    lng: 25.0,
    sea: false,
    desc: 'Blemmyis traduntur capita abesse, ore et oculis pectori adfixis',
    source: 'Plin. NH V.46',
    draw: art.blemmyae,
  },
  {
    key: 'sciapodae',
    name: 'SCIAPODAE',
    lat: 25.0,
    lng: 38.0,
    sea: false,
    desc: 'in maiore aestu humi iacentes resupini umbra se pedum protegunt',
    source: 'cf. Plin. NH VII.23',
    draw: art.sciapodae,
  },
  {
    key: 'hippocampus',
    name: 'HIPPOCAMPUS',
    lat: 43.4,
    lng: -9.9,
    sea: true,
    desc: 'Nereides supra delphinos et cetos aut hippocampos sedentes',
    source: 'Plin. NH XXXVI.26',
    draw: art.hippocampus,
  },
  {
    key: 'physeter',
    name: 'PHYSETER',
    lat: 56.0,
    lng: 2.0,
    sea: true,
    desc: 'in Gallico oceano physeter ingens columnae modo se attollens',
    source: 'Plin. NH IX.8',
    draw: art.physeter,
  },
  {
    key: 'manticora',
    name: 'MANTICORA',
    lat: 35.2,
    lng: 42.0,
    sea: false,
    desc: 'triplici dentium ordine, facie et auriculis hominis, corpore leonis, cauda scorpionis',
    source: 'cf. Plin. NH VIII.75',
    draw: art.manticora,
  },
  {
    key: 'gryps',
    name: 'GRYPS',
    lat: 54.0,
    lng: 38.0,
    sea: false,
    desc: 'ferarum volucri genere, eruente ex cuniculis aurum',
    source: 'Plin. NH VII.10',
    draw: art.gryps,
  },
  {
    key: 'amphisbaena',
    name: 'AMPHISBAENA',
    lat: 30.0,
    lng: 15.0,
    sea: false,
    desc: 'geminum caput, hoc est et a cauda, tamquam parum esset uno ore fundi venenum',
    source: 'Plin. NH VIII.85',
    draw: art.amphisbaena,
  },
  {
    key: 'basiliscus',
    name: 'BASILISCUS',
    lat: 31.0,
    lng: 21.5,
    sea: false,
    desc: 'candida in capite macula ut quodam diademate insignis; sibilo omnes fugat serpentes',
    source: 'cf. Plin. NH VIII.78',
    draw: art.basiliscus,
  },
  {
    key: 'triton',
    name: 'TRITON',
    lat: 42.6,
    lng: 30.5,
    sea: true,
    desc: 'visum auditumque in quodam specu concha canentem Tritonem',
    source: 'Plin. NH IX.9',
    draw: art.triton,
  },
  {
    key: 'leucrocuta',
    name: 'LEUCROCUTA',
    lat: 50.0,
    lng: 20.0,
    sea: false,
    desc: 'ore ad aures usque rescisso; hanc feram humanas voces tradunt imitari',
    source: 'cf. Plin. NH VIII.72',
    draw: art.leucrocuta,
  },
  {
    key: 'phoenix',
    name: 'PHOENIX',
    lat: 30.5,
    lng: 32.5,
    sea: false,
    desc: 'unum in toto orbe nec visum magno opere',
    source: 'Plin. NH X.3',
    draw: art.phoenix,
  },
  {
    key: 'alces',
    name: 'ALCES',
    lat: 51.0,
    lng: 9.5,
    sea: false,
    desc: 'crura sine nodis articulisque habent neque quietis causa procumbunt',
    source: 'Caes. BG VI.27',
    draw: art.alces,
  },
  {
    key: 'geryon',
    name: 'GERYON',
    lat: 36.6,
    lng: -7.4,
    sea: false,
    desc: 'forma tricorporis umbrae',
    source: 'Verg. Aen. VI.289',
    draw: art.geryon,
  },
  {
    key: 'panotii',
    name: 'PANOTII',
    lat: 54.3,
    lng: -2.2,
    sea: false,
    desc: 'quibus magnae aures et ad ambiendum corpus omne patulae',
    source: 'Mela III.56',
    draw: art.panotii,
  },
];

export const CREATURE_ART_PX = 64;

/** The map scales the art up as it zooms in, so it is painted larger than its box. */
const OVERSAMPLE = 2;
/** Margin that keeps horns, tongues and tails inside the box. */
const FIT = 0.92;

/** Paints a creature once onto its own small canvas. */
export const paintCreature = (canvas: HTMLCanvasElement, creature: MapCreature) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 3) * OVERSAMPLE;
  canvas.width = canvas.height = Math.round(CREATURE_ART_PX * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, (CREATURE_ART_PX / 2) * dpr, (CREATURE_ART_PX / 2) * dpr);
  ctx.scale(FIT, FIT);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  creature.draw(ctx);
};
