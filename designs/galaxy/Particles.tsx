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

type ShapeName = "portrait" | "void" | "dust" | "globe" | "code" | "stack" | "knot" | "at";

type Shape = {
  points: Float32Array;
  /** Horizontal position, as a fraction of half the visible width. */
  anchor: number;
  /** Turns continuously if true; otherwise only sways, so it stays readable. */
  spins: boolean;
  tilt: number;
  /** Vertical offset in world units, to keep a figure clear of the text. */
  lift: number;
  /** How far a figure that does not spin sways, in radians. Default 0.32. */
  sway?: number;
  /** Point size multiplier: finer points resolve more detail. Default 1. */
  grain?: number;
  /** Opacity multiplier, to let a section's own artwork lead. Default 1. */
  fade?: number;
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
 * Points sampled from the portrait in /public/galaxy/portrait.png: alpha is
 * the cut-out of the person, RGB the brightness. Lighter areas get more
 * points, so the face is drawn by density rather than by colour.
 */
async function portrait(count: number, rand: () => number, size = 4.3) {
  const img = new Image();
  img.src = "/galaxy/portrait.png";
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
  const light = new Float32Array(w * h);
  let sum = 0;
  for (let p = 0; p < w * h; p++) {
    const lum = data[p * 4] / 255;
    light[p] = lum;
    sum += (data[p * 4 + 3] / 255) * (0.035 + Math.pow(lum, 2.1));
    total[p] = sum;
  }
  if (sum === 0) return null;

  const scale = size / h;
  return fill(count, (_, out) => {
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
    // Lighter areas sit a little forward, so the sway gives the face some relief.
    out[2] = (light[lo] - 0.5) * 0.45 + gaussian(rand) * 0.03;
  });
}

function buildShapes(count: number): Record<ShapeName, Shape> {
  const rand = mulberry32(20261224);
  return {
    // Scattered until the photo has loaded; see the effect below.
    portrait: { points: dust(count, rand), anchor: 0.42, spins: false, tilt: 0, lift: -0.1, sway: 0.14, grain: 0.62 },
    void: { points: dust(count, rand), anchor: 0, spins: true, tilt: 0.2, lift: 0, fade: 0.16 },
    dust: { points: dust(count, rand), anchor: 0, spins: true, tilt: 0.2, lift: 0 },
    globe: { points: globe(count, rand), anchor: -0.5, spins: true, tilt: 0.35, lift: 0 },
    code: { points: glyph("</>", count, rand, 4.6), anchor: 0.5, spins: false, tilt: 0, lift: 0 },
    stack: { points: stack(count, rand), anchor: -0.5, spins: true, tilt: 0.45, lift: 0.2 },
    knot: { points: knot(count, rand), anchor: 0.15, spins: true, tilt: 0.2, lift: -0.3 },
    at: { points: glyph("@", count, rand, 5.2), anchor: 0.42, spins: false, tilt: 0, lift: -0.55 },
  };
}

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aSeed;
  attribute vec3 aColor;
  uniform float uMix;
  uniform float uTime;
  uniform float uSize;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Each point leaves a little earlier or later than its neighbours.
    float m = smoothstep(0.0, 1.0, clamp((uMix - aSeed.w * 0.3) / 0.7, 0.0, 1.0));
    vec3 p = mix(aFrom, aTo, m);
    // Mid-flight the figure bursts apart, then pulls back together.
    p += aSeed.xyz * sin(m * 3.14159) * 1.15;
    p += 0.018 * vec3(
      sin(uTime * 0.9 + aSeed.w * 40.0),
      cos(uTime * 0.7 + aSeed.x * 40.0),
      sin(uTime * 0.8 + aSeed.y * 40.0)
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.4 + aSeed.w * aSeed.w * 1.1) / -mv.z;
    vColor = aColor;
    vAlpha = 0.55 + 0.45 * sin(uTime * 1.3 + aSeed.w * 60.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uOpacity;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.18, d);
    if (disc < 0.02) discard;
    gl_FragColor = vec4(vColor * 1.12, disc * vAlpha * uOpacity);
  }
