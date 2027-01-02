// The community API has one event_date and no separate end time.
// A calendar day stays open throughout that day in India. A timed event
// closes registration at its start. Keep explicit offsets on API timestamps.
export function communityEventTime(value: string | null | undefined) {
  const match = value?.trim().match(/^(\d{4}-\d\d-\d\d)(?:[T ]((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?)(Z|[+-]\d\d:?\d\d)?)?$/i);
  if (!match) return null;
  const [, date, time, zone] = match;
  const day = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return null;
  const start = Date.parse(date + 'T' + (time || '00:00') + (zone || '+05:30'));
  if (!Number.isFinite(start)) return null;
  return { start, timed: !!time, close: time ? start : start + 86400000 };
}

// Only send actual venue text to Maps, and only on a member's explicit tap.
export function communityDirections(location?: string | null) {
  const venue = location?.trim();
  if (!venue || venue.length < 3 || venue.length > 500 || !/[a-z0-9\u0b00-\u0b7f\u0900-\u097f]/i.test(venue)) return null;
  if (/https?:|www\.|^[a-z]+:|\b(?:online|virtual|zoom|google meet|tba|tbd|webinar|to be (?:decided|announced|confirmed))\b|^n\/?a$|ଅନଲାଇନ|ପରେ ଜଣାଇବେ/i.test(venue)) return null;
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(venue);
}
