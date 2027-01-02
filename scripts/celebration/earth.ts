import { Model, type Point, tau } from './model';

type LonLat = [number, number];

// Hand-drawn coastlines, deliberately simplified for the small turntable.
// These are continuous land masses with no national or regional borders.
const land: LonLat[][] = [
  // Africa
  [[-17,15],[-10,28],[-6,36],[11,37],[12,33],[19,31],[24,32],[33,31],
   [38,20],[44,11],[51,12],[49,7],[42,-2],[39,-6],[41,-13],[35,-20],
   [33,-26],[27,-34],[19,-35],[14,-27],[12,-15],[13,-7],[9,3],[1,6],
   [-8,4],[-13,8]],
  [[44,-16],[50,-12],[50,-18],[46,-26],[43,-24]],
  // Mainland Eurasia, including the Arabian and Indian peninsulas.
  [[-10,37],[-9,44],[-2,44],[-5,49],[8,54],[20,55],[27,60],[22,65],
   [17,60],[12,55],[6,59],[16,68],[28,71],[42,67],[41,64],[53,69],
   [66,68],[75,73],[82,72],[100,77],[114,72],[126,73],[136,71],[151,72],
   [163,69],[179,69],[190,65],[181,63],[169,61],[158,51],[157,58],
   [163,61],[142,58],[140,52],[135,44],[129,42],[129,35],[126,34],
   [124,40],[118,39],[123,31],[120,25],[115,22],[108,21],[106,18],
   [109,12],[105,9],[101,14],[100,9],[104,2],[101,3],[98,9],[96,17],
   [91,22],[87,21],[81,16],[80,10],[77,8],[74,15],[72,21],[69,22],
   [66,25],[57,25],[49,30],[51,25],[56,26],[60,22],[56,17],[44,12],
   [42,17],[35,28],[34,32],[36,36],[27,36],[24,40],[23,36],[18,42],
   [14,45],[17,40],[16,38],[11,43],[6,43],[3,42],[-1,37]],
  [[-5,50],[1,52],[-4,59],[-6,57],[-4,54]],
  [[-10,52],[-8,55],[-6,54],[-7,51]],
  [[-24,64],[-20,67],[-13,66],[-16,64]],
  [[-73,77],[-50,83],[-20,82],[-16,75],[-27,69],[-45,60],[-54,68]],
  [[79.6,9.5],[81.9,7],[81,5.7],[79.6,6.3]],
  [[129,32],[135,34],[140,40],[142,40],[140,35],[132,32]],
  [[140,43],[142,45],[146,44],[144,42]],
  [[121,22],[120,24],[122,26],[122,23]],
  // Maritime Southeast Asia
  [[95,6],[100,4],[106,-4],[105,-6],[100,-2]],
  [[105,-6],[114,-7],[115,-9],[108,-8]],
  [[109,2],[118,7],[119,2],[116,-4],[110,-3]],
  [[120,1],[125,1],[121,-1],[124,-5],[119,-4]],
  [[120,19],[123,17],[122,13],[120,14]],
  [[122,9],[126,10],[126,6],[123,7]],
  [[131,-1],[137,-3],[143,-2],[151,-6],[150,-10],[142,-8],[138,-5]],
  // Australia and New Zealand
  [[113,-22],[122,-16],[130,-12],[136,-13],[140,-17],[143,-11],[146,-18],
   [153,-26],[152,-33],[147,-39],[138,-35],[133,-32],[125,-33],[116,-35]],
  [[144,-41],[148,-41],[147,-44],[145,-43]],
  [[173,-34],[178,-38],[175,-41],[174,-38]],
  [[167,-45],[173,-41],[174,-43],[169,-47]],
  // Americas
  [[-168,66],[-159,71],[-135,69],[-121,71],[-108,68],[-90,70],[-92,58],
   [-80,53],[-78,63],[-58,54],[-66,48],[-57,48],[-74,41],[-80,32],
   [-81,25],[-85,30],[-96,28],[-97,20],[-86,21],[-88,16],[-78,9],
   [-82,8],[-93,16],[-108,23],[-117,32],[-125,44],[-124,50],[-140,59],
   [-151,60],[-163,55],[-158,61]],
  [[-80,8],[-72,12],[-60,9],[-50,1],[-35,-6],[-40,-20],[-52,-31],
   [-63,-42],[-67,-55],[-74,-49],[-71,-19],[-78,-9],[-81,-2]],
];

