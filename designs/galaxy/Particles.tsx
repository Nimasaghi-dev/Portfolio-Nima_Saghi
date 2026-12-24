"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/*
 * The backdrop of the Galaxy design: one cloud of points, fixed behind the
 * page, that reforms into a different figure for each section as you scroll.
 *
 * Every section that wants a figure carries `data-shape="<name>"`. The cloud
 * is always somewhere between the figure of the section above the middle of
 * the screen and the one below it.
 */

type ShapeName = "portrait" | "dust" | "globe" | "code" | "cube" | "stack" | "knot" | "spiral" | "at";

type Shape = {
  points: Float32Array;
  /** Per-point RGB. Without it the points keep the ember/ion/white palette. */
  colors?: Float32Array;
  /** Horizontal position, as a fraction of half the visible width. */
  anchor: number;
  /** Turns continuously if true; otherwise only sways, so it stays readable. */
  spins: boolean;
  tilt: number;
  /** Vertical offset in world units, to keep a figure clear of the text. */
  lift: number;
  /** Radians per second when spinning. Default 0.12. */
  spinRate?: number;
  /** How far a figure that does not spin sways, in radians. Default 0.32. */
  sway?: number;
  /** Point size multiplier: finer points resolve more detail. Default 1. */
  grain?: number;
  /** Opacity multiplier, to let a section's own artwork lead. Default 1. */
  fade?: number;
  /** Share of the points that are drawn at all. Default 0.45. */
  density?: number;
  /** How far each point drifts around its place. Default 0.018. */
  jitter?: number;
  /** How deeply the points flicker, 0 to 1. Default 0.9. */
  twinkle?: number;
  /**
   * Sits on its section and scrolls with it, instead of staying put in the
   * window. It is centred on the section's `[data-shape-slot]` element, or
   * on the section itself without one. The number is the height of that
   * element in the figure's own units, which fixes its size on screen.
   */
  follows?: number;
};

const TAU = Math.PI * 2;

/** Small deterministic PRNG so the cloud is identical on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  return Math.sqrt(-2 * Math.log(1 - rand() * 0.9999)) * Math.cos(TAU * rand());
}

function fill(count: number, place: (i: number, out: [number, number, number]) => void) {
  const points = new Float32Array(count * 3);
  const out: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    place(i, out);
    points.set(out, i * 3);
  }
  return points;
}

/** Thin scatter across the whole view: the "nothing in particular" state. */
function dust(count: number, rand: () => number) {
  return fill(count, (_, out) => {
    out[0] = (rand() - 0.5) * 11;
    out[1] = (rand() - 0.5) * 6.5;
    out[2] = (rand() - 0.5) * 5;
  });
}

/** Sphere shell with an orbit ring. */
function globe(count: number, rand: () => number) {
  return fill(count, (_, out) => {
    if (rand() < 0.2) {
      const a = rand() * TAU;
      const r = 1.95 + gaussian(rand) * 0.05;
      out[0] = Math.cos(a) * r;
      out[1] = gaussian(rand) * 0.02;
      out[2] = Math.sin(a) * r;
      return;
    }
    const u = rand() * 2 - 1;
    const a = rand() * TAU;
    const s = Math.sqrt(1 - u * u);
    const r = 1.35 + gaussian(rand) * 0.02;
    out[0] = Math.cos(a) * s * r;
    out[1] = u * r;
    out[2] = Math.sin(a) * s * r;
  });
}

/** A cube built from 27 smaller ones: pieces of work that add up. */
function cube(count: number, rand: () => number) {
  const half = 1.15;
  const lines = [-1, -1 / 3, 1 / 3, 1];
  return fill(count, (_, out) => {
    const axis = Math.floor(rand() * 3);
    // Extra weight on the twelve outer edges keeps the outline crisp.
    const outer = rand() < 0.4;
    const pick = () => (outer ? (rand() < 0.5 ? -1 : 1) : lines[Math.floor(rand() * 4)]);
    const p = [pick(), pick(), pick()];
    p[axis] = rand() * 2 - 1;
    out[0] = p[0] * half + gaussian(rand) * 0.008;
    out[1] = p[1] * half + gaussian(rand) * 0.008;
    out[2] = p[2] * half + gaussian(rand) * 0.008;
  });
}

