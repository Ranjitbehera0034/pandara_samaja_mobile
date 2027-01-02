import { india2027 } from './india2027';
import { odisha2027 } from './odisha2027';
import { indiaWishes } from './indiaWishes';
import { communityDays } from './communityDays';
import type { SymbolName } from '../theme/holiday';

export type FestivalIcon =
  | 'Sun' | 'Flag' | 'Landmark' | 'Sparkles' | 'Heart' | 'Music'
  | 'BookOpen' | 'Gift' | 'PartyPopper' | 'Flame';

// Fallback only, for a holiday entry that somehow has no color of its own
// — every real entry below sets its own. Shared across SplashScreen,
// WelcomeModal, and the Feed header tint, defined once here so the three
// screens can't drift from each other.
export const FESTIVAL_ACCENT_COLOR = '#D97706';

export interface Festival {
  date: string; // YYYY-MM-DD
  en: string;
  or: string;
  icon: FestivalIcon; // fallback badge, used when imageKey has no photo
  imageKey?: string; // key into FESTIVAL_IMAGES (src/data/festivalImages.ts)
  kind: 'holiday' | 'obs';
  uncertain?: boolean;
  symbol?: SymbolName;
  wish?: [string, string];
  // Each festival's own theme color (SplashScreen/WelcomeModal/Feed header
  // tint) — chosen for a real association with that specific festival
  // (Nuakhai's harvest green, Krishna's blue for Janmashtami, etc.) rather
  // than one shared color for every festival alike.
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

// Only repeat genuinely fixed dates. Never copy a lunar festival into the next year.
const recurring = new Set([
  'New Year', 'Netaji Subhas Chandra Bose Jayanti', 'Veer Surendra Sai Jayanti',
  'Republic Day', 'Utkal Divas', 'Ambedkar Jayanti', 'Independence Day',
  'Gandhi Jayanti', 'Christmas Eve', 'Christmas',
]);

export function festivalsForYear(year: number): Festival[] {
  if (year === 2026) return ODIA_FESTIVALS_2026;
  const events = new Map<string,Festival>();
  function add(date: string, en: string, or: string, symbol: SymbolName, wish: [string,string]) {
    if (events.has(en)) return;
    events.set(en, {
      date: year + '-' + date, en, or, symbol, wish,
      icon: icons[symbol], imageKey: photos[en],
      kind: en === 'Day following Nuakhai' ? 'obs' : 'holiday',
    });
  }
  // Local dates win if the same holiday has two published dates (e.g. Dashami).
  for (const [date,en,or,symbol] of [...odisha2027,...india2027]) {
    if (year === 2027 || recurring.has(en)) add(date,en,or,symbol,indiaWishes[en]);
  }
  for (const [date,en,or,symbol,english,odia] of communityDays(year)) {
    add(date,en,or,symbol,[english,odia]);
  }
  return [...events.values()].sort((a,b)=>a.date.localeCompare(b.date));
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
