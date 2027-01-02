import type { Model, Point } from './model';

const gold = '#FFBB36';
const bright = '#FFE495';
const copper = '#B45518';
const jade = '#00857F';
const turn = 2 * Math.PI;

// A pointed, raised star with a folded ridge down the middle of each ray.
function star(m: Model, x: number, y: number, z: number, radius: number, rays = 5) {
  function point(i: number): Point {
    const a = i * turn / (2 * rays);
    const r = radius * (i % 2 ? .43 : 1);
    return [x + r * Math.sin(a), y + r * Math.cos(a), z];
  }
  for (let i = 0; i < rays * 2; i++) {
    m.face([point(i), point(i + 1), [x, y, z + .35 * radius]], i % 2 ? bright : gold);
    m.face([point(i), point(i + 1), [x, y, z - .27 * radius]], copper);
  }
}

function foot(m: Model, height: number) {
  m.frustum(0, .055, 0, .69, .61, .11, 20, gold);
  m.frustum(0, .16, 0, .59, .31, .1, 20, jade);
  m.frustum(0, .23, 0, .36, .31, .04, 20, bright);
  m.frustum(0, (height + .25) / 2, 0, .18, .108, height - .25, 12, gold);
}

export function buildGift(m: Model) {
  // A ribbon that wraps all the way around the stacked box and its lid.
  function parcel(y: number, w: number, h: number, d: number, color: string) {
    m.box(0, y, 0, w, h, d, color);
    for (const side of [-1, 1]) {
      m.box(0, y, side * (d / 2 + .009), .40, h, .02, gold);
      m.box(side * (w / 2 + .009), y, 0, .02, h, .40, gold);
      for (const stripe of [-.15, .15]) {
        m.box(stripe, y, side * (d / 2 + .022), .032, h, .008, bright);
        m.box(side * (w / 2 + .022), y, stripe, .008, h, .032, bright);
      }
    }
  }
  parcel(.825, 2.03, 1.65, 1.72, '#086A80');
  parcel(1.83, 2.20, .42, 1.90, '#06A89D');
  m.box(0, 2.044, 0, .40, .018, 1.94, gold);
  m.box(0, 2.049, 0, 2.22, .02, .40, gold);
  m.box(0, .075, 0, 2.05, .055, 1.75, jade);
  m.box(0, 1.57, 0, 2.05, .088, 1.75, '#123F53');
  for (const sign of [-1, 1]) {
    for (const y of [.45, 1.20]) star(m, sign * .67, y, .865, .139, 4);
    star(m, sign * .49, .83, .865, .086, 4);
    // Looped satin bow. The increasingly deep far bend gives a hollow curl.
    const loop: [number, number, number][] = [
      [.03, 2.2, .16], [.34, 2.65, .215], [.67, 2.97, .25], [.9, 3.02, .25],
      [1.08, 2.90, .26], [1.15, 2.67, .26], [1.07, 2.4, .26],
      [.81, 2.25, .25], [.46, 2.18, .22], [.1, 2.19, .18],
    ];
    function edge(i: number, front: number, inset = 0): Point {
      const [x, y, depth] = loop[i];
      return [sign * (x + (.65 - x) * inset), y + (2.52 - y) * inset,
        front * depth - .10 * x];
    }
    const satin = ['#D91C49', '#FF3456', '#FF7280', '#FF5264', '#E32B45',
      '#CA1941', '#B41039', '#F53555', '#FF455B'];
    for (let i = 0; i < loop.length - 1; i++) {
      m.face([edge(i, 1), edge(i, -1), edge(i + 1, -1), edge(i + 1, 1)], satin[i]);
      m.face([edge(i, 1, .14), edge(i, -1, .14), edge(i + 1, -1, .14),
        edge(i + 1, 1, .14)], '#9E1138');
      for (const side of [-1, 1]) {
        m.face([edge(i, side), edge(i + 1, side), edge(i + 1, side, .14),
          edge(i, side, .14)], i % 3 ? '#FF5964' : '#FF858D');
      }
    }
    const a: Point = [sign * .12, 2.22, .22];
    const b: Point = [sign * .42, 2.08, .51];
    const c: Point = [sign * .70, 2.07, .40];
    const d: Point = [sign * .70, 2.07, .98];
    const e: Point = [sign * .98, 2.07, .98];
    m.face([a, b, c], '#EE1B45');
    m.face([b, c, e, d], '#FF3F62');
    m.face([d, e, [sign * .91, 1.75, .995], [sign * .75, 1.85, .995]], '#E51643');
  }
  m.box(0, 2.27, .01, .46, .42, .55, '#EA194A');
  m.box(0, 2.27, .01, .24, .44, .57, gold);
  star(m, 0, 2.26, .297, .145, 4);
}