export function buildGlobe(m: Model) {
  const deg = tau / 360, tilt = 19 * deg, center = 1.73;
  // Rotating the geographical coordinates and the axle by the same angle
  // keeps the continents, graticule and polar bearings aligned.
  const mount = (x: number, y: number, z = 0): Point => [
    x * Math.cos(tilt) - y * Math.sin(tilt),
    center + x * Math.sin(tilt) + y * Math.cos(tilt), z,
  ];
  const map = (lon: number, lat: number, r: number): Point => {
    const a = (lon - 60) * deg, b = lat * deg;
    return mount(r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a));
  };
  function patch(left: number, right: number, south: number, north: number, r: number, color: string) {
    m.face([map(left, south, r), map(right, south, r), map(right, north, r), map(left, north, r)], color);
  }
  const r = 1.175;
  for (let lat = -90; lat < 90; lat += 7.5) {
    const d = Math.abs(lat + 3.75);
    const blue = lat < -67 ? '#CEF2FC' : d > 60 ? '#52BFE7' : d > 30 ? '#248BDA' : '#166BC4';
    for (let lon = -180; lon < 180; lon += 7.5) {
      patch(lon, lon + 7.5, lat, lat + 7.5, r, blue);
      if (lon % 30 === 0) patch(lon, lon + .55, lat, lat + 7.5, r + .004, '#56C5F1');
      if (lat % 30 === 0) patch(lon, lon + 7.5, lat, lat + .48, r + .004, '#56C5F1');
    }
  }

  // Cut the coastlines into strips at every vertex. Intersect the edges
  // with each strip and join them in pairs to follow the curve of the globe.
  for (const shape of land) {
    const levels = [...new Set(shape.map(p => p[1]))].sort((a, b) => a - b);
    const edges = shape.map((p, i) => {
      const q = shape[(i + 1) % shape.length];
      const lonAt = (y: number) => p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]);
      return { low: Math.min(p[1], q[1]), high: Math.max(p[1], q[1]), lonAt };
    });
    for (let i = 1; i < levels.length; i++) {
      const lo = levels[i - 1], hi = levels[i], mid = (lo + hi) / 2;
      const cuts = edges.filter(e => e.low < mid && mid < e.high)
        .sort((a, b) => a.lonAt(mid) - b.lonAt(mid));
      for (let k = 0; k < cuts.length; k += 2) {
        const left = cuts[k].lonAt, right = cuts[k + 1].lonAt;
        const width = Math.max(right(lo) - left(lo), right(hi) - left(hi));
        const steps = Math.max(1, Math.ceil(width / 7));
        const vertex = (n: number, y: number) => map(left(y) + (right(y) - left(y)) * n / steps, y, 1.198);
        for (let j = 0; j < steps; j++) {
          const lon = left(mid) + (right(mid) - left(mid)) * (j + .5) / steps;
          const dry = (mid > 15 && mid < 32 && lon > -18 && lon < 63)
            || (mid < -20 && lon > 115 && lon < 145);
          const color = mid > 67 ? '#AFDC93' : dry ? '#E7BB53' : mid > 42 ? '#7ACB60'
            : Math.abs(mid) < 12 ? '#19AA78' : '#58BF56';
          m.face([vertex(j, lo), vertex(j + 1, lo), vertex(j + 1, hi), vertex(j, hi)], color);
        }
      }
    }
  }

  // Turned wooden base, gold rings and a half meridian supporting the poles.
  m.frustum(0, .065, 0, .72, .71, .13, 32, '#76452E');
  m.frustum(0, .143, 0, .72, .68, .045, 32, '#FFBD44');
  m.frustum(0, .205, 0, .67, .4, .08, 32, '#9F5026');
  m.frustum(0, .25, 0, .4, .29, .06, 32, '#FFE292');
  m.frustum(0, .35, 0, .22, .15, .2, 24, '#BA7322');
  const arc = (a: number) => mount(-1.315 * Math.cos(a), 1.315 * Math.sin(a));
  for (let i = -18; i < 18; i++) {
    m.rod(arc(i * 5 * deg), arc((i + 1) * 5 * deg), .052, '#FBB642', 8);
    if (i % 3 === 0) {
      const [x,y] = arc(i * 5 * deg);
      m.ball(x, y, .046, .025, '#FFF5BF', 6);
    }
  }
  m.rod(mount(0, -1.39), mount(0, 1.39), .048, '#A56623');
  for (const sign of [-1, 1]) m.ball(...mount(0, sign * 1.325), .082, '#FFD770', 10);
}