`;

const EMBER = [new THREE.Color("#ffa51f"), new THREE.Color("#ffd666")];
const ION = [new THREE.Color("#3b9dff"), new THREE.Color("#8fd2ff")];
const WHITE = new THREE.Color("#ffffff");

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
    const count = small ? 10000 : 26000;
    const shapes = buildShapes(count);

    const rand = mulberry32(7);
    const seeds = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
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
      colors.set([color.r, color.g, color.b], i * 3);
    }

    const geometry = new THREE.BufferGeometry();
    const from = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const to = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    geometry.setAttribute("position", new THREE.BufferAttribute(shapes.dust.points, 3));
    geometry.setAttribute("aFrom", from);
    geometry.setAttribute("aTo", to);
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMix: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: 1 },
        uOpacity: { value: small ? 0.55 : 0.9 },
      },
    });

    const cloud = new THREE.Points(geometry, material);
    cloud.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(cloud);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 6;

    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // --- which figures, and where on the page they belong --------------
    let stops: { y: number; shape: Shape }[] = [];
    function measure() {
      stops = [...document.querySelectorAll<HTMLElement>("[data-shape]")]
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            y: rect.top + window.scrollY + rect.height / 2,
            shape: shapes[el.dataset.shape as ShapeName] ?? shapes.dust,
          };
        })
        .sort((a, b) => a.y - b.y);
    }

    let halfWidth = 1;
    let baseSize = 1;
    const baseOpacity = small ? 0.55 : 0.9;
    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfWidth = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      baseSize = h * 0.036 * renderer.getPixelRatio();
      cloud.scale.setScalar(w < h ? 0.72 : 1);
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

    let segment = -1;
    let frame = 0;
    let gone = false;

    portrait(count, mulberry32(11)).then((points) => {
      if (gone || !points) return;
      shapes.portrait.points = points;
      segment = -1; // re-upload whichever pair of figures is on screen
    });
    const start = performance.now();

    function render() {
      frame = requestAnimationFrame(render);
      if (stops.length === 0) return;
      const time = (performance.now() - start) / 1000;

      // Position between the two nearest figures.
      const y = window.scrollY + window.innerHeight / 2;
      let i = 0;
      while (i < stops.length - 2 && y > stops[i + 1].y) i++;
      const a = stops[i];
      const b = stops[Math.min(i + 1, stops.length - 1)];
      const span = Math.max(b.y - a.y, 1);
      // Hold each figure for a while around its section, travel in between.
      const raw = Math.min(Math.max((y - a.y) / span, 0), 1);
      const mix = Math.min(Math.max((raw - 0.22) / 0.56, 0), 1);

      if (i !== segment) {
        segment = i;
        from.array.set(a.shape.points);
        to.array.set(b.shape.points);
        from.needsUpdate = true;
        to.needsUpdate = true;
      }

      const eased = mix * mix * (3 - 2 * mix);
      material.uniforms.uMix.value = mix;
      material.uniforms.uTime.value = still ? 0 : time;

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      const narrow = window.innerWidth < window.innerHeight;
      const anchor = narrow ? 0 : a.shape.anchor + (b.shape.anchor - a.shape.anchor) * eased;
      cloud.position.x = anchor * halfWidth;
      cloud.position.y = a.shape.lift + (b.shape.lift - a.shape.lift) * eased;

      const turn = (shape: Shape) =>
        still ? (shape.spins ? 0.4 : 0) : shape.spins ? time * 0.12 : Math.sin(time * 0.45) * (shape.sway ?? 0.32);
      cloud.rotation.y = turn(a.shape) + (turn(b.shape) - turn(a.shape)) * eased + pointer.x * 0.18;
      cloud.rotation.x = a.shape.tilt + (b.shape.tilt - a.shape.tilt) * eased + pointer.y * 0.12;

      const between = (pick: (shape: Shape) => number) => pick(a.shape) + (pick(b.shape) - pick(a.shape)) * eased;
      material.uniforms.uSize.value = baseSize * between((shape) => shape.grain ?? 1);
      material.uniforms.uOpacity.value = baseOpacity * between((shape) => shape.fade ?? 1);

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
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