export function buildBook(m: Model) {
  foot(m, .86);
  m.box(0, .62, .08, 2.53, .19, .65, '#6D2339');
  m.box(0, .55, .08, 2.56, .058, .67, gold);
  // The pages curve away from the spine. Set the lines and bookmark in the
  // same coordinates as the paper, so the ink stays on the page in profile.
  for (const side of [-1, 1]) {
    const at = (u: number, v: number, lift = 0): Point => [
      side * (u * 1.31 + .015), .66 + v * 2.15 + .14 * u,
      .30 - .56 * v + .21 * Math.sin(u * Math.PI) + .061 * u + lift,
    ];
    function patch(left: number, right: number, low: number, high: number, z: number, color: string) {
      const breaks = [left, ...[.25, .5, .75].filter(i => i > left && i < right), right];
      for (let i = 1; i < breaks.length; i++) {
        const a = breaks[i - 1], b = breaks[i];
        m.face([at(a, low, z), at(b, low, z), at(b, high, z), at(a, high, z)], color);
      }
    }
    function edge(a: number, b: number, v: number, old: number, z: number, color: string) {
      m.face([at(a, v, old), at(b, v, old), at(b, v, z), at(a, v, z)], color);
    }
    function layer(u: number, lo: number, hi: number, z: number, depth: number,
        paper: string, trim: string) {
      patch(0, u, lo, hi, z, paper);
      patch(0, u, lo, hi, z - depth, trim);
      const breaks = [0, .25, .50, .75, u];
      for (let i = 1; i < breaks.length; i++) {
        for (const v of [lo, hi]) edge(breaks[i - 1], breaks[i], v, z - depth, z, trim);
      }
      for (const x of [0, u]) {
        m.face([at(x, lo, z), at(x, hi, z), at(x, hi, z - depth), at(x, lo, z - depth)], trim);
      }
    }
    layer(1.09, -.045, 1.045, -.185, .118, '#AE1C43', '#841035');
    layer(1.045, -.021, 1.021, -.162, .023, gold, copper);
    layer(1, 0, 1, 0, .162, '#FFF2D5', '#DEAC69');
    for (let i = 0; i < 6; i++) {
      patch(.16, i === 5 ? .63 : .84, .185 + i * .08, .205 + i * .08, .009, '#935E4B');
    }
    patch(.28, .72, .69, .712, .01, '#CE421A');
    const [x, y, z] = at(.5, .832, .017);
    star(m, x, y, z, .139, 4);
    if (side > 0) {
      patch(.035, .15, -.15, 1.003, .028, '#00A495');
      const left = at(.035, -.15, .028), right = at(.15, -.15, .028);
      m.face([left, right, at(.15, -.20, .028)], '#068379');
    }
  }
  m.rod([0, .60, .28], [0, 2.83, -.29], .036, copper);
}

