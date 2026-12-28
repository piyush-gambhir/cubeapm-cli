'use client';

import {
  type CSSProperties,
  Fragment,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Check, Copy, Shuffle } from 'lucide-react';
import { copy } from '@/components/copy-button';
import { cards } from '@/lib/cards';
import { cn } from '@/lib/utils';

/** Resting places on a wide screen: x in stage widths from the middle, y in card heights. */
const SPOTS = [
  { x: -0.392, y: 0.05, turn: -5 },
  { x: -0.196, y: -0.045, turn: 3 },
  { x: 0, y: 0.045, turn: -2 },
  { x: 0.196, y: -0.04, turn: 3.5 },
  { x: 0.392, y: 0.05, turn: 5 },
];
/** On a narrow screen the cards form a pile. Only the tilt differs. */
const PILE = [-2, 4, -6, 6, -3];

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  vs: number;
  held: boolean;
  /** Thrown off the pile, on its way to the bottom of it. */
  leaving: boolean;
  moved: boolean;
  pointer: number;
  /** Where this press began. */
  fromX: number;
  fromY: number;
  px: number;
  py: number;
  at: number;
}
const rest = (): Body => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  spin: 0,
  vs: 0,
  held: false,
  leaving: false,
  moved: false,
  pointer: 0,
  fromX: 0,
  fromY: 0,
  px: 0,
  py: 0,
  at: 0,
});

