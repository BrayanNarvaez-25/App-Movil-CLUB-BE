import { describe, expect, it } from 'vitest';
import { calculateBusinessLevel, getCategoryForPoints } from './seedData';

describe('seedData domain rules', () => {
  it('assigns Rayo FE for initial points and Legend AGM above 13000', () => {
    expect(getCategoryForPoints(0).current.id).toBe('rayo-fe');
    expect(getCategoryForPoints(13500).current.id).toBe('legend-agm');
  });

  it('computes business level using the minimum of units and registration percentage', () => {
    const result = calculateBusinessLevel(2500, 82);
    expect(result.current?.id).toBe('plata');
    expect(result.canRequestBenefits).toBe(true);
  });

  it('blocks benefit requests when registration percentage is below 80', () => {
    const result = calculateBusinessLevel(2800, 79);
    expect(result.current?.id).toBe('bronce');
    expect(result.canRequestBenefits).toBe(false);
  });
});
