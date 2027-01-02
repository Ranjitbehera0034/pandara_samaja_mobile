import type { Model } from './model';

type Point = [number, number, number];
const gold = '#FFBF38';
const lightGold = '#FFE593';
const lacquer = '#B8262B';
const wood = '#632238';
const peacock = '#087075';
const turn = 2 * Math.PI;

// Carved wheel with a bronze tyre, alternating spoke inlays and a raised hub.
function wheel(m: Model, x: number, side: number) {
  function point(i: number, radius: number, depth: number): Point {
    const a = turn * i / 12;
    return [x + radius * Math.cos(a), 0.29 + radius * Math.sin(a), side * depth];
  }
  const hub: Point[] = [];
  const back: Point[] = [];
  for (let i = 0; i < 12; i++) {
    const edge = point(i, 0.29, 0.83);
    const next = point(i + 1, 0.29, 0.83);
    const inner = point(i, 0.225, 0.855);
    const innerNext = point(i + 1, 0.225, 0.855);
    const axle = point(i, 0.08, 0.89);
    const rear = point(i, 0.29, 0.66);
    m.face([edge, next, point(i + 1, 0.29, 0.66), rear], wood);
    m.face([edge, next, innerNext, inner], '#EE8224');
    m.face([inner, innerNext, point(i + 1, 0.08, 0.89), axle], i % 2 ? gold : lacquer);
    hub.push(axle);
    back.push(rear);
  }
  m.face(hub, lightGold);
  m.face(back, wood);
}

// Small embossed flower on each of the recessed turquoise panels.
function rosette(m: Model, side: number) {
  const a = side * Math.PI / 2;
  function point(i: number, radius: number, depth: number): Point {
    const petal = turn * i / 8;
    const x = radius * Math.cos(petal);
    return [
      x * Math.cos(a) + depth * Math.sin(a),
      1.095 + radius * Math.sin(petal),
      depth * Math.cos(a) - x * Math.sin(a),
    ];
  }
  const center: Point[] = [];
  for (let i = 0; i < 8; i++) {
    const base = point(i, 0.065, 0.561);
    m.face([base, point(i - 0.5, 0.12, 0.55), point(i, 0.235, 0.527),
      point(i + 0.5, 0.12, 0.55)], i % 2 ? gold : lightGold);
    center.push(base);
  }
  m.face(center, '#FF6230');
}

function canopy(m: Model) {
  // A single continuous surface keeps the gold binding and cloth seams
  // flush when the viewer turns the chariot.
  const profile = [
    [1.45, 1.09], [1.53, 1.09], [1.72, 0.92], [1.78, 0.92],
    [2.14, 0.75], [2.47, 0.54], [2.76, 0.19],
  ];
  const cloth = ['#F43C2F', '#CF1934', '#FFAE1E', '#FFD655'];
  const point = (i: number, y: number, radius: number): Point => {
    const a = (i - 1) * turn / 16;
    return [radius * Math.cos(a), y, radius * Math.sin(a)];
  };
  const underside: Point[] = [];
  for (let i = 0; i < 16; i++) {
    const seam = profile.map(([y, radius]) => point(i, y, radius));
    const next = profile.map(([y, radius]) => point(i + 1, y, radius));
    for (let k = 0; k < seam.length - 1; k++) {
      m.face([seam[k], seam[k + 1], next[k + 1], next[k]],
        k === 0 ? lacquer : k === 2 ? lightGold : cloth[i % 4]);
    }
    m.face([seam[0], next[0], point(i + 0.5, 1.32, 1.069)], i % 2 ? gold : lightGold);
    underside.push(seam[0]);
  }
  m.face(underside, wood);
}

export function buildChariot(m: Model) {
  m.box(0, 0.4, 0, 1.72, 0.31, 1.32, wood);
  for (const side of [-1, 1]) {
    for (const x of [-0.63, 0, 0.63]) wheel(m, x, side);
  }
  m.box(0, 0.605, 0, 2.04, 0.07, 1.81, gold);
  m.box(0, 0.689, 0, 1.95, 0.1, 1.72, lacquer);
  m.box(0, 0.77, 0, 2.02, 0.07, 1.79, lightGold);
  m.box(0, 1.13, 0, 1.03, 0.66, 1.03, peacock);
  for (let side = 0; side < 4; side++) rosette(m, side);
  for (const x of [-0.635, 0.635]) {
    for (const z of [-0.635, 0.635]) {
      m.box(x, 1.125, z, 0.115, 0.65, 0.115, lacquer);
      for (const y of [0.867, 1.37]) m.box(x, y, z, 0.176, 0.13, 0.176, gold);
    }
  }
  canopy(m);
  m.frustum(0, 2.79, 0, 0.22, 0.18, 0.08, 10, gold);
  m.frustum(0, 2.865, 0, 0.11, 0.145, 0.07, 10, '#F08721');
  m.frustum(0, 2.96, 0, 0.145, 0.034, 0.12, 10, lightGold);
  m.rod([0, 2.98, 0], [0, 3.35, 0], 0.027, gold, 6);

  // Folded pennant, with each fold angled to catch the light separately.
  const a: Point = [0.25, 3.35, 0.09];
  const b: Point = [0.25, 3.15, 0.09];
  const c: Point = [0.48, 3.27, -0.03];
  const d: Point = [0.48, 3.12, -0.03];
  m.face([[0, 3.33, 0], a, b, [0, 3.08, 0]], '#FF3826');
  m.face([a, c, d, b], '#EA1836');
  m.face([c, [0.83, 3.29, 0.08], d], '#FF4726');
}
