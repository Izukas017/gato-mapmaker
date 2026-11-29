import { describe, expect, it } from 'vitest';
import { CLASSIC_GEN_PROPS } from '../objects/classicGen';
import { CYBER_PROPS } from '../objects/cyberRegistry';
import { BUILTIN_PROPS, OBJECTS, VARIANT_PROPS } from '../props';
import { similarTo } from '../selection';
import { familyRoot } from '../variants';
import type { MapLevel } from '../../types/map';

describe('Fourth wave of models', () => {
  it('adds 500 hand-drawn models to each version, each with its painter and variants', () => {
    expect(CLASSIC_GEN_PROPS.length).toBe(500);
    const cyberGen = CYBER_PROPS.filter((p) => p.id.startsWith('cy_g_'));
    expect(cyberGen.length).toBeGreaterThanOrEqual(500);
    for (const p of [...CLASSIC_GEN_PROPS, ...cyberGen]) expect(OBJECTS[p.id], p.id).toBeTypeOf('function');
    const families = new Set(VARIANT_PROPS.map((v) => v.family));
    expect(CLASSIC_GEN_PROPS.every((p) => families.has(p.id))).toBe(true);
    expect(cyberGen.every((p) => families.has(p.id))).toBe(true);
    const ids = BUILTIN_PROPS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Select only the same', () => {
  const level = {
    objects: [
      { id: 'a', propId: 'bed_teal' },
      { id: 'b', propId: 'bed_teal' },
      { id: 'c', propId: 'bed_crimson' },
      { id: 'd', propId: 'bed_teal__dark' },
      { id: 'e', propId: 'chair' },
    ],
    walls: [], paths: [], portals: [], rooms: [], roofs: [], lights: [],
  } as unknown as MapLevel;
  const refs = level.objects.map((o) => ({ kind: 'object' as const, id: o.id }));

  it('keeps the exact model, or its whole family', () => {
    const exact = similarTo(level, refs[0], 'exact', familyRoot);
    expect(refs.filter(exact).map((r) => r.id)).toEqual(['a', 'b']);
    const family = similarTo(level, refs[0], 'family', familyRoot);
    expect(refs.filter(family).map((r) => r.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});
