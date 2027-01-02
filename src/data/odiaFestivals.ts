import { lunarDates } from './lunarRules';
import { solarDates } from './solarRules';
import { faithDates } from './faithRules';
import { india2027 } from './india2027';
import { odisha2027 } from './odisha2027';
import { indiaWishes } from './indiaWishes';
import { communityDays } from './communityDays';
import type { SymbolName } from '../theme/holiday';

export type FestivalIcon =
  | 'Sun' | 'Flag' | 'Landmark' | 'Sparkles' | 'Heart' | 'Music'
  | 'BookOpen' | 'Gift' | 'PartyPopper' | 'Flame';

export interface Festival {
  date: string; // YYYY-MM-DD
  en: string;
  or: string;
  icon: FestivalIcon; // fallback badge, used when imageKey has no photo
  imageKey?: string; // key into FESTIVAL_IMAGES (src/data/festivalImages.ts)
  kind: 'holiday' | 'obs';
  uncertain?: boolean;
  estimated?: boolean; // Computed local observance, not an official closure.
  symbol?: SymbolName;
  wish?: [string, string];
  color?: string;
}

export const ODIA_FESTIVALS_2026: Festival[] = [
  { date: '2026-01-14', en: 'Makar Sankranti', or: 'ମକର ସଂକ୍ରାନ୍ତି', icon: 'Sun', imageKey: 'makar_sankranti', kind: 'holiday', color: '#0EA5E9' },
  { date: '2026-01-26', en: 'Republic Day', or: 'ଗଣତନ୍ତ୍ର ଦିବସ', icon: 'Flag', imageKey: 'republic_day', kind: 'holiday', color: '#FF9933' },
  { date: '2026-04-01', en: 'Utkal Divas', or: 'ଉତ୍କଳ ଦିବସ', icon: 'Landmark', imageKey: 'utkal_divas', kind: 'holiday', color: '#7C2D12' },
  { date: '2026-07-16', en: 'Ratha Yatra', or: 'ରଥଯାତ୍ରା', icon: 'Sparkles', imageKey: 'ratha_yatra', kind: 'holiday', color: '#D97706' },
  { date: '2026-08-15', en: '80th Independence Day', or: '୮୦ତମ ସ୍ଵାଧୀନତା ଦିବସ', icon: 'Flag', imageKey: 'independence_day', kind: 'holiday', color: '#FF9933' },
  { date: '2026-08-28', en: 'Raksha Bandhan', or: 'ରକ୍ଷାବନ୍ଧନ', icon: 'Heart', imageKey: 'raksha_bandhan', kind: 'holiday', color: '#EC4899' },
  { date: '2026-09-04', en: 'Janmashtami', or: 'ଜନ୍ମାଷ୍ଟମୀ', icon: 'Music', imageKey: 'janmashtami', kind: 'holiday', color: '#4F46E5' },
  { date: '2026-09-05', en: "Teachers' Day", or: 'ଶିକ୍ଷକ ଦିବସ', icon: 'BookOpen', kind: 'obs' },
  // No photo yet — ganesh_chaturthi.jpg is missing from the batch that was
  // generated (26 of 27 requested photos came in). Falls back to the icon
  // badge until it's added to assets/festivals/ and wired in above.
  { date: '2026-09-14', en: 'Ganesh Chaturthi', or: 'ଗଣେଶ ଚତୁର୍ଥୀ', icon: 'Sparkles', kind: 'holiday', color: '#DC143C' },
  // Green per explicit request — Nuakhai is a harvest festival, green for
  // the new crop, distinct from every other festival's color here.
  { date: '2026-09-15', en: 'Nuakhai — most likely date, unconfirmed', or: 'ନୂଆଖାଇ', icon: 'Gift', imageKey: 'nuakhai', kind: 'holiday', uncertain: true, color: '#16A34A' },
  { date: '2026-10-02', en: 'Gandhi Jayanti', or: 'ଗାନ୍ଧୀ ଜୟନ୍ତୀ', icon: 'Landmark', imageKey: 'gandhi_jayanti', kind: 'holiday', color: '#2563EB' },
  { date: '2026-10-20', en: 'Vijaya Dashami (Durga Puja)', or: 'ବିଜୟା ଦଶମୀ (ଦୁର୍ଗା ପୂଜା)', icon: 'PartyPopper', imageKey: 'durga_puja', kind: 'holiday', color: '#9D174D' },
  { date: '2026-11-08', en: 'Diwali', or: 'ଦୀପାବଳି', icon: 'Flame', imageKey: 'diwali', kind: 'holiday', color: '#F59E0B' },
  { date: '2026-12-25', en: 'Christmas', or: 'ବଡ଼ଦିନ', icon: 'Gift', imageKey: 'christmas', kind: 'holiday', color: '#DC2626' },
];

