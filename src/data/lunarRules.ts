// Offline Indian lunisolar dates for greetings. These are estimates for the
// Odisha coast, not temple timings. Keep notified dates ahead of predictions.
// Convention: https://packolkata.imd.gov.in/panchang/en/explanation
// Angular series: Meeus, Astronomical Algorithms, chapters 25 and 47
// (dominant periodic terms only). All instants are UTC days since J2000.0.
const DAY = 86400000;
const J2000 = Date.UTC(2000, 0, 1, 12);
const IST = 17.5 / 24; // J2000.0 was 17:30 in Odisha
const DEG = Math.PI / 180;
const MONTH = 29.530588853;
const sin = (a: number) => Math.sin(DEG * a);
const norm = (a: number) => a - 360 * Math.floor(a / 360);

function longitude(day: number, solarOnly = false) {
  const t = (day + 70 / 86400) / 36525;
  const m = 357.52911 + 35999.05029*t - .0001537*t*t;
  const sun = 280.46646 + 36000.76983*t + .0003032*t*t +
    (1.914602 - .004817*t)*sin(m) + (.019993 - .000101*t)*sin(2*m) +
    .000289*sin(3*m) - .00569;
  if (solarOnly) return sun;

  const l = 218.3164477 + 481267.88123421*t - .0015786*t*t;
  const d = 297.8501921 + 445267.1114034*t - .0018819*t*t;
  const p = 134.9633964 + 477198.8675055*t + .0087414*t*t;
  const f = 93.272095 + 483202.0175233*t - .0036539*t*t;
  const e = 1 - .002516*t;
  const moon = l +
    6.288774*sin(p) + 1.274027*sin(2*d-p) + .658314*sin(2*d) +
    .213618*sin(2*p) - .185116*e*sin(m) - .114332*sin(2*f) +
    .058793*sin(2*d-2*p) + .057066*e*sin(2*d-m-p) + .053322*sin(2*d+p) +
    .045758*e*sin(2*d-m) - .040923*e*sin(m-p) - .03472*sin(d) -
    .030383*e*sin(m+p) + .015327*sin(2*d-2*f) - .012528*sin(p+2*f) +
    .01098*sin(p-2*f) + .010675*sin(4*d-p) + .010034*sin(3*p) +
    .008548*sin(4*d-2*p) - .007888*e*sin(2*d+m-p) - .006766*e*sin(2*d+m) -
    .005163*sin(d-p) + .004987*e*sin(d+m) + .004036*e*sin(2*d-m+p) +
    .003994*sin(2*d+2*p) + .003861*sin(4*d) + .003665*sin(2*d-3*p) -
    .002689*e*sin(m-2*p) - .002602*sin(2*d-p+2*f) + .00239*e*sin(2*d-m-2*p) +
    .003958*sin(119.75+131.849*t) + .001962*sin(l-f) + .000318*sin(53.09+479264.29*t);
  return moon - sun;
}

// Solve the 12-degree phase boundary near the mean lunation. Only solve
// boundaries used by the catalog, avoiding 365 full panchang evaluations.
function boundary(k: number, tithi = 0) {
  let day = 5.26 + (k + tithi/30)*MONTH;
  for (let i=0; i<6; i++) {
    const residual = norm(longitude(day) - 12*tithi + 180) - 180;
    if (Math.abs(residual) < .0005) break;
    day -= residual * MONTH / 360;
  }
  return day;
}

function solarSign(day: number) {
  const lahiri = 23.8571 + 1.39697*day/36525;
  return Math.floor(norm(longitude(day,true) - lahiri) / 30);
}

type Moment = 'rise' | 'dawn' | 'noon' | 'afternoon' | 'sunset' | 'evening' | 'night' | 'moonrise';

// Approximate solar hours for Puri (19.81 N, 85.83 E). Handle the full
// local civil day in IST even when the device is in a different time zone.
function ritualTime(date: number, when: Moment) {
  const a = norm(357.52911 + .98560028*date);
  const mean = norm(280.46646 + .98564736*date);
  const eq = -7.659*sin(a) + 9.863*sin(2*mean+3.5932*sin(a));
  const noon = 12 - (85.83 - 82.5)/15 - eq/60;
  const dec = Math.asin(sin(23.44)*sin(longitude(date,true)));
  const half = Math.acos((sin(-.833)-sin(19.81)*Math.sin(dec)) /
    (Math.cos(DEG*19.81)*Math.cos(dec))) / (15*DEG);
  const hours = {
    rise: noon-half, dawn: noon-half-1, noon, afternoon: noon+.4*half,
    sunset: noon+half, evening: noon+half+1, night: noon+12, moonrise: noon+half+2.7,
  };
  return date + hours[when]/24;
}