export function buildTree(m: Model) {
  // Tapered trunk and limbs. The cross sections follow the bend of each fork.
  const limb = (path: [number, number, number, number][]) => {
    let prev: Point[] = [];
    for (const [x, y, z, r] of path) {
      const points: Point[] = Array.from({length: 9}, (_, i) => [
        x + r * Math.cos(i * tau / 9), y, z + r * Math.sin(i * tau / 9),
      ]);
      if (prev.length) for (let i = 0; i < 9; i++) {
        const j = (i + 1) % 9;
        m.face([prev[i], prev[j], points[j], points[i]], i % 3 ? '#AA582B' : '#814222');
      }
      prev = points;
    }
  };
  m.frustum(0, .055, 0, 1.04, 1.02, .11, 28, '#694732');
  m.frustum(0, .115, 0, 1.045, .985, .09, 28, '#56A844');
  m.frustum(0, .16, 0, .985, .65, .08, 28, '#99CF4A');
  limb([[0,.18,0,.39],[-.04,.44,0,.235],[.015,.83,0,.18],[-.04,1.2,0,.16],
    [.09,1.6,-.04,.12],[-.05,2.08,0,.08],[.02,2.74,.05,.035]]);
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7, x = Math.cos(a), z = Math.sin(a);
    limb([[x*.65,.15,z*.65,.125],[x*.32,.265,z*.32,.115],[x*.12,.48,z*.12,.07]]);
  }
  // A lobed crown of distinct, overlapping boughs with sunlit outer leaves.
  function foliage(x: number, y: number, z: number, r: number, tint: string, seed: number) {
    const start = m.faces.length;
    m.ball(0, 0, 0, r, tint, 10);
    for (let i = start; i < m.faces.length; i++) {
      m.faces[i].points = m.faces[i].points.map(([u,v,w]) => {
        const f = 1 + .092 * Math.sin(9*u + 6*v - 8*w + seed);
        return [x + u*f, y + v*f*.88, z + w*f];
      });
    }
  }
  const leaves = ['#21A656','#70C83D','#169663','#9BCD36','#42B953'];
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 + .19, x = Math.cos(a), z = Math.sin(a);
    const y = 1.72 + .18 * Math.sin(i * 2.8), r = .93 - .21 * Math.abs(z);
    limb([[0,.77 + (i%3)*.135,0,.115],[x*.49,1.22 + .1*(i%2),z*.45,.087],
      [x*r,y,z*r,.038]]);
    limb([[x*.45,1.22,z*.43,.066],[x*.52-z*.23,1.68,z*.5+x*.22,.037],
      [x*.62-z*.29,2.15,z*.61+x*.24,.02]]);
    foliage(x*r, y, z*r, .46, leaves[i%5], i);
    foliage(x*.59 - z*.2, y+.52, z*.59 + x*.2, .53, leaves[(i+1)%5], i+.8);
    // Pairs of fruit nestled into the lower edge of each cluster.
    m.ball(x*(r+.33),y-.21,z*(r+.33),.093,'#FF602C');
    m.ball(x*(r+.275)-z*.155,y-.25,z*(r+.275)+x*.155,.077,'#FFB627');
  }
  foliage(-.11,2.62,0,.54,'#94D743',2);
  foliage(.36,2.52,.19,.4,'#5DBC35',5);
  foliage(-.57,2.45,-.14,.35,'#71CF40',8);
  // Small wildflowers in the grass around the roots.
  for (let i=0; i<9; i++) {
    const a = (i+.3)*tau/9, x = .845*Math.cos(a), z = .845*Math.sin(a);
    const h = .29 + .07 * Math.sin(i*1.91);
    m.rod([x,.14,z],[x,h,z],.019,'#1F7E49',5);
    for (let j=0; j<5; j++) {
      const b = j*tau/5;
      m.ball(x+.066*Math.cos(b),h+.03*Math.sin(b),z+.05*Math.sin(b),.05,
        i%2 ? '#FFF8D6' : '#FF647A',5);
    }
    m.ball(x,h+.031,z,.05,'#FFC633',6);
  }
}
