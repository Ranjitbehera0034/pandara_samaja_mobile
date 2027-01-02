import { MhahPanchang } from 'mhah-panchang';

// Astronomical estimates, not an official declaration of days off. Compute
// instants on a UTC timeline and label them in IST even on phones abroad.
const DAY = 86_400_000;
const IST = 330 * 60_000;
const RAD = Math.PI / 180;
const engine = new MhahPanchang();
const monthDay = (ms: number) => new Date(ms + IST).toISOString().slice(5, 10);

// Solve for the Sun's entrance into a sidereal sign using the low-precision
// solar equations in Meeus, Astronomical Algorithms, ch. 25. Mean Lahiri
// precession is subtracted from the longitude in the same mean frame.
function ingress(year: number, month: number, longitude: number) {
  let utc = Date.UTC(year, month - 1, 15);
  for (let step = 0; step < 5; step++) {
    const t = ((utc - Date.UTC(2000, 0, 1, 12)) / DAY + .0008) / 36525;
    const mean = 280.46646 + t * (36000.76983 + .0003032 * t);
    const m = (357.52911 + t * (35999.05029 - .0001537 * t)) * RAD;
    const center = (1.914602 - t * (.004817 + .000014 * t)) * Math.sin(m)
      + (.019993 - .000101 * t) * Math.sin(2 * m) + .000289 * Math.sin(3 * m);
    const ayanamsa = 23.8571 + t * (1.39697 + .000309 * t);
    const offset = mean + center - .00569 - ayanamsa - longitude;
    const error = ((offset + 180) % 360 + 360) % 360 - 180;
    utc -= error * DAY / .985647;
  }
  return utc;
}

const noon = (utc: number) => Math.floor((utc + IST) / DAY) * DAY + DAY / 2 - IST;
const keralaSun = (utc: number) => engine.sunTimer(new Date(noon(utc)), 8.5241, 76.9366);

// Indian Meteorological Department, solar month rules for Orissa, Tamil
// Nadu, Kerala and Bengal: https://packolkata.imd.gov.in/INDIAN_CALADAR_PAC.pdf#page=8
function tamilStart(transition: number) {
  const chennai = engine.sunTimer(new Date(noon(transition)), 13.0827, 80.2707);
  return transition < chennai.sunSet.getTime() ? transition : transition + DAY;
}

function malayalamStart(transition: number) {
  const sun = keralaSun(transition);
  const aparahna = .4 * sun.sunRise.getTime() + .6 * sun.sunSet.getTime();
  return transition < aparahna ? transition : transition + DAY;
}

// First Thiruvonam (Shravana, zero-based 21) in Chingam. If it starts
// and ends between consecutive sunrises, use the day on which it starts.
// https://www.drikpanchang.com/festivals/onam/onam-thiruvonam-date.html
function thiruvonam(year: number) {
  const first = noon(malayalamStart(ingress(year, 8, 120)));
  let previous = -1;
  for (let d = 0; d < 32; ) {
    const date = first + d * DAY;
    const nak = engine.calculate(keralaSun(date).sunRise).Nakshatra.ino;
    if (nak === 21) return date;
    if (previous === 20 && nak === 22) return date - DAY;
    previous = nak;
    // A nakshatra normally lasts about one day. Skip conservatively when
    // Shravana is far away, then inspect each sunrise around the crossing.
    d += Math.max(1, Math.floor(((21 - nak + 27) % 27) / 2));
  }
  return undefined;
}

export function solarDates(year: number): Record<string, string> {
  const makara = ingress(year, 1, 270);
  const mesha = ingress(year, 4, 0);
  const mithuna = ingress(year, 6, 60);
  const onam = thiruvonam(year);
  // Indian Bengali calendar and Assamese New Year both follow the
  // transition day. Tagore is remembered on the 25th day of Boishakh.
  const boishakh = mesha + DAY;
  const dates: Record<string, string> = {
    'Makar Sankranti': monthDay(makara),
    'Magh Bihu': monthDay(makara + DAY),
    'Pongal': monthDay(tamilStart(makara)),
    'Pana Sankranti': monthDay(mesha),
    'Vaisakhi': monthDay(mesha),
    'Vishu': monthDay(malayalamStart(mesha)),
    'Tamil New Year': monthDay(tamilStart(mesha)),
    'Bengali New Year': monthDay(boishakh),
    'Bohag Bihu': monthDay(mesha + DAY),
    'Rabindranath Tagore Jayanti': monthDay(boishakh + 24 * DAY),
    'Pahili Raja': monthDay(mithuna - DAY),
    'Raja Sankranti': monthDay(mithuna),
  };
  if (onam !== undefined) dates.Onam = monthDay(onam);
  return dates;
}
