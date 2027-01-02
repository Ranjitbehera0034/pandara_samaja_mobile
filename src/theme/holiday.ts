import type { Festival } from '../data/odiaFestivals';
import type { ThemeColors } from './palette';

// Base hues for artwork families. Related festivals can keep the same symbol
// while their surfaces, interactive colors and supporting accents change.
const family = {
  lotus: [315, 153], chariot: [201, 33], lamp: [337, 41], flag: [222, 28],
  book: [235, 50], globe: [198, 146], tree: [137, 44], gift: [355, 146],
  moon: [174, 48], heart: [345, 294], harvest: [91, 35], star: [270, 43],
  memory: [213, 37], peace: [176, 212],
};
export type SymbolName = keyof typeof family;

const signature: Record<string, number[]> = {
  'Republic Day': [225, 27], 'Independence Day': [148, 26],
  'Utkal Divas': [9, 44], 'Nuakhai': [121, 42], 'Holi': [311, 172],
  'Makar Sankranti': [203, 37], 'Pana Sankranti': [14, 132],
  'Pahili Raja': [342, 153], 'Raja Sankranti': [164, 341],
  'Ratha Yatra': [204, 38], 'Bahuda Yatra': [356, 49],
  'Diwali': [331, 36], 'Maha Shivaratri': [257, 198],
  'Christmas': [355, 145], 'Christmas Eve': [150, 358], 'New Year': [261, 47],
  'Good Friday': [250, 218], 'Eid al-Fitr': [164, 51], 'Eid al-Adha': [185, 38],
  'World Environment Day': [131, 65], 'Earth Day': [193, 144],
  'International Women’s Day': [279, 328], 'Teachers’ Day': [212, 32],
};

function hues(day: Festival) {
  if (signature[day.en]) return signature[day.en];
  const [main, accent] = family[day.symbol ?? 'lotus'];
  let seed = 0;
  for (const c of day.en) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  return [main + seed % 65 - 32, accent + (seed >>> 8) % 91 - 45];
}

function hsl(degrees: number, saturation: number, light: number) {
  const amp = saturation * Math.min(light, 1 - light);
  return '#' + [0, 8, 4].map(step => {
    const k = (step + degrees / 30 + 12) % 12;
    const channel = light - amp * Math.max(-1, Math.min(k-3, 9-k, 1));
    return Math.round(channel * 255).toString(16).padStart(2,'0');
  }).join('');
}

function luminance(hex: string) {
  return [.2126,.7152,.0722].reduce((sum,weight,i) => {
    const v = parseInt(hex.slice(1+i*2,3+i*2),16)/255;
    return sum + weight * (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  },0);
}

// Keep white labels legible on filled buttons, including warm yellows.
function ink(hue:number, target:number) {
  let lo = 0, hi = 1;
  for (let i=0;i<10;i++) {
    const mid=(lo+hi)/2;
    if (luminance(hsl(hue,.71,mid)) > target) hi=mid;
    else lo=mid;
  }
  return hsl(hue,.71,lo);
}

export function occasionArt(day: Festival) {
  const [h,a] = hues(day);
  const quiet = day.symbol === 'memory';
  return {
    sky: ink(h,.114), night:hsl(h,quiet ? .23 : .65,.19),
    base:hsl(h+9,quiet ? .21 : .61,.116), glow:hsl(a,.94,.72),
  };
}

export function holidayColors(base:ThemeColors, dark:boolean, day:Festival):ThemeColors {
  const [h,a] = hues(day);
  return {
    ...base,
    primary: ink(h, dark ? .18 : .126),
    primaryLight: dark ? hsl(h,.79,.77) : ink(h,.135),
    accent: dark ? hsl(a,.81,.75) : ink(a,.134),
    bg: hsl(h,.46,dark ? .067 : .94),
    card: hsl(h,.37,dark ? .112 : .992),
    border: hsl(h,.29,dark ? .24 : .83),
    borderLight: hsl(a,.31,dark ? .32 : .77),
    text: hsl(h,.43,dark ? .968 : .125),
    textMuted: hsl(h,.24,dark ? .79 : .265),
    textFaint: hsl(h,.14,dark ? .71 : .345),
  };
}
