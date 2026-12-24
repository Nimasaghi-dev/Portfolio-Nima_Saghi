"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

/*
 * Matrix-style digital rain.
 *
 * The rain is one field of falling columns, drawn through two canvases that
 * sit one above the other in the page: "head" fills the hero, "tail" hangs
 * below it over the start of the next section. Both read the same field, so
 * a column that leaves the bottom of the hero carries on in the tail.
 */

type Part = "head" | "tail";

type View = {
  canvas: HTMLCanvasElement;
  part: Part;
  /** In or near the window. */
  near: boolean;
  /** Extra condition; the hero only rains once its code side shows. */
  enabled?: () => boolean;
  /** False once the canvas has been wiped, so an idle view is cleared once. */
  dirty: boolean;
};

type Drop = { head: number; length: number; speed: number };

const GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789<>/=+*";
/** Milliseconds between steps: the rain moves a whole row at a time. */
const STEP = 58;

const views = new Set<View>();
const field = { cell: 18, cols: 0, rows: 0, headHeight: 0, tick: 0, drops: [] as Drop[][] };
let frame = 0;
let last = 0;

function hash(a: number, b: number, c: number) {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function newDrop(rows: number, anywhere: boolean): Drop {
  return {
    head: anywhere ? Math.random() * rows * 2 - rows : -Math.random() * rows * 0.7,
    length: 8 + Math.floor(Math.random() * 22),
    speed: Math.random() < 0.3 ? 0.5 : 1,
  };
}

/** Sizes the field to the window and the canvases that are mounted. */
function layout() {
  const heights = { head: window.innerHeight, tail: 0 };
  for (const view of views) heights[view.part] = view.canvas.clientHeight;
  const cell = window.innerWidth < 768 ? 14 : 18;
  const cols = Math.ceil(window.innerWidth / cell);
  const rows = Math.ceil((heights.head + heights.tail) / cell);
  field.headHeight = heights.head;
  if (cell === field.cell && cols === field.cols && rows === field.rows) return;
  Object.assign(field, { cell, cols, rows });
  field.drops = Array.from({ length: cols }, () => [newDrop(rows, true), newDrop(rows, true)]);
}

function step() {
  field.tick++;
  for (const column of field.drops) {
    for (let i = 0; i < column.length; i++) {
      const drop = column[i];
      drop.head += drop.speed;
      if (drop.head - drop.length > field.rows) column[i] = newDrop(field.rows, false);
    }
  }
}

function draw(view: View) {
  const { canvas } = view;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ratio = Math.min(window.devicePixelRatio, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  view.dirty = true;

  const { cell, tick } = field;
  // The tail starts where the head stops, to the pixel: rows stay on one grid
  // across the join, and a glyph cut off by the head is finished by the tail.
  const offset = view.part === "tail" ? field.headHeight : 0;
  const first = Math.floor(offset / cell);
  const lastRow = Math.ceil((offset + h) / cell);
  ctx.font = `${cell - 2}px ui-monospace, "MS Gothic", "Osaka-Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  for (let col = 0; col < field.drops.length; col++) {
    const x = col * cell + cell / 2;
    for (const drop of field.drops[col]) {
      const head = Math.floor(drop.head);
      for (let k = 0; k < drop.length; k++) {
        const row = head - k;
        if (row < first || row >= lastRow) continue;
        // Each cell keeps its glyph for a while, then flips to another.
        const flip = Math.floor((tick + (hash(col, row, 7) % 40)) / (10 + (hash(col, row, 3) % 30)));
        const glyph = GLYPHS[hash(col, row, flip) % GLYPHS.length];
        const fade = 1 - k / drop.length;
        ctx.globalAlpha = k === 0 ? 1 : fade * fade * 0.85;
        ctx.fillStyle = k === 0 ? "#e4ffec" : "#1edc5a";
        ctx.fillText(glyph, x, row * cell - offset);
      }
    }
  }
  ctx.globalAlpha = 1;
}

function wipe(view: View) {
  if (!view.dirty) return;
  view.canvas.getContext("2d")?.clearRect(0, 0, view.canvas.width, view.canvas.height);
  view.dirty = false;
}

function loop(now: number) {
  let any = false;
  for (const view of views) any ||= view.near;
  if (!any) {
    frame = 0; // nothing on screen: stop until a canvas comes back
    return;
  }
  frame = requestAnimationFrame(loop);
  if (now - last < STEP) return;
  last = now;
  step();
  for (const view of views) {
    if (view.near && (view.enabled?.() ?? true)) draw(view);
    else wipe(view);
  }
}

function wake() {
  if (!frame) frame = requestAnimationFrame(loop);
}

function mount(canvas: HTMLCanvasElement, part: Part, enabled?: () => boolean) {
  const view: View = { canvas, part, near: false, enabled, dirty: false };
  views.add(view);
  layout();

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const paint = () => {
    layout();
    if (still) draw(view);
  };
  if (still) draw(view); // one frozen frame, no animation

  const seen = new IntersectionObserver(
    ([entry]) => {
      view.near = entry.isIntersecting;
      if (view.near && !still) wake();
    },
    { rootMargin: "20% 0px" },
  );
  seen.observe(canvas);
  window.addEventListener("resize", paint);

  return () => {
    views.delete(view);
    seen.disconnect();
    window.removeEventListener("resize", paint);
  };
}

export function Rain({
  part,
  when,
  className,
}: {
  part: Part;
  /** Rain only while this value is above zero. */
  when?: MotionValue<number>;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return mount(ref.current, part, when ? () => when.get() > 0.004 : undefined);
  }, [part, when]);

  return <canvas ref={ref} aria-hidden className={className} />;
}

/**
 * The end of the hero's rain: goes directly after the hero, takes no room,
 * and lets the columns run on over the top of the next section as they fade.
 */
export function RainTail() {
  return (
    <div aria-hidden className="pointer-events-none relative z-0 h-0">
      <Rain
        part="tail"
        className="absolute inset-x-0 top-0 block h-[72vh] w-full opacity-55 [mask-image:linear-gradient(#000_8%,transparent_96%)]"
      />
    </div>
  );
}
