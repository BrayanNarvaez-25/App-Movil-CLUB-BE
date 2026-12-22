import { describe, expect, it } from 'vitest';
import { catalogService } from '../data/catalogService';
import { buildSpreadsheetXml } from './exportUtils';
import { matchesFuzzyQuery } from './fuzzySearch';

describe('fuzzySearch and catalog tolerance', () => {
  it('matches product queries with typos and missing accents', () => {
    expect(matchesFuzzyQuery('Freidora de aire digital Oster', 'freydora')).toBe(true);
    expect(matchesFuzzyQuery('Audífonos inalámbricos Sony', 'audifons soni')).toBe(true);
    expect(matchesFuzzyQuery('Cafetera programable', 'refrigeradora')).toBe(false);
  });

  it('filters catalog by typo-tolerant query and available points', () => {
    const byTypo = catalogService.filter({ query: 'freydora' });
    expect(byTypo.some((p) => p.id === 'prod-01')).toBe(true);

    const affordable = catalogService.filter({ onlyAffordable: true, availablePoints: 800 });
    expect(affordable.length).toBeGreaterThan(0);
    expect(affordable.every((p) => p.points <= 800)).toBe(true);
  });

  it('builds escaped Excel HTML table XML', () => {
    const xml = buildSpreadsheetXml(['Sucursal', 'Total'], [['Norte & Sur', 120]]);
    expect(xml).toContain('<th>Sucursal</th>');
    expect(xml).toContain('<td>Norte &amp; Sur</td>');
  });
});