export function buildMoon(m: Model) {
  foot(m, .56);
  // Follow two circular arcs that share endpoints, then bevel both edges.
  const outer = 1.35, dx = .85, start = .96;
  const tipX = outer * Math.cos(start), tipY = outer * Math.sin(start);
  const inner = Math.hypot(tipX - dx, tipY);
  const innerStart = Math.atan2(tipY, tipX - dx);
  const count = 24;
  function point(i: number, u: number, z: number): Point {
    const angle = start + (turn - 2 * start) * i / count;
    const a = innerStart + (turn - 2 * innerStart) * i / count;
    return [
      -.01 + (1 - u) * outer * Math.cos(angle) + u * (dx + inner * Math.cos(a)),
      1.73 + (1 - u) * outer * Math.sin(angle) + u * inner * Math.sin(a),
      z * Math.min(1, i / 3, (count - i) / 3),
    ];
  }
  const profile = [[0, -.12], [0, .12], [.16, .235], [.83, .235],
    [1, .12], [1, -.12], [.83, -.235], [.16, -.235], [0, -.12]];
  const shades = ['#EB8E1D', '#FFCC4B', '#FFB11E', '#FFF19B', copper, gold, '#F19117', gold];
  for (let i = 0; i < count; i++) {
    const p = (index: number, j: number) => point(index, profile[j][0], profile[j][1]);
    for (let j = 0; j < profile.length - 1; j++) {
      const band = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
      if (i === 0) band.pop();
      if (i === count - 1) band.splice(2, 1);
      m.face(band, shades[j]);
    }
  }
  for (const i of [8, 12, 16]) {
    const [x, y, z] = point(i, .5, .236);
    star(m, x, y, z, i === 12 ? .21 : .125, 4);
  }
  // A chain suspended from the upper horn carries a glowing glass fanous.
  const x = .58;
  m.rod([x, 2.04, 0], [x, 2.86, 0], .023, gold);
  star(m, x, 2.45, .04, .335);
  m.frustum(x, 2.04, 0, .10, .048, .16, 8, bright);
  m.frustum(x, 1.85, 0, .44, .105, .22, 8, jade);
  m.frustum(x, 1.705, 0, .465, .465, .075, 8, gold);
  m.frustum(x, 1.39, 0, .275, .34, .57, 8, '#FFDF74');
  for (let i = 0; i < 8; i++) {
    const a = turn * i / 8;
    m.rod([x + .29 * Math.cos(a), 1.10, .29 * Math.sin(a)],
      [x + .36 * Math.cos(a), 1.68, .36 * Math.sin(a)], .023, '#087172', 5);
  }
  m.frustum(x, 1.075, 0, .39, .39, .08, 8, gold);
  m.frustum(x, .962, 0, .09, .38, .15, 8, jade);
  m.frustum(x, .82, 0, .019, .088, .134, 8, bright);
}

export function buildHeart(m: Model) {
  foot(m, .84);
  m.frustum(0, .62, 0, .26, .13, .13, 12, bright);
  m.frustum(0, .76, 0, .13, .29, .15, 12, gold);
  // Raised gold leaves on both sides of the stem.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const root: Point = [.08 * s, .63, .015];
      const tip: Point = [s * (1.06 + .19 * i), .70 + i * .39, -.105];
      const top: Point = [.74 * s, .85 + i * .24, -.08];
      const low: Point = [.74 * s, .45 + i * .22, -.08];
      const ridge: Point = [.77 * s, .62 + i * .22, .12];
      m.face([root, top, ridge], bright);
      m.face([top, tip, ridge], gold);
      m.face([tip, low, ridge], '#F89A23');
      m.face([low, root, ridge], copper);
    }
  }
  // A brilliant cut, with sloping girdle facets around the ruby's table.
  const contour = [[0, 2.54], [.23, 2.86], [.58, 3.03], [.92, 2.97],
    [1.19, 2.74], [1.29, 2.42], [1.22, 2.05], [.98, 1.72], [0, .65]];
  for (const s of [-1, 1]) {
    const point = (i: number, scale: number, z: number): Point => {
      const [x, y] = contour[i];
      return [s * scale * x, 2.04 + (y - 2.04) * scale, z];
    };
    const scarlet = ['#F43254', '#FF5775', '#FF8295', '#FF4863', '#F7285C',
      '#CC094C', '#920D3B', '#C90749'];
    for (let i = 0; i < contour.length - 1; i++) {
      const a = point(i, 1, .095), b = point(i + 1, 1, .095);
      const c = point(i, .68, .49), d = point(i + 1, .68, .49);
      const e = point(i, 1, -.095), f = point(i + 1, 1, -.095);
      m.face([a, b, f, e], i % 2 ? '#AF0B34' : '#900531');
      m.face([e, f, [0, 2.04, -.51]], '#B71943');
      m.face([a, b, c], scarlet[i]);
      m.face([b, d, c], i % 2 ? '#FC2851' : '#D51050');
      m.face([c, d, [0, 2.04, .61]], i < 3 ? '#FF355C' : '#EC1140');
    }
  }
  star(m, -.57, 2.49, .56, .214, 4);
  star(m, -.30, 2.29, .59, .09, 4);
}
