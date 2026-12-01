import { describe, expect, it } from 'vitest';
import { CLASSIC_MORE_PROPS } from '../objects/classicMore';
import { BUILTIN_PROPS, getObjectLeader, getPropFamily, isObjectLeader, VARIANT_PROPS } from '../props';
import { familyRoot, getVariantStyle, objectKey } from '../variants';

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

describe('Same objects joined as variants', () => {
  const byName = (name: string) => BUILTIN_PROPS.filter((p) => !p.family && p.name.startsWith(name));

  it('shows each object once in the library and keeps the rest as its variants', () => {
    const base = BUILTIN_PROPS.filter((p) => !p.family);
    const leaders = base.filter(isObjectLeader);
    expect(leaders.length).toBeLessThan(base.length * 0.6);
    const fences = byName('Valla Larga de');
    expect(fences.length).toBeGreaterThan(3);
    expect(fences.filter(isObjectLeader)).toHaveLength(1);
    const leader = getObjectLeader(fences[2].id);
    for (const f of fences) expect(getObjectLeader(f.id)).toBe(leader);
    const models = getPropFamily(leader)[0].items.map((p) => p.id);
    expect(models).toEqual(expect.arrayContaining(fences.map((f) => f.id)));
  });

  it('does not join different objects or versions', () => {
    expect(objectKey({ id: 'a', name: 'Mesa Redonda de Roble', category: 'furniture' })).not.toBe(
      objectKey({ id: 'b', name: 'Mesa Larga de Roble', category: 'furniture' }),
    );
    expect(objectKey({ id: 'x', name: 'Farola Cian', category: 'cy_street' })).not.toBe(
      objectKey({ id: 'cy_x', name: 'Farola Cian', category: 'cy_street' }),
    );
  });

  it('numbers models that had the very same name', () => {
    const names = BUILTIN_PROPS.filter((p) => !p.family).map((p) => `${p.id.startsWith('cy_')}|${p.name}`);
    expect(new Set(names).size).toBe(names.length);
  });
});
