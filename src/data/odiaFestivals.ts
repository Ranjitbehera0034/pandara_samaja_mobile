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
  // Each festival's own theme color (SplashScreen/WelcomeModal/Feed header
  // tint) — chosen for a real association with that specific festival
  // (Nuakhai's harvest green, Krishna's blue for Janmashtami, etc.) rather
  // than one shared color for every festival alike.
  color?: string;
}

// Deliberately not a complete year of festivals. Each entry here was
// cross-checked against at least two independent sources (govt holiday
// trackers, dedicated festival-date sites) during this session — see the
// chat history for the specific searches. Lunar-calendar festivals not
// yet verified this way (Maha Shivaratri, Holi, Ram Navami, Pana
// Sankranti, Raja Parba, Kumar Purnima, Kartik Purnima, etc.) are
// intentionally left out rather than guessed; add them here once verified
// the same way, following the pattern below. This is meant to be updated
// roughly once a year — no app code changes needed for a date correction,
// just this file.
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

// Odisha 2027 holiday list, Annexures I and II
// https://odishacalendar.com/wp-content/uploads/2026/10/Odisha-Govt-Holidays-2027-Combined.pdf
const moving2027: Festival[] = [
  { date: '2027-01-14', en: 'Makar Sankranti', or: 'ମକର ସଂକ୍ରାନ୍ତି', kind: 'holiday', icon: 'Sparkles', imageKey: 'makar_sankranti' },
  { date: '2027-03-06', en: 'Maha Shivaratri', or: 'ମହା ଶିବରାତ୍ରି', kind: 'holiday', icon: 'Sparkles', imageKey: 'maha_shivaratri' },
  { date: '2027-03-23', en: 'Holi', or: 'ହୋଲି', kind: 'holiday', icon: 'Sparkles', imageKey: 'holi' },
  { date: '2027-04-14', en: 'Pana Sankranti', or: 'ପଣା ସଂକ୍ରାନ୍ତି', kind: 'holiday', icon: 'Sparkles', imageKey: 'pana_sankranti' },
  { date: '2027-04-15', en: 'Ram Navami', or: 'ରାମ ନବମୀ', kind: 'holiday', icon: 'Sparkles', imageKey: 'ram_navami' },
  { date: '2027-06-14', en: 'Pahili Raja', or: 'ପହିଲି ରଜ', kind: 'holiday', icon: 'Sparkles', imageKey: 'raja_parba' },
  { date: '2027-06-15', en: 'Raja Sankranti', or: 'ରଜ ସଂକ୍ରାନ୍ତି', kind: 'holiday', icon: 'Sparkles', imageKey: 'raja_parba' },
  { date: '2027-07-05', en: 'Ratha Yatra', or: 'ରଥଯାତ୍ରା', kind: 'holiday', icon: 'Sparkles', imageKey: 'ratha_yatra' },
  { date: '2027-08-24', en: 'Janmashtami', or: 'ଜନ୍ମାଷ୍ଟମୀ', kind: 'holiday', icon: 'Sparkles', imageKey: 'janmashtami' },
  { date: '2027-09-04', en: 'Ganesh Puja', or: 'ଗଣେଶ ପୂଜା', kind: 'holiday', icon: 'Sparkles' },
  { date: '2027-09-05', en: 'Nuakhai', or: 'ନୂଆଖାଇ', kind: 'holiday', icon: 'Sparkles', imageKey: 'nuakhai' },
  { date: '2027-10-15', en: 'Kumar Purnima', or: 'କୁମାର ପୂର୍ଣ୍ଣିମା', kind: 'holiday', icon: 'Sparkles', imageKey: 'kumar_purnima' },
  { date: '2027-10-29', en: 'Diwali', or: 'ଦୀପାବଳି', kind: 'holiday', icon: 'Sparkles', imageKey: 'diwali' },
  { date: '2027-11-14', en: 'Kartik Purnima', or: 'କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା', kind: 'holiday', icon: 'Sparkles', imageKey: 'kartik_purnima' },
];

const fixed: Festival[] = [
  { date: '01-01', en: 'New Year', or: 'ନୂଆ ବର୍ଷ', icon: 'PartyPopper', kind: 'holiday' },
  { date: '08-15', en: 'Independence Day', or: 'ସ୍ୱାଧୀନତା ଦିବସ', icon: 'Flag', imageKey: 'independence_day', kind: 'holiday', color: '#FF9933' },
  ...ODIA_FESTIVALS_2026.filter(f => ['01-26', '04-01', '10-02', '12-25'].includes(f.date.slice(5)))
    .map(f => ({ ...f, date: f.date.slice(5) })),
];

export function festivalsForYear(year: number): Festival[] {
  if (year === 2026) return ODIA_FESTIVALS_2026;
  return [
    ...fixed.map(f => ({ ...f, date: year + '-' + f.date })),
    ...(year === 2027 ? moving2027 : []),
  ].sort((a, b) => a.date.localeCompare(b.date));
}

export function getTodayFestival(date: Date = new Date()): Festival | null {
  const iso = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');
  return festivalsForYear(date.getFullYear()).find(f =>
    f.date === iso && f.kind === 'holiday' && !f.uncertain
  ) || null;
}
