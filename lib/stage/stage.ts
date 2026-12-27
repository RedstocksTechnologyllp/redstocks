/*
  The moving Earth behind every page.
  On the home page the scroll position drives the camera, the shock and the words.
  On the other pages the Earth sits still behind the text.
*/
import { type Place, type Vec3, RAD, clamp, curve, degreesApart, ease, mapY, mix, step, toVec } from "./geo";
import { createPainter } from "./painter";

// ---------- settings to tune ----------
const CAMERA_WEIGHT = 6.5;
const HOME: Place = [71.3, 22.7];
/** One of these is the company on each visit, and again each time the visitor returns to the top. */
const COMPANIES: Place[] = [[71.3, 22.7], [75.6, 30.5], [75.2, 26.5], [76.6, 28.3], [74.3, 19], [75.9, 22.9], [78.5, 21], [78, 17.7]];
/** The shock starts at one of these, so it never belongs to one place. */
const PLACES: Place[] = [[102.5, 27], [104, 19.5], [103, 11], [95.5, 6], [90.5, 13.5]];
/** Seas and lands where the small shocks begin: lon from, lon to, lat from, lat to. */
const AROUND = [[65, 71, 9, 17], [84, 92, 10, 18], [82, 88, 4, 9], [90, 97, 23, 28]];

/** The home page is this many steps long. WINDOWS says when each scene's words are up. */
const END = 7.6;
const WINDOWS = [[-1, 0.42], [1.02, 1.42], [1.66, 2.02], [2.74, 3.42], [3.8, 4.35], [4.95, 5.57], [6.1, 6.72], [7.16, 99]];
const CALM_STOPS = [0, 1.6, 3.35, 4, 5.2, 6.4, 7.4];

const EARTH = 57.2958;
/** The factory photograph (Cinq1, Unsplash): its shape, the middle of the plant, and its horizon. */
const PHOTO = { ratio: 2400 / 1599, x: 0.5, y: 0.6, horizon: 0.217 };

type Spot = { lon: number; lat: number; v: Vec3; t: number; life: number; r: number };

type HomeParts = {
  sections: HTMLElement[];
  lit: boolean[];
  pieces: HTMLElement[][];
  reel: HTMLElement | null;
  ticks: HTMLElement[];
  gas: HTMLElement | null;
  left: HTMLElement | null;
  here: HTMLElement | null;
  away: HTMLElement | null;
  cue: HTMLElement | null;
  shown: number;
  since: number;
  settleUntil: number;
};

export type Stage = {
  /** Sits the Earth still behind a page of text, or gives it back to the scroll. */
  setReading: (on: boolean) => void;
  attachHome: (root: HTMLElement) => () => void;
  /** Scrolls the home page on to its next scene. */
  next: () => void;
  destroy: () => void;
};

