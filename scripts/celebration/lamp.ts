import type { Model, Point } from './model';

const TAU = 2 * Math.PI;

// The flared lip rises at each end of the clay bowl. Consecutive rings share
// their vertices, including the two edges of the hand-painted diamond band.
export function buildLamp(m: Model) {
  const sides = 14;
  const ring = (radius: number, y: number, lift = 0): Point[] =>
    Array.from({ length: sides }, (_, i) => {
      const a = i * TAU / sides;
      const x = Math.cos(a);
      return [radius * x, y + lift * x ** 6, radius * .76 * Math.sin(a)];
    });
  let last = ring(.38, 0);
  m.face(last, '#742520');
  function band(radius: number, y: number, color: string, lift = 0) {
    const next = ring(radius, y, lift);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      m.face([last[i], last[j], next[j], next[i]], color);
    }
    last = next;
  }

  band(.55, .04, '#B34A19');
  band(.56, .115, '#FEBA46');
  band(.43, .16, '#FFD374');
  band(.44, .22, '#AE3027');
  band(.58, .265, '#F47721');
  band(.75, .33, '#C3371D');
  band(.845, .405, '#F56720');
  band(.87, .45, '#FFD35E');

  // Recessed enamel in gold bezels. Tile the clay around the raised gems
  // instead of painting coplanar layers that can flicker as the lamp turns.
  const shoulder = ring(1.23, .875, .1);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const a = (i + .5) * TAU / sides;
    const panel: Point[] = [last[i], last[j], shoulder[j], shoulder[i]];
    function relief(u: number, v: number, depth: number): Point {
      const p: Point = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const low = (1 - u) * panel[0][k] + u * panel[1][k];
        const high = (1 - u) * panel[3][k] + u * panel[2][k];
        p[k] = low * (1 - v) + high * v;
      }
      return [p[0] + depth * Math.cos(a), p[1], p[2] + depth * Math.sin(a)];
    }
    const outer = [relief(.5, .04, 0), relief(.91, .46, 0), relief(.5, .97, 0), relief(.09, .46, 0)];
    const inset = [relief(.5, .25, .055), relief(.72, .46, .055), relief(.5, .75, .055), relief(.28, .46, .055)];
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      m.face([panel[k], panel[n], outer[k]], '#D7411D');
      m.face([outer[k], panel[n], outer[n]], '#DC4421');
      m.face([outer[k], outer[n], inset[n], inset[k]], k === 1 || k === 2 ? '#FFDD75' : '#F8A52B');
    }
    m.face([inset[0], inset[1], inset[2]], i % 2 ? '#10675F' : '#AD1741');
    m.face([inset[2], inset[3], inset[0]], i % 2 ? '#2EDAC0' : '#FF6B64');
  }
  last = shoulder;
  band(1.29, .93, '#F9AA37', .12);
  band(1.31, .99, '#A82B20', .12);
  band(1.42, 1.025, '#F18C22', .13);
  band(1.43, 1.095, '#FFCE4E', .13);
  band(1.32, 1.12, '#FFE59A', .105);
  band(1.21, 1.04, '#BD4A19');
  band(.59, 1.04, '#8E331F');
  m.face(last, '#F7871C');
  m.rod([0, 1.04, 0], [0, 1.27, 0], .058, '#50202A', 8);

  // Offset elliptical rings model the curl of the flame and its ivory core.
  // The renderer lights the flame separately above the wick.
  function flame(steps: number, profile: [number, number, number, number, string][]) {
    let prev: Point[] = [];
    for (const [y, x, z, r, color] of profile) {
      const row: Point[] = Array.from({ length: steps }, (_, i) => {
        const a = i * TAU / steps;
        return [x + r * Math.cos(a), y, z + r * .78 * Math.sin(a)];
      });
      if (prev.length) {
        for (let i = 0; i < steps; i++) {
          const j = (i + 1) % steps;
          m.face(r === 0 ? [prev[i], prev[j], row[i]] : [prev[i], prev[j], row[j], row[i]], color);
        }
      }
      prev = row;
    }
  }
  flame(12, [
    [1.24, 0, 0, .06, '#FF7223'],
    [1.31, -.015, 0, .25, '#FF6D21'],
    [1.5, .018, 0, .41, '#FF8D20'],
    [1.74, .045, 0, .45, '#FFAC25'],
    [1.96, .045, 0, .405, '#FFBE27'],
    [2.22, .015, 0, .30, '#FFCB30'],
    [2.46, -.055, 0, .22, '#FFD543'],
    [2.68, -.115, 0, .15, '#FFE368'],
    [2.88, -.102, 0, .08, '#FFE989'],
    [3.18, .075, 0, 0, '#FFF3A3'],
  ]);
  flame(8, [
    [1.36, 0, .18, .025, '#FFE849'],
    [1.48, 0, .255, .18, '#FFE849'],
    [1.66, .02, .27, .24, '#FFF69C'],
    [1.86, .05, .27, .185, '#FFFDD4'],
    [2.06, .055, .26, .115, '#FFFDE0'],
    [2.26, -.015, .218, .06, '#FFFDE0'],
    [2.47, -.115, .18, 0, '#FFF7BC'],
  ]);
}
