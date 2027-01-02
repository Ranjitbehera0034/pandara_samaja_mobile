import { Model, type Point, tau } from './model';

const gold = '#FFB333';
const pale = '#FFE786';
const copper = '#C5531C';

// Folded lanceolate leaf or filled kernel. A ridge runs along each face.
function blade(m: Model, root: Point, tip: Point, width: number, color: string) {
  const dx = tip[0] - root[0], dy = tip[1] - root[1];
  const scale = width / Math.hypot(dx, dy);
  const x = root[0] + dx * 0.47, y = root[1] + dy * 0.47;
  const z = root[2] + (tip[2] - root[2]) * 0.47;
  const left: Point = [x - dy * scale, y + dx * scale, z];
  const right: Point = [x + dy * scale, y - dx * scale, z];
  for (const sign of [-1, 1]) {
    const ridge: Point = [x, y, z + width * 0.7 * sign];
    m.face([root, left, ridge], color);
    m.face([ridge, left, tip], color);
    m.face([ridge, right, tip], color);
    m.face([root, right, ridge], color);
  }
}

function stalk(m: Model, x: number, y: number, z: number) {
  const angle = Math.atan2(x, y - 1.3);
  const s = Math.sin(angle), c = Math.cos(angle);
  // The tips fan out from the centre of the pot.
  function at(distance: number, across: number): Point {
    return [x - s * distance + c * across, y - c * distance - s * across, z];
  }
  m.rod([0, 1.32, z], at(0.09, 0), 0.029, '#DE8A1B', 6);
  for (let i = 0; i < 4; i++) {
    for (const sign of [-1, 1]) {
      const start = 0.34 + i * 0.151;
      const color = sign > 0 ? '#FFB928' : '#FFDA57';
      blade(m, at(start, 0), at(start - 0.167, sign * 0.164), 0.073, color);
    }
  }
  blade(m, at(0.25, 0), at(0, 0), 0.076, pale);
}

export function buildHarvest(m: Model) {
  // Thrown terracotta vessel with turned brass rims and an enamel belt.
  const bands: [number, number, number, number, string][] = [
    [0, 0.08, 0.51, 0.57, copper],
    [0.08, 0.14, 0.57, 0.57, gold],
    [0.14, 0.35, 0.49, 0.79, '#C03727'],
    [0.35, 0.56, 0.79, 0.92, '#F65B27'],
    [0.56, 0.62, 0.92, 0.94, pale],
    [0.62, 0.93, 0.94, 0.94, '#087573'],
    [0.93, 0.99, 0.94, 0.92, pale],
    [0.99, 1.17, 0.92, 0.77, '#F65B27'],
    [1.17, 1.29, 0.77, 0.58, '#CB3925'],
    [1.29, 1.37, 0.58, 0.56, '#9D2633'],
    [1.37, 1.42, 0.56, 0.67, copper],
    [1.42, 1.5, 0.67, 0.67, gold],
    [1.5, 1.53, 0.67, 0.61, pale],
  ];
  for (const [bottom, top, r, t, color] of bands) {
    m.frustum(0, (bottom + top) / 2, 0, r, t, top - bottom, 24, color);
  }
  for (let i = 0; i < 12; i++) {
    const rim = (offset: number, y: number, r = 0.951): Point => {
      const a = (i + offset) * tau / 12;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    const left = rim(-0.38, 0.775), right = rim(0.38, 0.775);
    const top = rim(0, 0.91), bottom = rim(0, 0.64);
    const raised = rim(0, 0.775, 0.987);
    m.face([left, raised, top], pale);
    m.face([right, raised, top], gold);
    m.face([left, raised, bottom], gold);
    m.face([right, raised, bottom], '#EA8924');
  }
  for (const side of [-1, 1]) {
    blade(m, [0, 1.42, -0.2], [side * 1.36, 2.03, -0.1], 0.188, '#328F52');
    blade(m, [0, 1.42, -0.1], [side * 0.42, 2.86, -0.13], 0.14, '#6BB944');
    stalk(m, side * 1.25, 2.39, -0.12);
    stalk(m, side * 0.71, 2.94, 0.04);
    blade(m, [0, 1.43, 0.26], [side * 1.12, 1.83, 0.43], 0.136, '#84C63A');
    blade(m, [0, 1.44, 0.36], [side * 0.49, 2.12, 0.39], 0.128, '#53AB42');
  }
  stalk(m, 0, 3.12, 0.16);
}

// Layered star with a deep bevel and a faceted front.
function jewel(m: Model, center: Point, radius: number, points: number, tilt: number) {
  const [x, y, z] = center;
  function vertex(i: number, scale: number, depth: number): Point {
    const a = tilt + i * tau / (2 * points);
    const r = radius * scale * (i % 2 ? 0.48 : 1);
    return [x + r * Math.sin(a), y + r * Math.cos(a), z + depth * radius];
  }
  for (let i = 0; i < points * 2; i++) {
    const a = vertex(i, 1, 0.064), b = vertex(i + 1, 1, 0.064);
    const c = vertex(i, 0.88, 0.148), d = vertex(i + 1, 0.88, 0.148);
    const back = vertex(i, 0.98, -0.15), next = vertex(i + 1, 0.98, -0.15);
    m.face([a, b, next, back], '#F47B1E');
    m.face([a, b, d, c], i % 2 ? '#FFF3A1' : '#FFD94F');
    m.face([c, d, [x, y, z + radius * 0.42]], i % 2 ? '#FFD333' : '#FFA323');
    m.face([back, next, [x, y, z - radius * 0.2]], copper);
  }
}

export function buildStar(m: Model) {
  // Three enamel ribbons follow a gently twisted arc from the plinth.
  const point = (i: number, shift: number, depth: number): Point => {
    const t = i / 28, angle = Math.PI * t;
    const r = 1.04 + shift * (0.38 + 0.62 * t);
    return [0.09 - Math.sin(angle) * r, (1 - Math.cos(angle)) * (1.04 + shift * 0.5),
      0.16 * Math.cos(angle) + depth];
  };
  const strips: [number, number, string][] = [
    [-0.359, -0.305, gold], [-0.305, -0.12, '#16D5C7'],
    [-0.12, -0.087, pale], [-0.087, 0.087, '#F074FA'],
    [0.087, 0.12, pale], [0.12, 0.305, '#FF4167'], [0.305, 0.359, gold],
  ];
  for (let i = 0; i < 28; i++) {
    for (const [lo, hi, color] of strips) {
      m.face([point(i, lo, 0), point(i, hi, 0), point(i + 1, hi, 0), point(i + 1, lo, 0)], color);
    }
    for (const edge of [-0.359, 0.359]) {
      m.face([point(i, edge, 0), point(i, edge, -0.15),
        point(i + 1, edge, -0.15), point(i + 1, edge, 0)], copper);
    }
  }
  m.frustum(0, 0.045, 0, 0.54, 0.48, 0.09, 24, gold);
  m.frustum(0, 0.12, 0, 0.48, 0.44, 0.06, 24, gold);
  jewel(m, [0.305, 2.075, 0.05], 1.065, 5, 0.24);
  jewel(m, [-0.95, 2.64, 0.06], 0.269, 4, 0);
  jewel(m, [0.934, 0.69, 0.18], 0.31, 4, -0.15);
  jewel(m, [-0.19, 0.999, 0.09], 0.172, 4, 0.14);
}
