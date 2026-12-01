import { describe, expect, it } from 'vitest';
import { PERF_PRESETS, perfNumbers, resolvePerf } from '../performance';

describe('Performance settings', () => {
  it('lowers cost step by step from high to low', () => {
    const [high, balanced, low] = (['high', 'balanced', 'low'] as const).map((m) => perfNumbers(PERF_PRESETS[m]));
    expect(high.maxDpr).toBeGreaterThan(balanced.maxDpr);
    expect(balanced.maxDpr).toBeGreaterThan(low.maxDpr);
    expect(low.layerLimit).toBeLessThan(high.layerLimit);
    expect(PERF_PRESETS.low.objectShadows).toBe(false);
    expect(PERF_PRESETS.low.lighting).toBe('simple');
  });

  it('uses the custom choice only in custom mode', () => {
    const custom = { ...PERF_PRESETS.high, lighting: 'off' as const };
    expect(resolvePerf('custom', custom).lighting).toBe('off');
    expect(resolvePerf('low', custom)).toEqual(PERF_PRESETS.low);
    expect(['high', 'balanced', 'low'].map((m) => PERF_PRESETS[m as 'low'])).toContainEqual(resolvePerf('auto', custom));
  });
});
