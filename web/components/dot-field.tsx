'use client';

import { type CSSProperties, useEffect, useRef } from 'react';
import { coverRadius, dotsOf, drawing, fieldRadius, grid } from '@/lib/dots';

const rows = Array.from({ length: grid.rows }, (_, index) => index - grid.top);
const across = `M${-grid.reach} 0H${grid.reach}`;
const LAYERS = ['cover', 'field', 'paper', 'ink', 'pop'] as const;
const ENTER_MS = 1100;
/** The finished picture fades in by itself after this long. Matches dots-in in global.css. */
const PATIENCE_MS = 1500;

/**
 * The site's drawing in a field of dots that breaks up into the page.
 * The SVG is the finished picture and all that shows without scripts or with reduced motion.
 * Otherwise a canvas takes over: the dots assemble, then part around the pointer.
 */
export function DotField() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!root.current || !canvas.current) return;
    return animate(root.current, canvas.current);
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="dots"
      style={{ '--rows': grid.rows, '--across': grid.across } as CSSProperties}
    >
      <svg
        viewBox={`${-grid.reach} ${-grid.top - 0.5} ${grid.reach * 2} ${grid.rows}`}
        fill="none"
        strokeLinecap="round"
      >
        <rect
          x={-grid.reach}
          y={-grid.top - 1}
          width={grid.reach * 2}
          height={grid.top + grid.fadeFrom + 1}
          className="fill-field"
        />
        {/* Dashes of no length with round ends: one line draws a whole row of dots. */}
        {(['cover', 'field'] as const).map((layer) => (
          <g key={layer} data-layer={layer} strokeDasharray="0 1">
            {rows.map((row) => {
              const radius = layer === 'cover' ? coverRadius(row) : fieldRadius(row);
              return radius > 0.01 ? (
                <path
                  key={row}
                  d={across}
                  transform={`translate(0 ${row})`}
                  strokeWidth={(radius * 2).toFixed(2)}
                />
              ) : null;
            })}
          </g>
        ))}
        {drawing.map(({ role, d, radius }) => (
          <path
            key={role}
            data-layer={role}
            d={d}
            strokeWidth={radius * 2}
            transform={`translate(${grid.left} 0)`}
          />
        ))}
      </svg>
      <canvas ref={canvas} />
      {/* Where the solid colour ends. The header watches it. */}
      <span data-field-end style={{ top: `${((grid.top + grid.fadeFrom) / grid.rows) * 100}%` }} />
    </div>
  );
}

interface Dots {
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  /** 0 to 1: when this dot arrives. */
  wait: Float32Array;
}

function pack(list: [x: number, y: number, r: number][], wait: (x: number, y: number) => number): Dots {
  return {
    x: Float32Array.from(list, ([x]) => x),
    y: Float32Array.from(list, ([, y]) => y),
    r: Float32Array.from(list, ([, , r]) => r),
    wait: Float32Array.from(list, ([x, y]) => wait(x, y)),
  };
}

