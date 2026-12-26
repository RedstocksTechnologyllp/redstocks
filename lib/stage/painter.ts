/* Sets up the graphics card, and loads the map pictures in steps: a light set first, the full set after. */
import { FRAGMENT, VERTEX } from "./shader";

const UNIFORMS = [
  "R", "C", "K", "S", "T", "A", "Q", "B", "N", "M", "P", "Y", "O", "X", "D",
  "W", "F", "E", "V", "J", "G", "I", "Z", "L", "H", "U", "SUN",
] as const;
export type UniformName = (typeof UNIFORMS)[number];

/** The order here is the order of the texture units. */
const SLOTS = ["B", "N", "M", "P", "Y", "O", "X", "D"] as const;
type Slot = (typeof SLOTS)[number];

const GREY: Slot[] = ["Y", "X"];
const SOFT: Slot[] = ["Y", "O", "X"];

export type Painter = {
  gl: WebGLRenderingContext;
  u: Record<UniformName, WebGLUniformLocation | null>;
  has: Set<Slot>;
  /** True once the light set is in and the Earth can be drawn. */
  ready: () => boolean;
  load: (phone: boolean) => void;
  stop: () => void;
};

const FIRST: [Slot, string][] = [["B", "base_s"], ["M", "mask"], ["Y", "night_s"]];
const FULL: [Slot, string][] = [
  ["P", "plant_l"], ["D", "depth"], ["O", "fog"], ["N", "near_l"], ["X", "lights_l"], ["Y", "night_l"], ["B", "base_l"],
];
const FULL_PHONE: [Slot, string][] = [
  ["P", "plant_m"], ["D", "depth"], ["O", "fog"], ["N", "near_m"], ["X", "lights_m"], ["B", "base_m"],
];

async function picture(name: string): Promise<ImageBitmap | HTMLImageElement> {
  const url = `/map/${name}.webp`;
  if (typeof createImageBitmap === "function") {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      return await createImageBitmap(await res.blob(), {
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      });
    } catch {
      /* older browsers: use a plain picture below */
    }
  }
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

export function createPainter(canvas: HTMLCanvasElement): Painter | null {
  const gl2 = canvas.getContext("webgl2", { antialias: false }) as WebGLRenderingContext | null;
  const gl = gl2 ?? canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);

  const u = {} as Painter["u"];
  const has = new Set<Slot>();
  const textures = new Map<Slot, WebGLTexture>();
  let stopped = false;
  let started = false;
  let linked = false;

  // Let the card compile on its own time where it can, so the page stays quick.
  const parallel = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;

  function finish(): boolean {
    if (linked) return true;
    if (!gl || (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      stopped = true;
      return false;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    for (const k of UNIFORMS) u[k] = gl.getUniformLocation(program, k);
    SLOTS.forEach((k, i) => gl.uniform1i(u[k], i));
    linked = true;
    return true;
  }

  SLOTS.forEach((k, i) => {
    const t = gl.createTexture();
    if (!t) return;
    textures.set(k, t);
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  });

  const isPower2 = (n: number) => (n & (n - 1)) === 0;

  function put(slot: Slot, img: ImageBitmap | HTMLImageElement) {
    if (!gl || stopped) return;
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    let source: TexImageSource = img;
    let w = img.width;
    let h = img.height;
    const mips = slot === "B" || slot === "N" || SOFT.includes(slot);
    const mustSquare = !gl2 && mips && !(isPower2(w) && isPower2(h));
    if (w > max || h > max || mustSquare) {
      const c = document.createElement("canvas");
      const down = (n: number) => 2 ** Math.floor(Math.log2(Math.min(n, max)));
      c.width = w = down(w);
      c.height = h = down(h);
      c.getContext("2d")?.drawImage(img, 0, 0, w, h);
      source = c;
    }
    const format = GREY.includes(slot) ? gl.LUMINANCE : gl.RGB;
    gl.activeTexture(gl.TEXTURE0 + SLOTS.indexOf(slot));
    gl.bindTexture(gl.TEXTURE_2D, textures.get(slot) ?? null);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, source);
    if (mips) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
      if (sharp) {
        gl.texParameterf(
          gl.TEXTURE_2D,
          sharp.TEXTURE_MAX_ANISOTROPY_EXT,
          slot === "O" ? 1 : slot === "B" || slot === "N" ? 8 : 4,
        );
      }
    }
    if ("close" in img) img.close();
    has.add(slot);
  }

  const calmMoment = () =>
    new Promise<void>((r) => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => r(), { timeout: 1200 });
      else setTimeout(r, 120);
    });

  async function load(phone: boolean) {
    if (started) return;
    started = true;
    await Promise.all(FIRST.map(async ([slot, name]) => put(slot, await picture(name)))).catch(() => undefined);
    for (const [slot, name] of phone ? FULL_PHONE : FULL) {
      if (stopped) return;
      try {
        const img = await picture(name);
        await calmMoment();
        put(slot, img);
      } catch {
        /* one missing picture should not stop the rest */
      }
    }
  }

  return {
    gl,
    u,
    has,
    ready: () => !stopped && FIRST.every(([s]) => has.has(s)) && finish(),
    load: (phone) => void load(phone),
    stop: () => {
      stopped = true;
    },
  };
}
