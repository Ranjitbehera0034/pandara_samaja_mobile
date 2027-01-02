// All arithmetic is on civil dates represented at UTC midnight. Convert to
// MM-DD before comparing with the member's local calendar date.
const DAY = 86_400_000;
const HIJRI_EPOCH = Date.UTC(622, 6, 19);

// Gregorian ecclesiastical Easter (Meeus/Jones/Butcher computus).
// Reference dates: https://www.census.gov/data/software/x13as/genhol/easter-dates.html
function easter(year: number) {
  const golden = year % 19;
  const century = Math.floor(year / 100);
  const within = year % 100;
  const correction = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3);
  const epact = (19 * golden + century - Math.floor(century / 4) - correction + 15) % 30;
  const offset = (32 + 2 * (century % 4) + 2 * Math.floor(within / 4) - epact - within % 4) % 7;
  const adjustment = Math.floor((golden + 11 * epact + 22 * offset) / 451);
  return Date.UTC(year, 2, 22 + epact + offset - 7 * adjustment);
}

// Some Android/Hermes versions accept an unsupported calendar but silently
// return Gregorian dates. Validate the resolved calendar before using it.
function ummAlQura() {
  try {
    const fmt = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
      timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
    });
    if (fmt.resolvedOptions().calendar === 'islamic-umalqura' && typeof fmt.formatToParts === 'function') {
      return fmt;
    }
  } catch {
    // No Intl calendar data. The arithmetic calendar below works offline.
  }
  return undefined;
}

// Moon-sighting dates are estimates, not announcements. Indian observances
// commonly follow the Saudi calendar by one day. Local sightings can differ.
// https://apanchangtoday.com/festivals/muslim
function estimatedHijriStart(year: number, month: number, fmt?: Intl.DateTimeFormat) {
  // Civil Hijri calendar: 11 leap days per 30 years, 30/29-day months.
  const civil = HIJRI_EPOCH + DAY * (
    354 * (year - 1) + Math.floor((3 + 11 * year) / 30) + Math.ceil(29.5 * (month - 1))
  );
  if (!fmt) return civil;
  try {
    // Probe well inside the expected month. One lookup gives its exact start
    // without hundreds of Intl conversions per calendar year.
    const mid = civil + 14 * DAY;
    const parts = fmt.formatToParts(new Date(mid));
    const field = (key: string) => Number(parts.find(p => p.type === key)?.value);
    const day = field('day');
    if (field('year') === year && field('month') === month && day >= 11 && day <= 19) {
      return mid - (day - 1) * DAY + DAY;
    }
  } catch {
    // Partial Intl implementations can fail when formatting specific years.
  }
  return civil;
}

/** Recurrences by catalog title. A single Gregorian year can have two Eids
 * of the same kind, or two occurrences of another Hijri observance. */
export function faithDates(year: number): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  function add(name: string, time: number) {
    if (time < start || time >= end) return;
    const date = new Date(time);
    const pad = (n: number) => String(n).padStart(2, '0');
    (result[name] ??= []).push(pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate()));
  }
  const sunday = easter(year);
  add('Good Friday', sunday - 2 * DAY);
  add('Easter Saturday', sunday - DAY);
  add('Easter Sunday', sunday);

  // Indian Shahenshahi Navroz has a 365-day year with no leap day.
  // The 15 August 2027 anchor comes from the central government calendar.
  // https://mymahotsav.com/utsav-panchang/mumbai/festivals/2028/
  const anchor = Date.UTC(2027, 7, 15);
  const period = 365 * DAY;
  const first = anchor + period * Math.ceil((start - anchor) / period);
  for (let t = first; t < end; t += period) add('Parsi New Year', t);

  const fmt = ummAlQura();
  const near = Math.floor((start - HIJRI_EPOCH) / DAY * 30 / 10631) + 1;
  for (let h = near - 1; h <= near + 2; h++) {
    const hijri = (month: number, day: number) =>
      estimatedHijriStart(h, month, fmt) + (day - 1) * DAY;
    add('Muharram', hijri(1, 10)); // Ashura
    add('Eid-e-Milad', hijri(3, 12));
    add('Hazrat Ali Jayanti', hijri(7, 13));
    add('Shab-e-Qadr', hijri(9, 27));
    const fitr = hijri(10, 1);
    add('Eid al-Fitr', fitr);
    // The last Friday strictly before Eid, even if Eid itself is Friday.
    const weekday = new Date(fitr).getUTCDay();
    add('Jamat-ul-Vida', fitr - (((weekday + 1) % 7) + 1) * DAY);
    add('Eid al-Adha', hijri(12, 10));
  }
  return result;
}