/** Three stacked plates: the layers of a stack. */
function stack(count: number, rand: () => number) {
  return fill(count, (i, out) => {
    const layer = i % 3;
    const edge = rand() < 0.35;
    let x = rand() * 2 - 1;
    let z = rand() * 2 - 1;
    if (edge) {
      if (rand() < 0.5) x = Math.sign(x) || 1;
      else z = Math.sign(z) || 1;
    }
    out[0] = x * 1.25;
    out[1] = (layer - 1) * 0.85 + gaussian(rand) * 0.015;
    out[2] = z * 1.25;
  });
}

/** Trefoil knot tube. */
function knot(count: number, rand: () => number) {
  return fill(count, (_, out) => {
    const t = rand() * TAU;
    const r = 0.22 * Math.sqrt(rand());
    const a = rand() * TAU;
    const x = Math.sin(t) + 2 * Math.sin(2 * t);
    const y = Math.cos(t) - 2 * Math.cos(2 * t);
    const z = -Math.sin(3 * t);
    out[0] = x * 0.55 + Math.cos(a) * r;
    out[1] = y * 0.55 + Math.sin(a) * r;
    out[2] = z * 0.55 + gaussian(rand) * 0.12;
  });
}

/*
 * The spiral of the solar-system scene (three/GalaxyScene.tsx), with the same
 * arms and colours, so that this cloud can stand in for that scene's stars
 * and carry them on to the next section. Keep the numbers in step with it.
 */
const SPIRAL_RADIUS = 5.2;
/** Height that scene's camera sees at the galaxy's distance, in its units. */
const SPIRAL_VIEW = 2 * Math.tan((42 * Math.PI) / 360) * Math.hypot(3.6, 7);
const SPIRAL_TILT = Math.atan2(3.6, 7);

function spiral(count: number, rand: () => number) {
  const colors = new Float32Array(count * 3);
  const core = new THREE.Color("#fff1dc");
  const mid = new THREE.Color("#ff8a4a");
  const edge = new THREE.Color("#4f7fd8");
  const c = new THREE.Color();
  const off = (spread: number) => Math.pow(rand(), 2.6) * (rand() < 0.5 ? 1 : -1) * spread;
  const points = fill(count, (i, out) => {
    const r = Math.pow(rand(), 1.4) * SPIRAL_RADIUS;
    const angle = ((i % 3) / 3) * TAU + r * 1.1;
    const spread = 0.22 + r * 0.1;
    out[0] = Math.cos(angle) * r + off(spread);
    out[1] = off(spread * 0.35);
    out[2] = Math.sin(angle) * r + off(spread);
    const t = r / SPIRAL_RADIUS;
    if (t < 0.3) c.copy(core).lerp(mid, t / 0.3);
    else c.copy(mid).lerp(edge, (t - 0.3) / 0.7);
    colors.set([c.r, c.g, c.b], i * 3);
  });
  return { points, colors };
}

/** Points sampled from text drawn on a canvas, with a little depth. */
function glyph(text: string, count: number, rand: () => number, width = 3.4) {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dust(count, rand);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 200px 'Arial Narrow', Arial, sans-serif";
  ctx.fillText(text, w / 2, h / 2 + 8, w - 24);
  const data = ctx.getImageData(0, 0, w, h).data;
  const filled: number[] = [];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled.push((i - 3) / 4);
  if (filled.length === 0) return dust(count, rand);

  const scale = width / w;
  return fill(count, (_, out) => {
    const pixel = filled[Math.floor(rand() * filled.length)];
    out[0] = ((pixel % w) + rand() - w / 2) * scale;
    out[1] = -(Math.floor(pixel / w) + rand() - h / 2) * scale;
    out[2] = gaussian(rand) * 0.16;
  });
}

/**
 * The portrait in /public/galaxy/portrait.webp as points: each one takes the
 * place and the colour of a pixel inside the cut-out. Lighter areas get more
 * points, since a dark dot on a black page shows nothing anyway.
 */
