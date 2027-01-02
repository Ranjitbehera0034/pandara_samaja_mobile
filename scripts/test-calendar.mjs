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
for (const year of [2026,2027,2028,2029,2030,2033]) {
  const events = festivalsForYear(year);
  const themes = new Map();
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
      assert.ok(!themes.has(signature) || themes.get(signature) === f.en,'Duplicate palette: '+f.en);
      themes.set(signature, f.en);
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
assert.notEqual(getTodayFestival(new Date(2028,6,5))?.en,'Ratha Yatra');
assert.equal(getTodayFestival(new Date(2028,0,26))?.en,'Republic Day');
assert.deepEqual(occasionsOn(new Date(2027,7,15)).map(f=>f.en),
  ['Independence Day','Eid-e-Milad','Parsi New Year']);
assert.equal(festivalsForYear(2027).find(f=>f.en==='Vijaya Dashami').date,'2027-10-10');
const scheduled = (year, name) => festivalsForYear(year).filter(f=>f.en===name).map(f=>f.date.slice(5));
// Public cross-checks: https://www.timeanddate.com/holidays/india/2028
// and /2029, /2030. These validate samples, not all local observances.
for (const [year, ratha, easter] of [
  [2028,'06-24','04-16'],[2029,'07-13','04-01'],[2030,'07-02','04-21'],
]) {
  assert.deepEqual(scheduled(year,'Ratha Yatra'),[ratha]);
  assert.deepEqual(scheduled(year,'Easter Sunday'),[easter]);
}
assert.deepEqual(scheduled(2028,'Mother’s Day'),['05-14']);
assert.deepEqual(scheduled(2028,'Father’s Day'),['06-18']);
assert.equal(scheduled(2033,'Eid al-Fitr').length,2);
assert.deepEqual(scheduled(2028,'Parsi New Year'),['08-14']);
assert.notEqual(getTodayFestival(new Date(2028,11,31,23,59))?.en,'New Year');
assert.equal(getTodayFestival(new Date(2029,0,1,0,0))?.en, 'New Year');

assert.deepEqual(scheduled(2028,'Diwali'),['10-17']);
assert.deepEqual(scheduled(2029,'Diwali'),['11-05']);
assert.deepEqual(scheduled(2030,'Diwali'),['10-26']);
assert.deepEqual(scheduled(2028,'Onam'),['09-01']);
assert.deepEqual(scheduled(2028,'Raja Sankranti'),['06-15']);
assert.deepEqual(scheduled(2028,'Pana Sankranti'),['04-13']);
assert.equal(scheduled(2027,'Day following Nuakhai').length,1);
assert.equal(scheduled(2028,'Day following Nuakhai').length,0);
const catalog = new Set(festivalsForYear(2027).filter(f=>f.kind==='holiday').map(f=>f.en));
assert.equal(catalog.size,123);
const seen = new Set();
for (let year=2028;year<=2100;year++) {
  const events=festivalsForYear(year);
  const unique = new Set();
  for(const f of events) {
    const id=f.date+' '+f.en;
    assert.ok(!unique.has(id),id);
    unique.add(id);
    assert.ok(catalog.has(f.en) && f.wish?.every(Boolean), id);
    assert.ok(f.date.startsWith(year+'-') && new Date(f.date).toISOString().startsWith(f.date),id);
    seen.add(f.en);
  }
  for(const title of catalog) {
    const count = scheduled(year,title).length;
    // Pausha Saptami may fall in both January and December or skip a civil year.
    const min = title === 'Guru Gobind Singh Jayanti' ? 0 : 1;
    assert.ok(count >= min && count <= 2,year+' '+title+' count '+count);
  }
}
assert.deepEqual([...catalog].filter(name=>!seen.has(name)),[], 'Missing recurrence rule');
const { faithDates } = require('../src/data/faithRules.ts');
const intl = globalThis.Intl;
try {
  // Simulate a device without built-in Umm al-Qura calendar data.
  globalThis.Intl = undefined;
  assert.equal(faithDates(2033)['Eid al-Fitr'].length,2);
  assert.deepEqual(faithDates(2028)['Easter Sunday'],['04-16']);
} finally {
  globalThis.Intl = intl;
}
console.log('Calendar, greeting, asset and palette checks passed');
