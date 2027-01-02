// node --experimental-strip-types scripts/test-calendar.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { festivalsForYear, getTodayFestival } from '../src/data/odiaFestivals.ts';

const assets = readFileSync(new URL('../src/data/festivalImages.ts', import.meta.url), 'utf8');
for (const year of [2026, 2027, 2028]) {
  const days = festivalsForYear(year);
  assert.equal(new Set(days.map(f => f.date)).size, days.length);
  for (const f of days) {
    const date = new Date(f.date + 'T00:00:00');
    assert.equal(date.getFullYear(), year);
    assert.equal(getTodayFestival(date)?.en, f.uncertain || f.kind === 'obs' ? undefined : f.en);
    if (f.imageKey) assert.ok(assets.includes(f.imageKey + ': require('), f.imageKey);
  }
}
assert.equal(getTodayFestival(new Date(2027, 6, 4, 23, 59)), null);
assert.equal(getTodayFestival(new Date(2027, 6, 5))?.en, 'Ratha Yatra');
assert.equal(getTodayFestival(new Date(2028, 6, 5)), null);
assert.equal(getTodayFestival(new Date(2028, 0, 26))?.en, 'Republic Day');
console.log('Festival calendar tests passed');
