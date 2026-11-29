import { describe, expect, it } from 'vitest';
import { CLASSIC_MORE_PROPS } from '../objects/classicMore';
import { BUILTIN_PROPS, getPropFamily, VARIANT_PROPS } from '../props';
import { familyRoot, getVariantStyle } from '../variants';

const cyber = (id: string) => id.startsWith('cy_');

describe('Model variants', () => {
  it('adds at least 1500 new models to each version', () => {
    const classicNew = CLASSIC_MORE_PROPS.length + VARIANT_PROPS.filter((p) => !cyber(p.id)).length;
    const cyberVariants = VARIANT_PROPS.filter((p) => cyber(p.id)).length;
    expect(classicNew).toBeGreaterThanOrEqual(1500);
    expect(cyberVariants).toBeGreaterThanOrEqual(1500);
  });

  it('gives every variant a known style and an existing base model', () => {
    const ids = new Set(BUILTIN_PROPS.map((p) => p.id));
    for (const v of VARIANT_PROPS) {
      expect(ids.has(v.family!), v.id).toBe(true);
      expect(getVariantStyle(v), v.id).toBeDefined();
      expect(cyber(v.id)).toBe(cyber(v.family!));
    }
  });

  it('groups colours of one model into a family', () => {
    expect(familyRoot('cy_car_sedan_red')).toBe('cy_car_sedan');
    expect(familyRoot('bed_teal')).toBe(familyRoot('bed_crimson'));
    const groups = getPropFamily('bed_teal');
    expect(groups[0].id).toBe('base');
    expect(groups[0].items.map((p) => p.id)).toEqual(expect.arrayContaining(['bed_teal', 'bed_crimson']));
    expect(groups.slice(1).reduce((n, g) => n + g.items.length, 0)).toBeGreaterThanOrEqual(8);
  });
});