async function portrait(count: number, rand: () => number, size = PORTRAIT_SIZE) {
  const img = new Image();
  img.src = "/galaxy/portrait.webp";
  try {
    await img.decode();
  } catch {
    return null;
  }
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Running total of weights, so a pixel can be drawn in proportion to its weight.
  const total = new Float32Array(w * h);
  let sum = 0;
  for (let p = 0; p < w * h; p++) {
    const lum = (0.2126 * data[p * 4] + 0.7152 * data[p * 4 + 1] + 0.0722 * data[p * 4 + 2]) / 255;
    sum += (data[p * 4 + 3] / 255) * (0.16 + lum);
    total[p] = sum;
  }
  if (sum === 0) return null;

  const scale = size / h;
  const colors = new Float32Array(count * 3);
  const points = fill(count, (i, out) => {
    const target = rand() * sum;
    let lo = 0;
    let hi = w * h - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (total[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    out[0] = ((lo % w) + rand() - w / 2) * scale;
    out[1] = -(Math.floor(lo / w) + rand() - h / 2) * scale;
    out[2] = gaussian(rand) * 0.02;
    // Lifted a little, so the dark shirt still reads against black.
    for (let k = 0; k < 3; k++) colors[i * 3 + k] = Math.min(1, (data[lo * 4 + k] / 255) * 1.22 + 0.05);
  });
  return { points, colors };
}

function buildShapes(count: number): Record<ShapeName, Shape> {
  const rand = mulberry32(20261224);
  return {
    // Invisible until the photo has loaded; see the effect below.
    portrait: {
      points: dust(count, rand),
      anchor: 0.42,
      spins: false,
      tilt: 0,
      lift: -0.1,
      sway: 0.06,
      grain: 0.42,
      density: 1,
      jitter: 0.004,
      twinkle: 0.3,
      fade: 0,
    },
    dust: { points: dust(count, rand), anchor: 0, spins: true, tilt: 0.2, lift: 0 },
    globe: { points: globe(count, rand), anchor: -0.5, spins: true, tilt: 0.35, lift: 0 },
    code: { points: glyph("</>", count, rand, 4.6), anchor: 0.5, spins: false, tilt: 0, lift: 0 },
    cube: { points: cube(count, rand), anchor: 0.52, spins: true, tilt: 0.5, lift: 0, grain: 0.8 },
    stack: { points: stack(count, rand), anchor: -0.5, spins: true, tilt: 0.45, lift: 0.2 },
    knot: { points: knot(count, rand), anchor: 0.15, spins: true, tilt: 0.2, lift: -0.3 },
    // Hidden while its section is on screen: the real scene is there. It only
    // shows once the points set off for the next figure.
    spiral: {
      ...spiral(count, rand),
      anchor: 0,
      spins: true,
      spinRate: 0.02,
      tilt: SPIRAL_TILT,
      lift: 0,
      grain: 0.75,
      density: 0.8,
      fade: 0,
      follows: SPIRAL_VIEW,
    },
    // The glyph is about 1.4 units tall; the slot leaves it some air.
    at: { points: glyph("@", count, rand, 3.8), anchor: 0, spins: false, tilt: 0, lift: 0, sway: 0.22, follows: 1.75 },
  };
}

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aSeed;
  attribute vec3 aColorFrom;
  attribute vec3 aColorTo;
  uniform float uMix;
  uniform float uTime;
  uniform float uSize;
  uniform float uJitter;
  uniform float uDensity;
  uniform float uTwinkle;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Each point leaves a little earlier or later than its neighbours.
    float m = smoothstep(0.0, 1.0, clamp((uMix - aSeed.w * 0.3) / 0.7, 0.0, 1.0));
    vec3 p = mix(aFrom, aTo, m);
    // Mid-flight the figure bursts apart, then pulls back together.
    p += aSeed.xyz * sin(m * 3.14159) * 1.15;
    p += uJitter * vec3(
      sin(uTime * 0.9 + aSeed.w * 40.0),
      cos(uTime * 0.7 + aSeed.x * 40.0),
      sin(uTime * 0.8 + aSeed.y * 40.0)
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.4 + aSeed.w * aSeed.w * 1.1) / -mv.z;
    vColor = mix(aColorFrom, aColorTo, m);
    // A fixed order in which points drop out as a figure asks for fewer.
    float rank = fract(aSeed.w * 91.7);
    float shown = 1.0 - smoothstep(uDensity, uDensity + 0.06, rank);
    float flicker = 1.0 - uTwinkle * (0.5 - 0.5 * sin(uTime * 1.3 + aSeed.w * 60.0));
    vAlpha = shown * flicker;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uOpacity;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.18, d);
    float alpha = disc * vAlpha * uOpacity;
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(vColor * 1.12, alpha);
  }
