/* Small maths helpers for the Earth: directions, distances and smooth curves. */

export type Vec3 = [number, number, number];
export type Place = [lon: number, lat: number];

export const RAD = Math.PI / 180;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (u: number) => u * u * (3 - 2 * u);
/** Goes smoothly from 0 to 1 as v goes from a to b. */
export const step = (a: number, b: number, v: number) => ease(clamp((v - a) / (b - a)));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** Latitude on the flat map the pictures use. */
export const mapY = (lat: number) =>
  (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

export const toVec = ([lon, lat]: Place): Vec3 => [
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
];

export const dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const degreesApart = (p: Vec3, q: Vec3) => Math.acos(clamp(dot(p, q), -1, 1)) / RAD;

/** A smooth curve through points that never overshoots them. */
export function curve(P: number[], V: number[], p: number): number {
  const n = P.length;
  if (p <= P[0]) return V[0];
  if (p >= P[n - 1]) return V[n - 1];
  const d: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (P[i + 1] - P[i]);
  for (let i = 0; i < n; i++) {
    m[i] = !i || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  }
  let i = 0;
  while (p > P[i + 1]) i++;
  const h = P[i + 1] - P[i];
  const u = (p - P[i]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * V[i] +
    (u3 - 2 * u2 + u) * h * m[i] +
    (3 * u2 - 2 * u3) * V[i + 1] +
    (u3 - u2) * h * m[i + 1]
  );
}
