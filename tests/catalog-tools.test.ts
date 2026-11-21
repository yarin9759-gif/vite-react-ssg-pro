import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { productsById } from '../src/data/products';
import { calculate, calculators } from '../src/lib/calculator';
import { matchesQuery } from '../src/lib/search';

describe('matchesQuery', () => {
  const paint = ['צבע אקרילי לקירות פנים – לבן', 'צבע רחיץ בגימור מט', 'דלי 18 ליטר', 'צבעים'];

  it('matches words in any order', () => {
    assert.equal(matchesQuery('צבע לבן', paint), true);
    assert.equal(matchesQuery('לבן   פנים', paint), true);
  });

  it('requires every word', () => {
    assert.equal(matchesQuery('צבע שחור', paint), false);
  });

  it('treats an empty query as a match', () => {
    assert.equal(matchesQuery('  ', paint), true);
  });

  it('ignores quote style differences', () => {
    assert.equal(matchesQuery('25 ק"ג', ['מלט', 'שק 25 ק״ג']), true);
  });
});

describe('calculate', () => {
  it('only references products that exist in the catalog', () => {
    for (const c of calculators) {
      for (const line of calculate(c.id, {})) {
        assert.ok(productsById.has(line.productId), `${c.id} -> ${line.productId}`);
        assert.ok(Number.isInteger(line.quantity) && line.quantity >= 1);
      }
    }
  });

  it('rounds paint up to whole buckets with waste', () => {
    // 40 m² × 2 coats / 10 = 8 L (+10%) -> 1 bucket of 18 L; 100 m² -> 22 L -> 2 buckets
    assert.equal(calculate('interior-paint', { area: 40, coats: 2 })[0].quantity, 1);
    assert.equal(calculate('interior-paint', { area: 100, coats: 2 })[0].quantity, 2);
  });

  it('computes blocks per m² with waste', () => {
    // 20 m² × 12.5 = 250 (+10%) = 275
    assert.equal(calculate('block-wall', { area: 20 })[0].quantity, 275);
  });

  it('clamps invalid input to the allowed range', () => {
    assert.deepEqual(calculate('roof-sealing', { area: -5 }), calculate('roof-sealing', { area: 1 }));
    assert.deepEqual(calculate('roof-sealing', { area: Number.NaN }), calculate('roof-sealing', {}));
  });
});
