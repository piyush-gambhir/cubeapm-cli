'use client';

import { type CSSProperties, type PointerEvent, type ReactNode, useEffect, useRef } from 'react';

/** Resting places. x is in stage widths from the middle, y in card heights from the top. */
const WIDE = [
  { x: -0.41, y: 0.17, rx: 16, ry: 16, rz: -13 },
  { x: -0.245, y: 0.3, rx: 20, ry: -10, rz: 7 },
  { x: -0.08, y: 0.06, rx: 12, ry: 12, rz: -5 },
  { x: 0.09, y: 0.27, rx: 18, ry: -12, rz: 8 },
  { x: 0.255, y: 0.08, rx: 14, ry: 10, rz: -8 },
  { x: 0.42, y: 0.25, rx: 18, ry: -16, rz: 12 },
];
const TALL = [
  { x: -0.31, y: 0.1, rx: 16, ry: 14, rz: -12 },
  { x: 0.02, y: 0, rx: 18, ry: -10, rz: 5 },
  { x: 0.34, y: 0.12, rx: 12, ry: 12, rz: 12 },
  { x: -0.24, y: 0.86, rx: 18, ry: -12, rz: 8 },
  { x: 0.09, y: 0.8, rx: 14, ry: 10, rz: -6 },
  { x: 0.38, y: 0.92, rx: 18, ry: -16, rz: -11 },
];
const FALL_MS = 1100;

