import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => {
  mod._compile(ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, file);
};
const { festivalsForYear, getTodayFestival, occasionsOn } = require('../src/data/odiaFestivals.ts');
const { palettes } = require('../src/theme/palette.ts');
const { holidayColors, occasionArt } = require('../src/theme/holiday.ts');
const photoRefs = readFileSync(new URL('../src/data/festivalImages.ts', import.meta.url), 'utf8');
function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i);
  return [.2126,.7152,.0722].reduce((sum,weight,i) => {
    const v = parseInt(hex.slice(1+i*2,3+i*2),16)/255;
    return sum + weight * (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  },0);
}
function checkContrast(a,b) {
  const x = luminance(a), y = luminance(b);
  assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5, a+' on '+b);
}
for (const year of [2026,2027,2028]) {
  const events = festivalsForYear(year);
  const themes = new Set();
  for (const f of events) {
    const date = new Date(f.date+'T00:00:00');
    assert.equal(date.getFullYear(),year);
    const active = !f.uncertain && f.kind !== 'obs';
    assert.equal(occasionsOn(date).some(other => other.en === f.en),active,f.en);
    if (f.imageKey) assert.ok(photoRefs.includes(f.imageKey+': require('),f.imageKey);
    if (!active || year === 2026) continue;
    assert.ok(f.wish?.[0] && /[\u0B00-\u0B7F]/.test(f.wish[1]),f.en);
    const key = f.symbol === 'peace' ? 'lotus' : f.symbol;
    assert.ok(existsSync(new URL('../assets/celebration/'+key+'-turn.webp',import.meta.url)),f.en);
    const art = occasionArt(f);
    checkContrast(art.night,'#fff3d4');
    for(const dark of [false,true]) {
      const colors=holidayColors(dark ? palettes.dark : palettes.light,dark,f);
      const signature=JSON.stringify(colors);
      assert.ok(!themes.has(signature),'Duplicate palette: '+f.en);
      themes.add(signature);
      checkContrast(colors.primary,'#ffffff');
      for(const bg of [colors.bg,colors.card]) {
        for(const text of [colors.text,colors.textMuted,colors.textFaint,colors.primaryLight,colors.accent]) {
          checkContrast(text,bg);
        }
      }
    }
  }
  const active = events.filter(f=>f.kind==='holiday'&&!f.uncertain);
  console.log(year,active.length,'occasions on',new Set(active.map(f=>f.date)).size,'dates');
}
assert.equal(getTodayFestival(new Date(2027,6,4,23,59)),null);
assert.equal(getTodayFestival(new Date(2027,6,5))?.en,'Ratha Yatra');
assert.equal(getTodayFestival(new Date(2027,8,6)),null);
assert.equal(getTodayFestival(new Date(2028,6,5)),null);
assert.equal(getTodayFestival(new Date(2028,0,26))?.en,'Republic Day');
assert.deepEqual(occasionsOn(new Date(2027,7,15)).map(f=>f.en),
  ['Independence Day','Eid-e-Milad','Parsi New Year']);
assert.equal(festivalsForYear(2027).find(f=>f.en==='Vijaya Dashami').date,'2027-10-10');
console.log('Calendar, greeting, asset and palette checks passed');