/** The site's cards. Pick one to copy its command, or throw it. */
export function CardFan() {
  const root = useRef<HTMLUListElement>(null);
  const bodies = useRef(cards.map(rest));
  const wake = useRef(() => {});
  /** Card numbers from the bottom of the pile to the top. */
  const [order, setOrder] = useState(() => cards.map((_, index) => index).reverse());
  const pile = useRef(order);
  const quiet = useRef(false);
  const [copied, setCopied] = useState(-1);

  const reorder = (next: number[]) => {
    pile.current = next;
    setOrder(next);
  };
  const others = (index: number) => pile.current.filter((other) => other !== index);
  const raise = (index: number) => reorder([...others(index), index]);
  const sink = (index: number) => reorder([index, ...others(index)]);
  /** The top card that is not already on its way out. */
  const front = () => pile.current.findLast((index) => !bodies.current[index]!.leaving);
  const piled = () => window.matchMedia('(max-width: 71.99rem)').matches;
  const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (copied < 0) return;
    const timer = setTimeout(() => setCopied(-1), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    const stage = root.current;
    if (!stage) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const elements = [...stage.children] as HTMLElement[];
    const look = { x: 0, y: 0, toX: 0, toY: 0 };
    let size = { w: 1, h: 1, card: 1 };
    let last = 0;
    let frame = 0;
    let visible = false;

    const draw = (now: number) => {
      const step = Math.min(3, (now - last) / 16.67);
      last = now;
      look.x += (look.toX - look.x) * 0.08 * step;
      look.y += (look.toY - look.y) * 0.08 * step;
      const isPile = piled();
      let moving = Math.hypot(look.toX - look.x, look.toY - look.y) > 0.002;

      elements.forEach((element, index) => {
        const body = bodies.current[index]!;
        const spot = isPile ? { x: 0, y: 0, turn: PILE[index % PILE.length]! } : SPOTS[index % SPOTS.length]!;

        if (!body.held) {
          body.x += body.vx * step;
          body.y += body.vy * step;
          if (body.leaving) {
            if (Math.abs(body.x) > (size.w + size.card) / 2) {
              body.leaving = false;
              body.vx = body.vy = 0;
              sink(index);
            }
          } else {
            const drag = 0.94 ** step;
            body.vx *= drag;
            body.vy *= drag;
            // A pile pulls its cards back. A fan only keeps them on the stage.
            const [maxX, maxY] = isPile ? [0, 0] : [size.w / 2 - size.card * 0.4, size.h * 0.32];
            const x = spot.x * size.w + body.x;
            const y = spot.y * size.h + body.y;
            const inX = Math.max(-maxX, Math.min(maxX, x));
            const inY = Math.max(-maxY, Math.min(maxY, y));
            if (!isPile && inX !== x && x * body.vx > 0) body.vx *= -0.6;
            if (!isPile && inY !== y && y * body.vy > 0) body.vy *= -0.6;
            const back = Math.min(1, 0.16 * step);
            body.x += (inX - x) * back;
            body.y += (inY - y) * back;
            // However it was let go, a card outside the stage keeps sliding until it is back.
            moving ||= Math.hypot(inX - x, inY - y) > 0.2;
          }
        }
        body.spin += body.vs * step;
        body.vs *= 0.95 ** step;
        if (Math.abs(body.vs) < 1.2)
          body.spin += (Math.round(body.spin / 360) * 360 - body.spin) * 0.1 * step;

        moving ||=
          body.leaving ||
          body.held ||
          Math.hypot(body.vx, body.vy) > 0.05 ||
          Math.abs(body.spin % 360) > 0.05;

        const lean = Math.max(-16, Math.min(16, body.vx * 0.5));
        const depth = 0.5 + index * 0.2;
        element.style.transform =
          `translate(${body.x + (isPile ? 0 : look.x * 26 * depth)}px, ${body.y + (isPile ? 0 : look.y * 14 * depth)}px) ` +
          `perspective(1400px) rotateY(${body.spin + (isPile ? 0 : look.x * 10)}deg) rotateZ(${lean}deg)` +
          (body.held ? ' scale(1.04)' : '');
      });
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const start = () => {
      if (frame || !visible || still.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const reset = () => {
      stop();
      bodies.current = cards.map(rest);
      elements.forEach((element) => {
        element.style.transform = '';
      });
    };
    const point = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      look.toX = event.clientX / window.innerWidth - 0.5;
      look.toY = event.clientY / window.innerHeight - 0.5;
      start();
    };
    wake.current = start;

    let width = 0;
    const resize = new ResizeObserver(() => {
      size = { w: stage.offsetWidth, h: stage.offsetHeight, card: elements[0]!.offsetWidth };
      if (width && width !== size.w) reset();
      width = size.w;
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      if (visible) start();
      else stop();
    });
    resize.observe(stage);
    seen.observe(stage);
    still.addEventListener('change', reset);
    window.addEventListener('pointermove', point, { passive: true });
    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
      still.removeEventListener('change', reset);
      window.removeEventListener('pointermove', point);
    };
  }, []);

  const toss = (index: number, vx: number, vy: number) => {
    const body = bodies.current[index]!;
    if (piled()) {
      if (isStill()) return sink(index);
      const speed = Math.max(26, Math.abs(vx));
      Object.assign(body, { leaving: true, vx: Math.sign(vx || 1) * speed, vy });
    } else Object.assign(body, { vx, vy });
    wake.current();
  };

  const grab = (event: PointerEvent<HTMLElement>, index: number) => {
    const body = bodies.current[index]!;
    body.moved = false;
    if (event.button !== 0 || isStill() || body.held || body.leaving) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    Object.assign(body, {
      held: true,
      pointer: event.pointerId,
      vx: 0,
      vy: 0,
      fromX: event.clientX,
      fromY: event.clientY,
      px: event.clientX,
      py: event.clientY,
      at: event.timeStamp,
    });
    if (!piled()) raise(index);
    wake.current();
  };

  const pull = (event: PointerEvent, index: number) => {
    const body = bodies.current[index]!;
    if (!body.held || body.pointer !== event.pointerId) return;
    const [dx, dy] = [event.clientX - body.px, event.clientY - body.py];
    const steps = Math.max(0.5, (event.timeStamp - body.at) / 16.67);
    body.x += dx;
    body.y += dy;
    if (Math.hypot(event.clientX - body.fromX, event.clientY - body.fromY) > 6) body.moved = true;
    body.vx = body.vx * 0.5 + (dx / steps) * 0.5;
    body.vy = body.vy * 0.5 + (dy / steps) * 0.5;
    Object.assign(body, { px: event.clientX, py: event.clientY, at: event.timeStamp });
  };

  const release = (event: PointerEvent, index: number, cancelled = false) => {
    const body = bodies.current[index]!;
    if (!body.held || body.pointer !== event.pointerId) return;
    body.held = false;
    // A card that was held still drops where it is.
    if (cancelled || event.timeStamp - body.at > 80) body.vx = body.vy = 0;
    const far = Math.abs(body.x) > (root.current?.offsetWidth ?? 0) * 0.28;
    if (piled() && !cancelled && body.moved && (Math.abs(body.vx) > 8 || far))
      toss(index, body.vx || body.x, body.vy);
    else if (!piled() && Math.hypot(body.vx, body.vy) > 14) body.vs = Math.sign(body.vx || 1) * 19;
    wake.current();
  };

  const steer = (event: KeyboardEvent, index: number) => {
    const way = { ArrowLeft: [-22, 0], ArrowRight: [22, 0] }[event.key];
    if (!way) return;
    event.preventDefault();
    if (!piled()) {
      raise(index);
      return toss(index, way[0]!, way[1]!);
    }
    throwFront(way[0]!, way[1]!);
    // Focus follows to the next card, which is on top once this one has left.
    const next = front();
    if (next === undefined) return;
    quiet.current = true;
    root.current?.querySelectorAll('button')[next]?.focus();
    quiet.current = false;
  };

  const throwFront = (vx: number, vy: number) => {
    const index = front();
    if (index !== undefined) toss(index, vx, vy);
  };

  return (
    <>
      <ul ref={root} className="fan">
        {cards.map(({ command, fill, dark, face }, index) => (
          <li
            key={command}
            style={
              {
                zIndex: order.indexOf(index) + 1,
                '--x': SPOTS[index % SPOTS.length]!.x,
                '--y': SPOTS[index % SPOTS.length]!.y,
                '--turn': `${SPOTS[index % SPOTS.length]!.turn}deg`,
                '--pile-turn': `${PILE[index % PILE.length]!}deg`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              aria-label={`Copy ${command}`}
              className={cn('fan-card', index !== order.at(-1) && 'fan-under')}
              style={{ background: fill, color: dark ? '#ffffff' : '#17181b' }}
              onPointerDown={(event) => grab(event, index)}
              onPointerMove={(event) => pull(event, index)}
              onPointerUp={(event) => release(event, index)}
              onPointerCancel={(event) => release(event, index, true)}
              onFocus={(event) => {
                if (!quiet.current && event.currentTarget.matches(':focus-visible')) raise(index);
              }}
              onKeyDown={(event) => steer(event, index)}
              onClick={(event) => {
                // The click that ends a drag is not a pick. A key press always is.
                if (event.detail > 0 && bodies.current[index]!.moved) return;
                copy(command).then(
                  () => setCopied(index),
                  () => setCopied(-1),
                );
              }}
            >
              <svg viewBox="0 0 200 214" aria-hidden="true" className="block w-full">
                {face}
              </svg>
              <span className="fan-command">
                <code>
                  {copied === index
                    ? 'Copied'
                    : command.split(' ').map((word, at) => (
                        <Fragment key={at}>
                          <span className={word.length < 28 ? 'whitespace-nowrap' : undefined}>{word}</span>{' '}
                        </Fragment>
                      ))}
                </code>
                {copied === index ? <Check /> : <Copy />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {copied < 0 ? '' : 'Copied'}
      </p>
      <button
        type="button"
        onClick={() => throwFront(30, -4)}
        className="mx-auto mt-6 flex h-11 items-center gap-2 rounded-lg bg-raised px-5 font-medium hover:bg-lift min-[72rem]:hidden"
      >
        <Shuffle className="size-4" />
        Next card
      </button>
    </>
  );
}
