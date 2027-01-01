// Tribal boundary overlay for the Roman map, from AWMC geodata (ODbL).
// Source: Ancient World Mapping Center, derived from the Barrington Atlas
// (Talbert 2000). Built by scripts/buildTribes.ts.

import { DATA_BASE } from './romanProvinces';

export interface Tribe {
  name: string;
  region: string; // 'iberia' | 'germania'
  parts: Float32Array[]; // interleaved [lng, lat, lng, lat, …]
  lngMid: number; // centroid for label placement
  latMid: number;
  lngMin: number;
  lngMax: number;
  latMin: number;
  latMax: number;
}

const QUANT = 1e4;

/**
 * The source tags some names in English ("Issa (island)"); the map uses the Barrington
 * Atlas's own abbreviations for them, as in the rest of the layer.
 */
export const latinName = (name: string) =>
  name
    .replace('Melita/Malta', 'Melita') // the only modern name in the data
    .replace(' (islands)', ' Inss.')
    .replace(' (island)', ' Ins.')
    .replace(' (mountain)', ' M.');

/** Islands, mountains and plains: they give way to peoples when names compete for room. */
export const isLandform = (name: string) =>
  /(^|\s)(Inss?\.|M\.|Pedion|Oros|Ore|Nes(os|oi)|Mons|Pr\.|Campus|Saltus|Iuga|Sinus)(\s|$)/.test(
    name,
  );

const decodeParts = (coords: number[]) => {
  const parts: Float32Array[] = [];
  let lngMin = Infinity,
    lngMax = -Infinity,
    latMin = Infinity,
    latMax = -Infinity;
  let sx = 0,
    sy = 0,
    n = 0;
  for (let i = 0; i < coords.length;) {
    const len = coords[i++];
    const part = new Float32Array(len * 2);
    let x = 0,
      y = 0;
    for (let k = 0; k < len; k++) {
      x += coords[i++];
      y += coords[i++];
      const lng = x / QUANT,
        lat = y / QUANT;
      part[2 * k] = lng;
      part[2 * k + 1] = lat;
      lngMin = Math.min(lngMin, lng);
      lngMax = Math.max(lngMax, lng);
      latMin = Math.min(latMin, lat);
      latMax = Math.max(latMax, lat);
      sx += lng;
      sy += lat;
      n++;
    }
    parts.push(part);
  }
  return { parts, lngMin, lngMax, latMin, latMax, lngMid: sx / n, latMid: sy / n };
};

const decode = (json: {
  strings: string[];
  regions: string[];
  tribes: [number, number, number[]][];
}): Tribe[] => {
  const { strings, regions } = json;
  const all = json.tribes.map(([nameIdx, regionIdx, coords]) => ({
    name: latinName(strings[nameIdx]),
    region: regions[regionIdx],
    ...decodeParts(coords),
  }));
  return [...all.filter(t => !isLandform(t.name)), ...all.filter(t => isLandform(t.name))];
};

let cache: Tribe[] | null = null;
let pending: Promise<Tribe[]> | null = null;

/** Fetches tribes.json on first call; cached per session. */
export const loadRomanTribes = (): Promise<Tribe[]> => {
  if (cache !== null) return Promise.resolve(cache);
  if (pending !== null) return pending;
  pending = fetch(DATA_BASE + 'tribes.json')
    .then(res => {
      if (!res.ok) throw new Error(`tribes.json: HTTP ${res.status}`);
      return res.json();
    })
    .then(json => (cache = decode(json)))
    .finally(() => {
      pending = null;
    });
  return pending;
};
