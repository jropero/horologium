import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { isLandform, latinName } from '../utils/romanTribes';

const { strings } = JSON.parse(
  readFileSync(new URL('../public/assets/roman-map/tribes.json', import.meta.url), 'utf8'),
) as { strings: string[] };

describe('tribe names', () => {
  it('leaves no English tag or modern name on the map', () => {
    for (const s of strings)
      expect(latinName(s)).not.toMatch(/island|mountain|\b(river|sea|Malta)\b/i);
  });

  it('only rewrites the tagged names', () => {
    expect(latinName('Issa (island)')).toBe('Issa Ins.');
    expect(latinName('Chelidoniae (islands)')).toBe('Chelidoniae Inss.');
    expect(latinName('Melita/Malta (island)')).toBe('Melita Ins.');
    expect(latinName('(Volcae) Tectosages')).toBe('(Volcae) Tectosages');
  });

  it('tells landforms from peoples', () => {
    expect(['Aetna M.', 'Issa Ins.', 'Zephyrion Oros'].every(isLandform)).toBe(true);
    expect(['Lucani', 'Morini', 'Campani', 'Orestai'].some(isLandform)).toBe(false);
  });
});