`;

/*
 * The photo itself, on a plane that shares the points' place, size and sway.
 * It is the same cut-out the points are sampled from, at full size, so the
 * two line up and one can stand in for the other.
 */
const PHOTO = "/nima-cutout.webp";

const photoVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const photoFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uOpacity;

  void main() {
    vec4 c = texture2D(uMap, vUv);
    // The cut-out runs off the bottom and the right of the picture: those
    // edges fade out, so the photo has no straight border.
    float edge = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.93, vUv.x);
    float alpha = c.a * edge * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(c.rgb, alpha);
  }
`;

const EMBER = [new THREE.Color("#ffa51f"), new THREE.Color("#ffd666")];
const ION = [new THREE.Color("#3b9dff"), new THREE.Color("#8fd2ff")];
const WHITE = new THREE.Color("#ffffff");

/** Seconds the portrait takes to come together when the page opens. */
const INTRO = 2.8;
/** Seconds the assembled points then take to resolve into the photo. */
const RESOLVE = 1.3;
/** Share of the way to the next figure over which the photo gives way to points again. */
const RELEASE = 0.15;
/** Size of the portrait, in world units. */
const PORTRAIT_SIZE = 4.3;

type Stop = {
  /** Centre of the section on the page: where its figure is fully formed. */
  y: number;
  /** Centre and height of the element a following figure sits on. */
  slotY: number;
  slotHeight: number;
  shape: Shape;
};