/** onFirst runs when the moving Earth is on screen and can take over from the still picture. */
export function createStage(earth: HTMLCanvasElement, overlay: HTMLCanvasElement, onFirst: () => void): Stage | null {
  const ctx = overlay.getContext("2d");
  if (!ctx) return null;
  const x: CanvasRenderingContext2D = ctx;
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const painter = createPainter(earth);
  if (!painter) {
    earth.style.background = "#05080d url(/map/plant_m.webp) center/cover";
    onFirst();
  }

  let W = 1;
  let H = 1;
  let D = 1;
  let phone = false;
  let now = 0;
  let last = 0;
  let sp = 0;
  let vel = 0;
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  const weak = painter?.weak ?? false;
  let quality = weak ? 0.4 : 1;
  let lastView = "";
  let cueAt = 0;
  let cueSeen = 1;
  let stoppedAt = 0;
  let behind: number | null = null;
  let slow = 0;
  let leftTop = false;
  let reading = true;
  let born = 0;
  let nearIn = 0;
  let lightsIn = 0;
  let raf = 0;
  let home: HomeParts | null = null;

  const cam = { x: 0, y: 0, z: 1, h: 0, cp: 1, dd: 1, far: 1 };
  let photo = { w: 1, h: 1, l: 0, t: 0 };

  // ---------- where the company and the shock are ----------
  let company = COMPANIES[0];
  let source = PLACES[0];
  let companyV = toVec(company);
  let sourceV = toVec(source);
  let distance = 20;
  let turn = 0;
  let FX = HOME[0];
  let FY = mapY(HOME[1]);
  let L0 = HOME[1] * RAD;

  const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

  function pick() {
    const was = company;
    let n = 0;
    do company = any(COMPANIES);
    while (company === was && n++ < 20);
    companyV = toVec(company);
    n = 0;
    do {
      source = any(PLACES);
      sourceV = toVec(source);
      distance = degreesApart(companyV, sourceV);
    } while (distance < 15 && n++ < 40);
    const dl = (source[0] - company[0]) * RAD;
    const [a, b] = [company[1] * RAD, source[1] * RAD];
    turn =
      Math.atan2(Math.sin(dl) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(dl)) +
      0.055;
  }

  /** A point on the way from the shock's start (0) to the company (1). */
  function along(u: number): Vec3 {
    const t = distance * RAD;
    const p = Math.sin((1 - u) * t) / Math.sin(t);
    const q = Math.sin(u * t) / Math.sin(t);
    return [0, 1, 2].map((i) => sourceV[i] * p + companyV[i] * q) as Vec3;
  }

  /** A direction from the middle of the Earth, seen from under the camera and turned to its heading. */
  function local(v: Vec3): Vec3 {
    const o = FX * RAD;
    const so = Math.sin(o);
    const co = Math.cos(o);
    const sl = Math.sin(L0);
    const cl = Math.cos(L0);
    const E = -so * v[0] + co * v[1];
    const N = -sl * co * v[0] - sl * so * v[1] + cl * v[2];
    const c = Math.cos(cam.h);
    const s = Math.sin(cam.h);
    return [E * c - N * s, E * s + N * c, cl * co * v[0] + cl * so * v[1] + sl * v[2]];
  }

  /** Ground to screen. Null when the point is behind the camera. */
  function project(v: Vec3): [number, number] | null {
    const q = local(v);
    const X = q[0] * EARTH;
    const Y = q[1] * EARTH;
    const U = (q[2] - 1) * EARTH;
    const sn = Math.sqrt(1 - cam.cp * cam.cp);
    const py = Y + cam.dd * sn;
    const pz = U - cam.dd * cam.cp;
    const depth = py * sn - pz * cam.cp;
    const f = cam.z * cam.dd;
    if (depth < cam.dd * 0.04) return null;
    return [cam.x + (X * f) / depth, cam.y - ((py * cam.cp + pz * sn) * f) / depth];
  }

  // ---------- camera, set by scroll ----------
  /** Each row: step, zoom, screen x, screen y, tilt, heading. */
  function cameraKeys(): number[][] {
    const far = phone ? W / 25 : Math.max(W / 34, H / 27);
    return phone
      ? [
          [0, far, 0.34, 0.27, 0.7, 0.22],
          [1, H * 0.075, 0.52, 0.4, 1.29, turn],
          [1.75, H * 0.085, 0.5, 0.4, 1.25, turn + 0.08],
          [2.34, H * 0.26, 0.5, 0.42, 0.95, turn + 0.2],
          [4.8, H * 0.26, 0.5, 0.42, 0.95, 0.3],
          [5.45, far * 0.95, 0.34, 0.25, 0.74, 0.22],
        ]
      : [
          [0, far, 0.31, 0.47, 0.76, 0.34],
          [1, H * 0.088, 0.6, 0.45, 1.3, turn],
          [1.75, H * 0.1, 0.6, 0.46, 1.26, turn + 0.08],
          [2.34, H * 0.3, 0.52, 0.5, 0.95, turn + 0.2],
          [4.8, H * 0.3, 0.52, 0.5, 0.95, 0.3],
          [5.45, far * 0.97, 0.3, 0.47, 0.79, 0.34],
        ];
  }

  /** The photograph: step, width, and where the middle of the plant sits on screen. */
  function photoKeys(): number[][] {
    const w = phone ? Math.min(W * 1.75, H * 0.9) : Math.max(W * 0.98, H * 1.4);
    const r = phone ? Math.min(W * 1.16, H * 0.72) : Math.min(W * 0.77, H * 1.32);
    return phone
      ? [[2.2, w * 0.8, 0.5, 0.3], [2.9, w, 0.5, 0.3], [3.4, w * 1.05, 0.5, 0.3], [4.1, r, 0.5, 0.33], [4.55, r * 0.98, 0.5, 0.33], [4.95, r * 0.8, 0.5, 0.36]]
      : [[2.2, w * 0.8, 0.38, 0.6], [2.9, w, 0.33, 0.55], [3.4, w * 1.05, 0.32, 0.55], [4.1, r, 0.665, 0.45], [4.55, r * 0.98, 0.665, 0.45], [4.95, r * 0.8, 0.64, 0.5]];
  }

  /** The camera waits at the factory while two scenes of words pass. */
  function held(s: number): number {
    if (s < 3.3) return s;
    if (s < 3.5) return s - ((s - 3.3) * (s - 3.3)) / 0.4;
    if (s < 4.25) return 3.4;
    if (s < 4.45) return 3.4 + ((s - 4.25) * (s - 4.25)) / 0.4;
    return s - 0.95;
  }

  function look(p: number) {
    const go = p < 4.85 ? step(0, 0.85, p) : 0;
    FX = mix(HOME[0], company[0], go);
    FY = mix(mapY(HOME[1]), mapY(company[1]), go);
    L0 = 2 * Math.atan(Math.exp(FY * RAD)) - Math.PI / 2;
    const breath = calm ? 0 : 1;

    const K = cameraKeys();
    const at = K.map((k) => k[0]);
    const c = (j: number) => curve(at, K.map((k) => k[j]), p);
    const zoom = Math.exp(curve(at, K.map((k) => Math.log(k[1])), p));
    cam.z = zoom * (1 + breath * 0.004 * Math.sin(now * 0.23));
    cam.x = (c(2) + (reading && !phone ? 0.24 : 0)) * W - mx * 10;
    cam.y = c(3) * H;
    cam.h = c(5) + mx * 0.03 + breath * 0.006 * Math.sin(now * 0.19);
    cam.cp = Math.cos(c(4) - my * 0.035 + breath * 0.006 * Math.sin(now * 0.31));
    cam.dd = (H * 1.2) / cam.z;
    cam.far = K[0][1];

    const G = photoKeys();
    const gAt = G.map((k) => k[0]);
    const w = Math.exp(curve(gAt, G.map((k) => Math.log(k[1])), p)) * (1 + breath * 0.003 * Math.sin(now * 0.21));
    const h = w / PHOTO.ratio;
    photo = {
      w,
      h,
      l: curve(gAt, G.map((k) => k[2]), p) * W - PHOTO.x * w - mx * 7,
      t: curve(gAt, G.map((k) => k[3]), p) * H - PHOTO.y * h - my * 5,
    };
  }

  /** How far the shock has travelled, in degrees. */
  function front(p: number): number {
    if (p < 1) return mix(0, distance - 7.6, Math.pow(clamp((p - 0.12) / 0.88), 1.25));
    if (p < 1.75) return mix(distance - 7.6, distance - 3.7, (p - 1) / 0.75);
    if (p < 2.65) return mix(distance - 3.9, distance + 0.75, ease((p - 1.75) / 0.9));
    return distance + 0.75 + (p - 2.65) * 3;
  }

  // ---------- small shocks that begin anywhere, any time ----------
  function newSpot(old?: Spot): Spot {
    let lon = 0;
    let lat = 0;
    let n = 0;
    do {
      const [a, b, c, d] = any(AROUND);
      lon = a + Math.random() * (b - a);
      lat = c + Math.random() * (d - c);
    } while (old && n++ < 20 && Math.hypot(lon - old.lon, lat - old.lat) < 9);
    return { lon, lat, v: toVec([lon, lat]), t: 0, life: 6 + Math.random() * 4, r: 3.5 + Math.random() * 4.5 };
  }
  const spots = [0.12, 0.4, 0.7].map((t) => ({ ...newSpot(), t: calm ? 0.5 : t }));

  function size() {
    W = document.documentElement.clientWidth;
    H = Math.max(innerHeight, earth.clientHeight || 0);
    phone = W < 960;
    const ratio = devicePixelRatio || 1;
    D = Math.min(ratio, phone ? 2 : 1.75);
    overlay.width = W * D;
    overlay.height = H * D;
    const q = Math.min(ratio, phone ? 2 : 1.5) * quality;
    earth.width = W * q;
    earth.height = H * q;
  }

  // ---------- drawing ----------
  function drawEarth(p: number, T: number, dt: number) {
    if (!painter || !painter.ready()) return false;
    const { gl, has } = painter;
    // pictures that arrive later fade in rather than pop
    nearIn = Math.min(1, nearIn + (has.has("N") ? dt * 1.4 : 0));
    lightsIn = Math.min(1, lightsIn + (has.has("X") ? dt * 1.4 : 0));

    const factory = calm ? +(p > 2.3 && p < 4.8) : step(2.24, 2.32, p) * (1 - step(4.82, 4.9, p));
    const haze = calm ? 0 : step(2.02, 2.27, p) * (1 - step(2.33, 2.68, p)) + step(4.56, 4.8, p) * (1 - step(4.92, 5.3, p));
    const end = step(4.95, 5.35, p);
    const ambient = Math.max(end, 1 - step(0.1, 0.4, p));
    const rings = [...local(sourceV), Math.max(0.01, front(p))];
    const strength = [p < 3.4 ? step(0.1, 0.35, p) : 0];
    spots.forEach((o, i) => {
      if (!calm) o.t += dt / o.life;
      if (o.t >= 1) spots[i] = o = newSpot(o);
      rings.push(...local(o.v), 0.01 + o.t * o.r);
      strength.push(ambient * 0.6 * Math.pow(Math.sin(Math.PI * Math.min(1, o.t)), 0.8));
    });
    const crest = mix(PHOTO.horizon - 0.03, 1.12, Math.pow(clamp((p - 2.72) / 0.66), 1.35));
    const drift = mix(-0.045, 0.05, step(2.2, 4.9, p));
    const q = earth.width / W;
    // day at the top, dusk on the way, night at the factory, evening at the end
    const sun = p < 3 ? mix(0.5, -0.3, step(0.12, 0.95, p)) : mix(-0.3, 0.3, step(4.85, 5.4, p));

    const u =
      (factory > 0 || haze > 0 ? painter.pick("land") : strength[0] > 0 ? painter.pick("flight") : null) ??
      painter.pick("calm");
    if (!u) return false;
    const isFirst = !born;
    if (isFirst) born = now;

    gl.viewport(0, 0, earth.width, earth.height);
    gl.uniform2f(u.F, mix(0.9, 1.05, step(0.3, 1, p)), 1);
    gl.uniform1f(u.E, factory);
    gl.uniform1f(u.G, calm ? 0 : mix(0.2, -0.1, step(2.2, 4.9, p)) - 0.012 * Math.sin(now * 0.13));
    gl.uniform3f(u.J, calm ? 0 : mx * 0.03 + 0.022 * Math.sin(now * 0.11) + drift, p < 3.95 ? crest : -1, 1 - step(3.62, 4.15, sp));
    gl.uniform2f(u.R, earth.width, earth.height);
    gl.uniform4f(u.V, photo.l * q, photo.t * q, photo.w * q, photo.h * q);
    gl.uniform4f(u.C, cam.x * q, cam.y * q, cam.z * q, cam.dd);
    gl.uniform4f(u.K, cam.cp, Math.cos(cam.h), Math.sin(cam.h), haze);
    gl.uniform4fv(u.S, new Float32Array(rings));
    gl.uniform4fv(u.Z, strength);
    gl.uniform1f(u.L, step(0.85, 1.15, p) * (1 - step(1.85, 2, p)) * step(17, 9, distance - front(p)));
    gl.uniform4f(u.I, FX, FY, Math.sin(L0), Math.cos(L0));
    gl.uniform3fv(u.H, local(companyV));
    gl.uniform2f(u.U, source[0] - FX, mapY(source[1]) - FY);
    gl.uniform1f(u.T, T);
    gl.uniform3f(u.SUN, -Math.cos(sun) * 0.93, -Math.cos(sun) * 0.367, Math.sin(sun));
    gl.uniform1f(u.W, p < 3.6 ? clamp((p - 2) / 0.75) : 1 - clamp((p - 4.5) / 0.8));
    gl.uniform1f(u.A, 0);
    gl.uniform1f(u.Q, step(1.3, 3, cam.z / cam.far) * Math.min(nearIn, lightsIn));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (isFirst) {
      onFirst();
      painter.prepareRest();
    }

    drawMarks(p, factory, haze);
    return true;
  }

  /** The ring round the plant, the company's light and the dotted path. */
  function drawMarks(p: number, factory: number, haze: number) {
    const ring = step(3.6, 4.15, p) * (1 - step(4.5, 4.75, p));
    const ringNow = ring * (1 - step(0.05, 0.45, haze));
    if (ringNow > 0) {
      const cx = photo.l + photo.w * 0.49;
      const cy = photo.t + photo.h * 0.615;
      const rx = photo.w * (phone ? 0.405 : 0.43);
      const ry = photo.h * 0.31;
      x.globalAlpha = ringNow * 0.6;
      x.fillStyle = "#04070c";
      x.beginPath();
      x.rect(0, 0, W, H);
      x.moveTo(cx + rx, cy);
      x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      x.fill("evenodd");
      x.strokeStyle = "#f2f0ec";
      x.lineWidth = 1.5;
      x.globalAlpha = clamp(ring * 2) * 0.95 * (ringNow / ring);
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0, -1.57, -1.57 + Math.PI * 2 * ring);
      x.stroke();
      x.globalAlpha = 1;
    }

    const at = factory < 1 && p < 2.4 ? project(companyV) : null;
    if (!at) return;
    const lit = step(0.7, 1.15, p) * (1 - step(2, 2.2, p));
    const path = step(1.2, 1.6, p) * (1 - step(1.9, 2.1, p));
    const reached = front(p) / distance;
    if (path > 0 && reached < 1) {
      x.strokeStyle = "#f2f0ec";
      x.lineWidth = 1.6;
      x.setLineDash([2, 6]);
      x.lineDashOffset = calm ? 0 : -now * 7;
      x.globalAlpha = path * 0.75;
      x.beginPath();
      for (let i = 0; i <= 32; i++) {
        const q = project(along(mix(reached, 1, (i / 32) * step(1.2, 1.6, p))));
        if (!q) continue;
        if (i) x.lineTo(q[0], q[1]);
        else x.moveTo(q[0], q[1]);
      }
      x.stroke();
      x.setLineDash([]);
    }
    const r = 17 + 1.5 * Math.sin(now * 2);
    const g = x.createRadialGradient(at[0], at[1], 0, at[0], at[1], r);
    g.addColorStop(0, "rgba(255,214,140,.85)");
    g.addColorStop(0.2, "rgba(255,200,110,.32)");
    g.addColorStop(1, "rgba(255,190,90,0)");
    x.globalAlpha = lit;
    x.fillStyle = g;
    x.fillRect(at[0] - r, at[1] - r, r * 2, r * 2);
    x.fillStyle = "#fff6e2";
    x.beginPath();
    x.arc(at[0], at[1], 1.9, 0, 7);
    x.fill();
    x.globalAlpha = 1;
  }

  /** Shade under the words, so they stay easy to read. */
  function drawShade(p: number) {
    const wash = (g: CanvasGradient, a: number) => {
      if (a <= 0) return;
      x.globalAlpha = a;
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.globalAlpha = 1;
    };
    const gradient = (box: [number, number, number, number], stops: [number, number][]) => {
      const g = x.createLinearGradient(...box);
      for (const [at, a] of stops) g.addColorStop(at, `rgba(5,10,15,${a})`);
      return g;
    };
    const side = phone ? 0 : step(2.2, 2.7, p) * (1 - step(3.4, 3.8, p));
    wash(gradient([0, H, phone ? 0 : W * 0.2, phone ? H * 0.38 : H * 0.2], [[0, 0.92], [0.45, 0.62], [1, 0]]), 1 - side);
    if (phone) wash(gradient([0, H * 0.36, 0, H * 0.62], [[0, 0], [1, 0.62]]), step(2.5, 2.8, p) * (1 - step(4.6, 4.9, p)));
    if (side) wash(gradient([W * 0.42, 0, W * 0.66, 0], [[0, 0], [1, 0.86]]), side);
    wash(gradient([0, 0, 0, 190], [[0, 0.72], [0.2, 0.6], [0.4, 0.38], [0.6, 0.18], [0.8, 0.05], [1, 0]]), 1);
  }

  // ---------- the words on the home page ----------
  function moveMoney(h: HomeParts, v: number) {
    const n = Math.floor(v);
    const s = n + step(0.25, 0.95, v - n);
    if (h.reel) h.reel.style.transform = `translateY(${(-s / 6) * 100}%)`;
    const q = Math.round(s);
    if (q === h.shown) return;
    h.shown = q;
    h.ticks.forEach((e, i) => (e.className = i >= 92 + q ? "p" : i >= 92 ? "x" : i >= 67 ? "f" : ""));
    if (h.gas) h.gas.textContent = `₹${25 + q}`;
    if (h.left) h.left.textContent = `₹${8 - q}`;
  }

  function movePin(e: HTMLElement | null, q: [number, number] | null, o: number, height: number) {
    if (!e) return;
    e.style.opacity = q && o > 0 ? "1" : "0";
    if (!q) return;
    const word = e.firstElementChild as HTMLElement;
    const drop = height * step(0, 0.7, o);
    word.style.opacity = String(step(0.55, 1, o));
    word.style.transform = `translateX(${(1 - step(0.5, 1, o)) * -8}px)`;
    e.style.setProperty("--h", `${drop}px`);
    e.style.transform = `translate(${clamp(q[0], 14, W - 150)}px,${q[1] - drop}px)`;
  }

  /** The Scroll sign shows at the start, and comes back whenever the visitor stops on the way. */
  function moveCue(h: HomeParts) {
    if (Math.abs(sp - cueAt) > 0.004) {
      cueAt = sp;
      stoppedAt = now;
    }
    const wanted = sp < 0.06 || (sp < 6.9 && now - stoppedAt > 1.8);
    cueSeen = clamp(cueSeen + (wanted ? 0.04 : -0.08));
    if (!h.cue) return;
    h.cue.style.opacity = String(cueSeen);
    h.cue.style.visibility = cueSeen ? "visible" : "hidden";
  }

  function moveWords(h: HomeParts, p: number) {
    h.pieces.forEach((list, i) => {
      const [a, b] = WINDOWS[i];
      const out = step(b, b + 0.24, sp);
      h.sections[i].style.opacity = out < 1 && sp > a - 0.4 ? "1" : "0";
      const on = sp > a - 0.1 && sp < b + 0.1;
      if (on !== h.lit[i]) h.sections[i].classList.toggle("on", (h.lit[i] = on));
      list.forEach((e, j) => {
        const lag = calm ? 0 : (j / list.length) * 0.2;
        const o = i ? step(a - 0.24 + lag, a + 0.02 + lag, sp) : calm ? 1 : step(0, 0.7, now - h.since - j * 0.045);
        const y = calm ? 0 : (1 - o) * 0.55 - out * 0.35;
        e.style.opacity = String(o * (1 - out));
        e.style.transform = y ? `translateY(${y}em)` : "";
      });
    });
    document.body.classList.toggle("end", sp > 6.95);
    moveCue(h);
    moveMoney(h, clamp((p - 2.78) / 0.52) * 5);
    const fade = 1 - step(1.85, 2.05, p);
    const show = p > 1.4 && p < 2.2;
    movePin(h.here, show ? project(along(Math.min(1, front(p) / distance))) : null, step(1.5, 1.7, p) * fade, phone ? 70 : 104);
    movePin(h.away, show ? project(companyV) : null, step(1.6, 1.8, p) * fade, phone ? 34 : 44);
  }

  /**
   * A visitor who scrolls very fast can reach the factory before it is ready to draw.
   * The camera then waits in the air, and flies the rest of the way when it is.
   */
  function waitForLanding(p: number, dt: number): number {
    const inside = p > 2 && p < 5.3;
    if (!inside) behind = null;
    else if (painter && !painter.pick("land")) behind = 2;
    else if (behind !== null) {
      behind = calm ? p : Math.min(p, behind + dt * 1.6);
      if (behind >= p) behind = null;
    }
    return behind ?? p;
  }

  function frame(ms: number) {
    raf = requestAnimationFrame(frame);
    now = ms / 1000;
    const passed = now - last || 0.016;
    const dt = clamp(passed, 0.001, 0.05);
    last = now;

    if (home) {
      const target = (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * END;
      if (calm) {
        sp = CALM_STOPS.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));
      } else if (now < home.settleUntil) {
        // coming back to the page: start where the visitor left it
        sp = target;
        vel = 0;
      } else {
        const n = Math.max(1, Math.ceil(dt / 0.008));
        const h = dt / n;
        for (let i = 0; i < n; i++) {
          vel += ((target - sp) * CAMERA_WEIGHT * CAMERA_WEIGHT - 2 * CAMERA_WEIGHT * vel) * h;
          sp += vel * h;
        }
      }
      if (sp > 1.2) leftTop = true;
      if (leftTop && sp < 0.03) {
        leftTop = false;
        pick();
      }
    }
    mx += (tx - mx) * Math.min(1, dt * 3);
    my += (ty - my) * Math.min(1, dt * 3);

    const p = reading ? 5.6 : held(sp);
    const q = waitForLanding(p, dt);
    look(q);
    if (weak) {
      // no graphics card: the still picture stays until the first scroll, then draw only what changes
      if (!reading && !born && scrollY < 4) return;
      painter?.load(true);
      if (home) moveWords(home, p);
      const view = [q.toFixed(3), reading, painter?.has.size, painter?.ready(), W, H].join();
      if (view === lastView) return;
      lastView = view;
    }
    x.setTransform(D, 0, 0, D, 0, 0);
    x.clearRect(0, 0, W, H);
    const drawn = drawEarth(q, calm ? 20 : now % 600, dt);

    drawShade(q);
    if (home) moveWords(home, p);

    // slower machines get a softer picture instead of a jerky one
    if (passed > 0.034 && passed < 1 && !document.hidden && drawn && now - born > 1) {
      slow += Math.min(10, Math.round(passed / 0.034));
      if (slow > 40 && quality > 0.3) {
        quality *= 0.75;
        size();
        slow = 0;
      }
    } else {
      slow = Math.max(0, slow - 1);
    }
  }

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || calm) return;
    tx = (e.clientX / W) * 2 - 1;
    ty = (e.clientY / H) * 2 - 1;
  };

  pick();
  size();
  if (!weak) painter?.load(phone);
  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("resize", size);
  raf = requestAnimationFrame(frame);

  let first = true;

  return {
    setReading(on) {
      reading = on;
    },
    next() {
      const at = WINDOWS.map(([a, b], i) => (i === WINDOWS.length - 1 ? END : (a + b) / 2));
      const to = at.find((v, i) => i > 0 && v > sp + 0.12) ?? END;
      const top = (to / END) * (document.documentElement.scrollHeight - innerHeight);
      scrollTo({ top, behavior: calm ? "auto" : "smooth" });
    },
    attachHome(root) {
      const get = (s: string) => root.querySelector<HTMLElement>(s);
      const sections = [...root.querySelectorAll<HTMLElement>("section")];
      const time = performance.now() / 1000;
      const parts: HomeParts = {
        sections,
        lit: sections.map(() => false),
        pieces: sections.map((s) => [...s.querySelectorAll<HTMLElement>(".w,p,.num,.key,.bar,.foot,.b")]),
        reel: get(".roll>span"),
        ticks: [...root.querySelectorAll<HTMLElement>(".bar i")],
        gas: get("[data-gas]"),
        left: get("[data-left]"),
        here: get("[data-pin=here]"),
        away: get("[data-pin=away]"),
        cue: get(".cue"),
        shown: -1,
        since: time - 9,
        settleUntil: first ? 0 : time + 0.35,
      };
      first = false;
      home = parts;

      // tabbing to a button brings its scene into view
      const listeners = sections.map((s, i) => {
        const go = () => {
          if (parts.lit[i]) return;
          const [a, b] = WINDOWS[i];
          const at = i === sections.length - 1 ? END : (a + b) / 2;
          scrollTo(0, (at / END) * (document.documentElement.scrollHeight - innerHeight));
        };
        s.addEventListener("focusin", go);
        return () => s.removeEventListener("focusin", go);
      });
      return () => {
        listeners.forEach((off) => off());
        document.body.classList.remove("end");
        if (home === parts) home = null;
      };
    },
    destroy() {
      cancelAnimationFrame(raf);
      painter?.stop();
      removeEventListener("pointermove", onPointer);
      removeEventListener("resize", size);
    },
  };
}