/** Six cards spread over the bottom of the hero. Grab one and throw it. */
export function CardFan({ cards }: { cards: ReactNode[] }) {
  const root = useRef<HTMLDivElement>(null);
  const bodies = useRef(
    cards.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      vs: 0,
      held: false,
      pointer: 0,
      px: 0,
      py: 0,
      at: 0,
    })),
  );
  const top = useRef(cards.length);

  useEffect(() => {
    const stage = root.current;
    if (!stage) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia('(max-width: 639px)');
    const elements = [...stage.children] as HTMLElement[];
    const hero = stage.closest('section')!;
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const opened = performance.now();
    let size = { w: 1, card: 1, above: 0, below: 0 };
    let last = opened;
    let frame = 0;
    let visible = false;

    const measure = () => {
      const box = stage.getBoundingClientRect();
      const around = hero.getBoundingClientRect();
      size = {
        w: box.width,
        card: elements[0]!.offsetHeight,
        above: box.top - around.top,
        below: around.bottom - box.top,
      };
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      // Motion is measured in 60ths of a second, so fast screens do not run it faster.
      const step = Math.min(3, (now - last) / 16.67);
      last = now;
      look.x += (look.tx - look.x) * 0.06 * step;
      look.y += (look.ty - look.y) * 0.06 * step;
      const spots = phone.matches ? TALL : WIDE;

      elements.forEach((element, index) => {
        const body = bodies.current[index]!;
        const spot = spots[index % spots.length]!;
        const restX = spot.x * size.w;
        const restY = (spot.y + 0.5) * size.card;
        if (!body.held) {
          body.x += body.vx * step;
          body.y += body.vy * step;
          body.vx *= 0.95 ** step;
          body.vy *= 0.95 ** step;
          // The edges of the hero bounce a card back.
          const x = restX + body.x;
          const y = restY + body.y;
          if (Math.abs(x) > size.w / 2 - 20 && x * body.vx > 0) body.vx *= -0.6;
          if ((y < 90 - size.above && body.vy < 0) || (y > size.below - 40 && body.vy > 0))
            body.vy *= -0.6;
          // A card let go outside the hero slides back in.
          const inX = Math.max(20 - size.w / 2, Math.min(size.w / 2 - 20, x));
          const inY = Math.max(90 - size.above, Math.min(size.below - 40, y));
          body.x += (inX - x) * 0.15 * step;
          body.y += (inY - y) * 0.15 * step;
        }
        body.spin += body.vs * step;
        body.vs *= 0.95 ** step;
        if (Math.abs(body.vs) < 1.2)
          body.spin += (Math.round(body.spin / 360) * 360 - body.spin) * 0.08 * step;

        const fall = 1 - Math.min(1, Math.max(0, (now - opened - index * 90) / FALL_MS));
        const drop = fall ** 3;
        const drift = Math.sin(now / 1400 + index * 1.7) * 6;
        const depth = 0.5 + index * 0.16;
        element.style.transform =
          `translate(-50%, -50%) perspective(1500px) translate3d(${restX + body.x + look.x * 24 * depth}px, ` +
          `${restY + body.y + drift + look.y * 14 * depth + drop * size.below * 1.2}px, ${body.held ? 90 : 0}px) ` +
          `rotateX(${spot.rx + drop * 40 - look.y * 8}deg) rotateY(${spot.ry + body.spin + look.x * 12}deg) ` +
          `rotateZ(${spot.rz + drop * (index % 2 ? 40 : -40) + Math.max(-18, Math.min(18, body.vx * 0.5))}deg)`;
      });
    };

    const point = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      look.tx = event.clientX / window.innerWidth - 0.5;
      look.ty = event.clientY / window.innerHeight - 0.5;
    };
    const resize = new ResizeObserver(measure);
    const run = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (still.matches) {
        elements.forEach((element) => {
          element.style.transform = '';
        });
        bodies.current.forEach((body) => {
          body.held = false;
        });
      } else if (visible) frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      run();
    });
    measure();
    resize.observe(hero);
    seen.observe(hero);
    still.addEventListener('change', run);
    window.addEventListener('pointermove', point, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      still.removeEventListener('change', run);
      window.removeEventListener('pointermove', point);
    };
  }, []);

  const grab = (event: PointerEvent<HTMLDivElement>, index: number) => {
    if (event.button !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (bodies.current[index]!.held) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.style.zIndex = String(++top.current);
    Object.assign(bodies.current[index]!, {
      held: true,
      pointer: event.pointerId,
      vx: 0,
      vy: 0,
      px: event.clientX,
      py: event.clientY,
      at: event.timeStamp,
    });
  };

  const pull = (event: PointerEvent, index: number) => {
    const body = bodies.current[index]!;
    if (!body.held || body.pointer !== event.pointerId) return;
    const [dx, dy] = [event.clientX - body.px, event.clientY - body.py];
    const steps = Math.max(0.5, (event.timeStamp - body.at) / 16.67);
    body.x += dx;
    body.y += dy;
    body.vx = body.vx * 0.5 + (dx / steps) * 0.5;
    body.vy = body.vy * 0.5 + (dy / steps) * 0.5;
    Object.assign(body, { px: event.clientX, py: event.clientY, at: event.timeStamp });
  };

  const release = (event: PointerEvent, index: number) => {
    const body = bodies.current[index]!;
    if (!body.held || body.pointer !== event.pointerId) return;
    body.held = false;
    // A card that was held still drops where it is.
    if (event.timeStamp - body.at > 80) body.vx = body.vy = 0;
    if (Math.hypot(body.vx, body.vy) > 14) body.vs = Math.sign(body.vx || 1) * 19;
  };

  return (
    <div ref={root} aria-hidden className="fan">
      {cards.map((card, index) => {
        const [wide, tall] = [WIDE[index % WIDE.length]!, TALL[index % TALL.length]!];
        return (
          <div
            key={index}
            className="fan-card"
            style={
              {
                zIndex: index + 1,
                '--x': wide.x,
                '--y': wide.y,
                '--turn': `${wide.rz}deg`,
                '--tall-x': tall.x,
                '--tall-y': tall.y,
                '--tall-turn': `${tall.rz}deg`,
              } as CSSProperties
            }
            onPointerDown={(event) => grab(event, index)}
            onPointerMove={(event) => pull(event, index)}
            onPointerUp={(event) => release(event, index)}
            onPointerCancel={(event) => release(event, index)}
          >
            {card}
          </div>
        );
      })}
    </div>
  );
}