export function Particles() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the page simply has no backdrop.
    }

    const small = window.matchMedia("(max-width: 63.99rem)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = small ? 26000 : 64000;
    const shapes = buildShapes(count);
    // On a phone the cube sits behind the text, so it steps back.
    if (small) shapes.cube.fade = 0.4;

    const rand = mulberry32(7);
    const seeds = new Float32Array(count * 4);
    const palette = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      // Random unit-ish direction for the burst, plus a 0..1 seed.
      seeds[i * 4] = gaussian(rand) * 0.6;
      seeds[i * 4 + 1] = gaussian(rand) * 0.6;
      seeds[i * 4 + 2] = gaussian(rand) * 0.6;
      seeds[i * 4 + 3] = rand();
      const pick = rand();
      if (pick < 0.52) color.copy(EMBER[0]).lerp(EMBER[1], rand());
      else if (pick < 0.84) color.copy(ION[0]).lerp(ION[1], rand());
      else color.copy(WHITE);
      palette.set([color.r, color.g, color.b], i * 3);
    }

    const geometry = new THREE.BufferGeometry();
    const attribute = () => new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const from = attribute();
    const to = attribute();
    const colorFrom = attribute();
    const colorTo = attribute();
    geometry.setAttribute("position", new THREE.BufferAttribute(shapes.dust.points, 3));
    geometry.setAttribute("aFrom", from);
    geometry.setAttribute("aTo", to);
    geometry.setAttribute("aColorFrom", colorFrom);
    geometry.setAttribute("aColorTo", colorTo);
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMix: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: 1 },
        uOpacity: { value: 0 },
        uJitter: { value: 0.018 },
        uDensity: { value: 0.45 },
        uTwinkle: { value: 0.9 },
      },
    });

    const cloud = new THREE.Points(geometry, material);
    cloud.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(cloud);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 6;
    /** World units from the top of the window to the bottom, at the cloud. */
    const viewHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;

    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // --- the photo the portrait points resolve into ---------------------
    const photoMaterial = new THREE.ShaderMaterial({
      vertexShader: photoVertexShader,
      fragmentShader: photoFragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { uMap: { value: null }, uOpacity: { value: 0 } },
    });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(PORTRAIT_SIZE, PORTRAIT_SIZE), photoMaterial);
    photo.visible = false;
    photo.renderOrder = -1;
    cloud.add(photo);
    /** When the photo may start to show: loaded, and the points in place. */
    let photoLoaded = 0;
    let settled = 0;
    new THREE.TextureLoader().load(PHOTO, (texture) => {
      if (gone) return texture.dispose();
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      photoMaterial.uniforms.uMap.value = texture;
      photoLoaded = performance.now();
    });

    // --- which figures, and where on the page they belong --------------
    let stops: Stop[] = [];
    function measure() {
      stops = [...document.querySelectorAll<HTMLElement>("[data-shape]")]
        .map((el) => {
          const rect = el.getBoundingClientRect();
          const slot = (el.querySelector("[data-shape-slot]") ?? el).getBoundingClientRect();
          return {
            y: rect.top + window.scrollY + rect.height / 2,
            slotY: slot.top + window.scrollY + slot.height / 2,
            slotHeight: slot.height,
            shape: shapes[el.dataset.shape as ShapeName] ?? shapes.dust,
          };
        })
        .sort((a, b) => a.y - b.y);
    }

    let halfWidth = 1;
    let baseSize = 1;
    const baseOpacity = small ? 0.55 : 0.9;
    // On a phone the portrait sits behind the text, so the photo stays dim too.
    const photoOpacity = small ? 0.6 : 1;
    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfWidth = (viewHeight / 2) * camera.aspect;
      baseSize = h * 0.036 * renderer.getPixelRatio();
      measure();
    }
    resize();
    window.addEventListener("resize", resize);
    // Fonts and images move sections after first paint.
    const remeasure = new ResizeObserver(measure);
    remeasure.observe(document.body);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    function upload(a: Shape, b: Shape) {
      from.array.set(a.points);
      to.array.set(b.points);
      colorFrom.array.set(a.colors ?? palette);
      colorTo.array.set(b.colors ?? palette);
      from.needsUpdate = to.needsUpdate = colorFrom.needsUpdate = colorTo.needsUpdate = true;
    }

    let segment = -1;
    let frame = 0;
    let gone = false;
    /** While set, the portrait is assembling out of `scatter`. */
    let intro: { scatter: Shape; start: number; sent: boolean } | null = null;
    const start = performance.now();

    portrait(count, mulberry32(11)).then((found) => {
      if (gone) return;
      const hero = shapes.portrait;
      delete hero.fade;
      segment = -1; // re-upload whichever pair of figures is on screen
      if (!found) {
        // No photo: the hero keeps a plain scatter.
        Object.assign(hero, { density: 0.45, grain: 1, jitter: 0.018, twinkle: 0.9 });
        return;
      }
      hero.points = found.points;
      hero.colors = found.colors;
      const atTop = stops.length > 0 && stops[0].shape === hero && window.scrollY < window.innerHeight * 0.3;
      if (atTop && !still) {
        intro = {
          scatter: { ...hero, points: dust(count, mulberry32(3)), colors: undefined, fade: 0 },
          start: performance.now(),
          sent: false,
        };
      } else {
        settled = performance.now();
      }
    });

    function render() {
      frame = requestAnimationFrame(render);
      if (stops.length === 0) return;
      const now = performance.now();
      const time = (now - start) / 1000;
      const h = window.innerHeight;
      const narrow = window.innerWidth < h;

      let a: Stop;
      let b: Stop;
      let mix: number;
      /** How far the scroll has left the portrait, 0 at rest to 1 at RELEASE. */
      let leaving = 1;

      if (intro) {
        const t = (now - intro.start) / 1000 / INTRO;
        a = { ...stops[0], shape: intro.scatter };
        b = stops[0];
        mix = 1 - (1 - Math.min(t, 1)) ** 2;
        if (!intro.sent) {
          upload(a.shape, b.shape);
          intro.sent = true;
        }
        if (t >= 1) {
          intro = null;
          segment = -1;
          settled = now;
        }
      } else {
        // Position between the two nearest figures.
        const y = window.scrollY + h / 2;
        let i = 0;
        while (i < stops.length - 2 && y > stops[i + 1].y) i++;
        a = stops[i];
        b = stops[Math.min(i + 1, stops.length - 1)];
        const span = Math.max(b.y - a.y, 1);
        // Hold each figure for a while around its section, travel in between.
        const raw = Math.min(Math.max((y - a.y) / span, 0), 1);
        mix = Math.min(Math.max((raw - 0.22) / 0.56, 0), 1);
        if (a.shape === shapes.portrait) leaving = Math.min(raw / RELEASE, 1);
        if (i !== segment) {
          segment = i;
          upload(a.shape, b.shape);
        }
      }

      const eased = mix * mix * (3 - 2 * mix);
      const between = (pick: (stop: Stop) => number, at = eased) => {
        const p = pick(a);
        return p + (pick(b) - p) * at;
      };

      const u = material.uniforms;
      u.uMix.value = mix;
      u.uTime.value = still ? 0 : time;
      u.uSize.value = baseSize * between((s) => s.shape.grain ?? 1);
      u.uJitter.value = between((s) => s.shape.jitter ?? 0.018);
      u.uDensity.value = between((s) => s.shape.density ?? 0.45);
      u.uTwinkle.value = between((s) => s.shape.twinkle ?? 0.9);
      // The brighter of the two figures holds for the first half of the way.
      const fadeA = a.shape.fade ?? 1;
      const fadeB = b.shape.fade ?? 1;
      const fadeAt = fadeB > fadeA ? Math.min(eased * 2, 1) : Math.max(eased * 2 - 1, 0);

      // At rest on the hero the points give way to the photo; scrolling hands
      // the picture back to the points before they set off.
      let resolved = 0;
      if (photoLoaded && settled && leaving < 1) {
        const since = (now - Math.max(photoLoaded, settled)) / 1000 / RESOLVE;
        const arrived = still ? 1 : Math.min(Math.max(since, 0), 1);
        const stay = 1 - leaving;
        resolved = arrived * arrived * (3 - 2 * arrived) * stay * stay * (3 - 2 * stay);
      }
      photo.visible = resolved > 0;
      photoMaterial.uniforms.uOpacity.value = resolved * photoOpacity;
      u.uOpacity.value = baseOpacity * (fadeA + (fadeB - fadeA) * fadeAt) * (1 - resolved);

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // A figure that follows its section is sized and placed by that section.
      const perPixel = viewHeight / h;
      cloud.scale.setScalar(
        between((s) => (s.shape.follows ? (s.slotHeight * perPixel) / s.shape.follows : narrow ? 0.72 : 1)),
      );
      cloud.position.x = between((s) => (narrow ? 0 : s.shape.anchor)) * halfWidth;
      cloud.position.y = between((s) =>
        s.shape.follows
          ? Math.min(Math.max((window.scrollY + h / 2 - s.slotY) * perPixel, -viewHeight), viewHeight)
          : s.shape.lift,
      );

      const turn = (s: Stop) => {
        const shape = s.shape;
        if (still) return shape.spins ? 0.4 : 0;
        return shape.spins ? time * (shape.spinRate ?? 0.12) : Math.sin(time * 0.45) * (shape.sway ?? 0.32);
      };
      const steer = between((s) => (s.shape.follows ? 0 : 1));
      cloud.rotation.y = between(turn) + pointer.x * 0.18 * steer;
      cloud.rotation.x = between((s) => s.shape.tilt) + pointer.y * 0.12 * steer;

      renderer.render(scene, camera);
    }
    render();

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      remeasure.disconnect();
      geometry.dispose();
      material.dispose();
      photo.geometry.dispose();
      photoMaterial.uniforms.uMap.value?.dispose();
      photoMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
