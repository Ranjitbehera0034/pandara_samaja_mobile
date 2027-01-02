import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => {
  mod._compile(ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, file);
};
const { communityEventTime: when, communityDirections: directions } = require('../src/utils/communityEvents.ts');
assert.equal(when('2028-02-29').close, Date.parse('2028-02-29T18:30:00Z'));
assert.equal(when('2027-12-31').close, Date.parse('2028-01-01T00:00:00+05:30'));
for (const value of ['2027-03-09T10:00', '2027-03-09 10:00:00', '2027-03-09T04:30:00.000Z', '2027-03-09T10:00:00+05:30']) {
  assert.equal(when(value).close, Date.parse('2027-03-09T04:30Z'));
}
for (const value of [null, '', 'TBA', '2027-02-29', '2027-01-01T25:00']) assert.equal(when(value), null);
for (const venue of [null, ' ', 'TBA', 'online', 'Zoom', 'N/A', 'https://meet.google.com/a', 'ପରେ ଜଣାଇବେ']) {
  assert.equal(directions(venue), null);
}
for (const venue of ['କଟକ', 'Town Hall & Garden, Puri']) {
  const url = new URL(directions(venue));
  assert.equal(url.origin, 'https://www.google.com');
  assert.equal(url.searchParams.get('destination'), venue);
}
console.log('Community event timing and directions passed');