// Lunar months are counted in amanta order starting with Chaitra.
// Tithis 1..15 are waxing, 16..30 waning. A new moon pair in the same
// sidereal sign marks an intercalary month, skipped for annual festivals.
export function lunarDates(year: number): Record<string,string> {
  const result: Record<string,string> = {};
  const first = (Date.UTC(year,0,1,12)-J2000)/DAY;
  const next = (Date.UTC(year+1,0,1,12)-J2000)/DAY;
  function put(day: number, ...names: string[]) {
    if (day < first || day >= next) return;
    const mmdd = new Date(J2000+day*DAY).toISOString().slice(5,10);
    for (const name of names) result[result[name] ? name+'#2' : name] = mmdd;
  }
  let k = Math.floor((first-6)/MONTH);
  let begin = boundary(k);
  for (; begin < next; k++) {
    const end = boundary(k+1);
    const sign = solarSign(begin);
    const edges = new Map([[0,begin+IST],[30,end+IST]]);
    begin = end;
    if (sign === solarSign(end)) continue;
    const month = (sign+1)%12+1;
    function edge(n: number) {
      if (!edges.has(n)) edges.set(n,boundary(k,n)+IST);
      return edges.get(n)!;
    }
    function day(n: number, when: Moment = 'rise') {
      const start = edge(n-1), stop = edge(n);
      let d = Math.floor(start)-1;
      while (ritualTime(d,when) < start) d++;
      // A short tithi can be absent at both sunrises. Use the earlier
      // civil day for the skipped tithi if it overlaps most of that day.
      if (ritualTime(d,when) >= stop) return Math.floor((start+stop)/2);
      return d;
    }
    switch (month) {
      case 1:
        put(day(1),'Chaitra Navratri begins','Gudi Padwa','Ugadi');
        put(day(2,'sunset'),'Cheti Chand');
        put(day(9,'noon'),'Ram Navami');
        put(day(13),'Mahavir Jayanti');
        break;
      case 2:
        put(day(15),'Buddha Jayanti','Vaishakha Purnima','Pandit Raghunath Murmu Jayanti');
        put(day(30),'Savitri Amavasya');
        break;
      case 4: {
        const rath = day(2);
        put(rath,'Ratha Yatra');
        put(rath+8,'Bahuda Yatra');
        break;
      }
      case 5: {
        put(day(15),'Jhulan Purnima');
        // When less than three muhurtas of Purnima remain after sunrise,
        // the preceding evening is preferred. See ICAS Rakshabandhan:
        // https://www.icasindia.org/ICAS/Rakshabandhan.html
        const rakhi = day(15);
        const rise = ritualTime(rakhi,'rise');
        const tooShort = edge(14) <= rise && edge(15) < rise + 3*48/1440;
        put(tooShort ? rakhi-1 : rakhi,'Raksha Bandhan');
        put(day(23,'night'),'Janmashtami');
        put(day(23),'Vaishnava Janmashtami');
        break;
      }
      case 6: {
        put(day(4,'noon'),'Ganesh Puja');
        const harvest = day(5);
        put(harvest,'Nuakhai');
        put(harvest+1,'Day following Nuakhai');
        put(day(30),'Mahalaya');
        break;
      }
      case 7:
        put(day(7),'Maha Saptami');
        put(day(8),'Maha Ashtami');
        put(day(9),'Maha Navami');
        put(day(10,'afternoon'),'Vijaya Dashami');
        put(day(15),'Kumar Purnima','Valmiki Jayanti');
        put(day(19,'moonrise'),'Karwa Chauth');
        put(day(29,'dawn'),'Naraka Chaturdashi');
        put(day(30,'evening'),'Diwali');
        break;
      case 8:
        put(day(1),'Govardhan Puja');
        put(day(2,'afternoon'),'Bhai Dooj');
        put(day(6,'sunset'),'Chhath Puja');
        put(day(9),'Anla Navami');
        put(day(15),'Kartik Purnima','Guru Nanak Jayanti');
        put(day(23),'Prathamastami');
        break;
      case 10:
        put(day(7),'Guru Gobind Singh Jayanti');
        break;
      case 11:
        put(day(5,'noon'),'Basanta Panchami');
        put(day(15),'Guru Ravidas Jayanti');
        put(day(25),'Dayananda Saraswati Jayanti');
        put(day(29,'night'),'Maha Shivaratri');
        break;
      case 12: {
        const bonfire = day(15,'evening');
        put(day(15),'Dola Purnima');
        put(bonfire+1,'Holi');
        put(bonfire,'Holika Dahan');
        break;
      }
    }
  }
  return result;
}