function animate(root: HTMLDivElement, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  const hero = root.closest('section');
  if (!context || !hero) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const drawn = drawing.map(({ d, radius }) =>
    dotsOf(d).map(([x, y]): [number, number, number] => [x + grid.left, y, radius]),
  );
  const taken = new Set(drawn.flat().map(([x, y]) => `${x},${y}`));
  const middle = grid.fadeFrom / 2;
  const layers = {} as Record<(typeof LAYERS)[number], Dots>;
  const pointer = { x: 0, y: 0, toX: 0, toY: 0, force: 0, toForce: 0 };
  const colorOf = (selector: string, property: string) =>
    getComputedStyle(root.querySelector(selector)!).getPropertyValue(property);
  const solid = colorOf('rect', 'fill');
  const colors = Object.fromEntries(
    LAYERS.map((layer) => [layer, colorOf(`[data-layer=${layer}]`, 'stroke')]),
  ) as Record<(typeof LAYERS)[number], string>;
  let ripples: { x: number; y: number; at: number }[] = [];
  let size = { width: 0, height: 0, gap: 1 };
  // Someone who already sees the finished picture does not watch it fall apart again.
  let entered = performance.now() > PATIENCE_MS ? -Infinity : performance.now();
  let last = 0;
  let frame = 0;
  let visible = false;

  const measure = () => {
    const gap = root.offsetHeight / grid.rows;
    const ratio = Math.min(2, window.devicePixelRatio);
    size = { width: root.offsetWidth, height: root.offsetHeight, gap };
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    context.setTransform(
      gap * ratio,
      0,
      0,
      gap * ratio,
      canvas.width / 2,
      (grid.top + 0.5) * gap * ratio,
    );
    const reach = Math.ceil(size.width / gap / 2) + 1;
    const fill = (from: (row: number) => number, skipDrawn: boolean) => {
      const dots: [number, number, number][] = [];
      for (const row of rows) {
        const radius = from(row);
        if (radius <= 0.01) continue;
        for (let x = -reach; x <= reach; x++)
          if (!skipDrawn || !taken.has(`${x},${row}`)) dots.push([x, row, radius]);
      }
      return dots;
    };
    const wave = (x: number, y: number) =>
      Math.min(1, Math.hypot(x, (y - middle) * 1.4) / Math.min(reach * 1.1, 70));
    layers.cover = pack(fill(coverRadius, false), () => 0);
    layers.field = pack(fill(fieldRadius, true), wave);
    (['paper', 'ink', 'pop'] as const).forEach((role, index) => {
      layers[role] = pack(drawn[index]!, (x, y) => 0.15 + wave(x, y) * 0.5 + ((x * 7 + y * 13) & 7) * 0.02);
    });
  };

  const draw = (now: number) => {
    root.dataset.live = '';
    const step = Math.min(3, (now - last) / 16.67);
    last = now;
    const ease = 1 - 0.82 ** step;
    pointer.x += (pointer.toX - pointer.x) * ease;
    pointer.y += (pointer.toY - pointer.y) * ease;
    pointer.force += (pointer.toForce - pointer.force) * ease * 0.6;
    ripples = ripples.filter(({ at }) => now - at < 1300);
    const age = (now - entered) / ENTER_MS;

    context.clearRect(-size.width, -size.height, size.width * 2, size.height * 2);
    context.fillStyle = solid;
    context.fillRect(-size.width, -grid.top - 1, size.width * 2, grid.top + grid.fadeFrom + 1);

    const lit = new Path2D();
    for (const layer of LAYERS) {
      const { x, y, r, wait } = layers[layer];
      const onField = layer === 'field';
      const path = new Path2D();
      for (let i = 0; i < x.length; i++) {
        let px = x[i]!;
        let py = y[i]!;
        let radius = r[i]!;
        let glow = 0;

        if (layer !== 'cover') {
          if (age < 1.7) {
            const t = Math.max(0, Math.min(1, (age - wait[i]!) / 0.7));
            if (t === 0) continue;
            const away = (1 - t) ** 3;
            radius *= onField ? t : Math.min(1, t * 1.6);
            if (!onField) {
              // The drawing arrives from a scatter around its own place.
              px += Math.sin(px * 12.9 + py * 78.2) * 26 * away;
              py += (Math.cos(px * 39.3 + py * 11.1) * 12 + 10) * away;
            }
          }
          if (pointer.force > 0.01) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const near = dx * dx + dy * dy;
            if (near < 169) {
              const distance = Math.sqrt(near) || 1;
              const pull = (1 - distance / 13) ** 2 * pointer.force;
              px += (dx / distance) * pull * 4.2;
              py += (dy / distance) * pull * 4.2;
              glow = pull * 1.7;
            }
          }
          for (const ripple of ripples) {
            const t = (now - ripple.at) / 1300;
            const dx = px - ripple.x;
            const dy = py - ripple.y;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            const edge = 1 - Math.abs(distance - t * 75) / 7;
            if (edge > 0) {
              const push = edge * edge * (1 - t) * 1.8;
              px += (dx / distance) * push;
              py += (dy / distance) * push;
              glow = Math.max(glow, push * 0.7);
            }
          }
          if (onField && glow > 0) radius = Math.min(0.5, radius * (1 + glow * 1.6));
        }
        const into = onField && glow > 0.32 && y[i]! < grid.fadeFrom ? lit : path;
        into.moveTo(px + radius, py);
        into.arc(px, py, radius, 0, 6.2832);
      }
      context.fillStyle = colors[layer];
      context.fill(path);
      if (onField) {
        context.fillStyle = colors.pop;
        context.fill(lit);
      }
    }

    const moving =
      age < 1.7 ||
      ripples.length > 0 ||
      Math.abs(pointer.toForce - pointer.force) > 0.01 ||
      Math.hypot(pointer.toX - pointer.x, pointer.toY - pointer.y) > 0.02;
    frame = moving ? requestAnimationFrame(draw) : 0;
  };

  /** Draws until everything has settled, then costs nothing. */
  const wake = () => {
    if (frame || !visible || still.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };
  const sleep = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const place = (event: PointerEvent) => {
    const box = root.getBoundingClientRect();
    return {
      x: (event.clientX - box.left - size.width / 2) / size.gap,
      y: (event.clientY - box.top) / size.gap - grid.top - 0.5,
    };
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const { x, y } = place(event);
    if (pointer.force < 0.02) Object.assign(pointer, { x, y });
    Object.assign(pointer, { toX: x, toY: y, toForce: 1 });
    wake();
  };
  const leave = () => {
    pointer.toForce = 0;
    wake();
  };
  const tap = (event: PointerEvent) => {
    if (!root.contains(event.target as Node)) return;
    ripples.push({ ...place(event), at: performance.now() });
    wake();
  };
  const settle = () => {
    sleep();
    if (still.matches) root.removeAttribute('data-live');
    wake();
  };

  const repaint = () => {
    measure();
    if (still.matches) return;
    sleep();
    draw(performance.now());
  };
  const resize = new ResizeObserver(repaint);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (visible) wake();
    else sleep();
  });
  // Moving to a sharper screen changes the pixels but not the size.
  let screen = window.matchMedia('all');
  const resharpen = () => {
    screen.removeEventListener('change', resharpen);
    screen = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    screen.addEventListener('change', resharpen);
    repaint();
  };

  measure();
  if (still.matches) entered = -Infinity;
  settle();
  resharpen();
  resize.observe(root);
  seen.observe(root);
  still.addEventListener('change', settle);
  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerleave', leave);
  hero.addEventListener('pointerdown', tap, { passive: true });
  return () => {
    sleep();
    resize.disconnect();
    seen.disconnect();
    screen.removeEventListener('change', resharpen);
    still.removeEventListener('change', settle);
    hero.removeEventListener('pointermove', move);
    hero.removeEventListener('pointerleave', leave);
    hero.removeEventListener('pointerdown', tap);
  };
}