const icons: Record<SymbolName, FestivalIcon> = {
  moon: 'Sparkles', heart: 'Heart', harvest: 'Sun', star: 'Sparkles', gift: 'Gift',
  tree: 'Sun', flag: 'Flag', lotus: 'Sparkles', chariot: 'Landmark', lamp: 'Flame',
  book: 'BookOpen', memory: 'Flame', peace: 'Heart', globe: 'Sun',
};
const photos: Record<string,string> = {
  'Makar Sankranti':'makar_sankranti', 'Republic Day':'republic_day',
  'Basanta Panchami':'saraswati_puja', 'Maha Shivaratri':'maha_shivaratri',
  'Holi':'holi', 'Utkal Divas':'utkal_divas', 'Ram Navami':'ram_navami',
  'Pana Sankranti':'pana_sankranti', 'Pahili Raja':'raja_parba', 'Raja Sankranti':'raja_parba',
  'Ratha Yatra':'ratha_yatra', 'Bahuda Yatra':'ratha_yatra', 'Raksha Bandhan':'raksha_bandhan',
  'Independence Day':'independence_day', 'Janmashtami':'janmashtami', 'Nuakhai':'nuakhai',
  'Kumar Purnima':'kumar_purnima', 'Vijaya Dashami':'durga_puja', 'Kartik Purnima':'kartik_purnima',
  'Gandhi Jayanti':'gandhi_jayanti', 'Diwali':'diwali', 'Prathamastami':'prathamastami',
  'Christmas':'christmas',
};

// The two published schedules also serve as a catalog of labels and artwork.
// Reuse their month/day only for civil anniversaries and fixed observances.
const fixed = new Set([
  'New Year', 'Netaji Subhas Chandra Bose Jayanti', 'Veer Surendra Sai Jayanti',
  'Republic Day', 'Utkal Divas', 'Ambedkar Jayanti', 'Independence Day',
  'Gandhi Jayanti', 'Christmas Eve', 'Christmas', 'Shivaji Jayanti',
  'Raja Ram Mohan Roy Jayanti', 'Brahmo Samaj Foundation Day',
  'Guru Tegh Bahadur Martyrdom Day',
]);

const catalog = [...odisha2027, ...india2027].filter((row, i, all) =>
  all.findIndex(other => other[1] === row[1]) === i
);

function movingDates(year: number) {
  const result = new Map<string, string[]>();
  // A failed calculation must not prevent the theme provider or login from mounting.
  for (const calculate of [solarDates, lunarDates, faithDates]) {
    try {
      for (const [key, value] of Object.entries(calculate(year))) {
        const name = key.replace(/#\d+$/, '');
        const dates = Array.isArray(value) ? value : [value];
        result.set(name, [...(result.get(name) ?? []), ...dates]);
      }
    } catch (error) {
      console.warn('[calendar] Could not compute a festival group for', year, error);
    }
  }
  return result;
}

function buildCalendar(year: number): Festival[] {
  if (year === 2026) return ODIA_FESTIVALS_2026;
  const moving = year === 2027 ? null : movingDates(year);
  const events: Festival[] = [];
  function add(date: string, en: string, or: string, symbol: SymbolName,
               wish: [string,string] | undefined, estimated = false) {
    const fullDate = year + '-' + date;
    if (!/^\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(fullDate)) ||
        new Date(fullDate).toISOString().slice(0, 10) !== fullDate) return;
    events.push({
      date: fullDate, en, or, symbol, wish, estimated,
      icon: icons[symbol], imageKey: photos[en],
      kind: en === 'Day following Nuakhai' ? 'obs' : 'holiday',
    });
  }
  for (const [date,en,or,symbol] of catalog) {
    if (!moving || fixed.has(en)) {
      add(date,en,or,symbol,indiaWishes[en]);
    } else if (en !== 'Day following Nuakhai') {
      // A lunar observance can occur twice within one Gregorian year.
      for (const mmdd of new Set(moving.get(en))) {
        add(mmdd,en,or,symbol,indiaWishes[en],true);
      }
    }
  }
  for (const [date,en,or,symbol,english,odia] of communityDays(year)) {
    add(date,en,or,symbol,[english,odia]);
  }
  return events.sort((a,b)=>a.date.localeCompare(b.date));
}

// Keep the active year and nearby browsing results. Foregrounding the app
// must not repeat the astronomical work or accumulate an unbounded history.
const calendars = new Map<number,Festival[]>();
export function festivalsForYear(year: number): Festival[] {
  const cached = calendars.get(year);
  if (cached) return cached;
  const events = buildCalendar(year);
  if (calendars.size >= 4) calendars.delete(calendars.keys().next().value!);
  calendars.set(year, events);
  return events;
}

export function localDateKey(date: Date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()]
    .map(n=>String(n).padStart(2,'0')).join('-');
}

export function occasionsOn(date: Date): Festival[] {
  const key = localDateKey(date);
  return festivalsForYear(date.getFullYear()).filter(f =>
    f.date === key && f.kind === 'holiday' && !f.uncertain);
}

export function getTodayFestival(date: Date = new Date()): Festival | null {
  return occasionsOn(date)[0] ?? null;
}
