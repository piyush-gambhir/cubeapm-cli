import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** What a scene knows: which request is playing and how many commands have answered. */
export interface SceneProps {
  session: number;
  step: number;
  done: boolean;
}

export type Tone = 'ink' | 'soft' | 'line' | 'raised' | 'page' | 'accent' | 'brand' | 'good' | 'bad';

const tone = (name: Tone) => `var(--${name === 'accent' ? 'site-accent' : name})`;

export function Canvas({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 480 360" aria-hidden="true" className="scene block w-full">
      {children}
    </svg>
  );
}

/** One request’s drawing. Only the active one shows. */
export function View({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <g className="scene-view" style={{ opacity: on ? 1 : 0 }}>
      {children}
    </g>
  );
}

/** A group that glides to wherever it is told to be. */
export function Move({
  x = 0,
  y = 0,
  scale = 1,
  show = true,
  delay = 0,
  className,
  children,
}: {
  x?: number;
  y?: number;
  scale?: number;
  show?: boolean;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <g
      className={cn('scene-move', className)}
      style={{
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
        opacity: show ? 1 : 0,
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </g>
  );
}

export function Text({
  x = 0,
  y = 0,
  size = 14,
  color = 'ink',
  anchor,
  bold = false,
  mono = false,
  children,
}: {
  x?: number;
  y?: number;
  size?: number;
  color?: Tone;
  anchor?: 'middle' | 'end';
  bold?: boolean;
  mono?: boolean;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={tone(color)}
      textAnchor={anchor}
      fontWeight={bold ? 600 : 450}
      fontFamily={mono ? 'var(--font-mono)' : undefined}
    >
      {children}
    </text>
  );
}

export function Box({
  x = 0,
  y = 0,
  w,
  h,
  r = 10,
  fill = 'raised',
  stroke,
  dashed = false,
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  r?: number;
  fill?: Tone | 'none';
  stroke?: Tone;
  dashed?: boolean;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      className="scene-fill"
      style={{ fill: fill === 'none' ? 'transparent' : tone(fill), stroke: stroke ? tone(stroke) : 'transparent' }}
      strokeWidth="1.5"
      strokeDasharray={dashed ? '5 5' : undefined}
    />
  );
}

/** A line that draws itself. */
export function Draw({
  d,
  on,
  color = 'brand',
  width = 2.5,
  delay = 0,
  time = 900,
}: {
  d: string;
  on: boolean;
  color?: Tone;
  width?: number;
  delay?: number;
  time?: number;
}) {
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={tone(color)}
      strokeWidth={width}
      strokeLinejoin="round"
      className="scene-draw"
      style={{
        strokeDashoffset: on ? 0 : 1,
        opacity: on ? 1 : 0,
        transitionDuration: `${on ? time : 0}ms, 150ms`,
        transitionDelay: `${on ? delay : 0}ms`,
      }}
    />
  );
}

/** A bar that grows from its left edge, or from its base when `up` is set. */
export function Grow({
  x,
  y,
  w,
  h,
  on,
  color = 'accent',
  up = false,
  delay = 0,
  r = 4,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  on: boolean;
  color?: Tone;
  up?: boolean;
  delay?: number;
  r?: number;
}) {
  const style: CSSProperties = {
    fill: tone(color),
    transform: on ? 'none' : up ? 'scaleY(0)' : 'scaleX(0)',
    transformOrigin: up ? 'bottom' : 'left',
    transitionDelay: `${on ? delay : 0}ms`,
  };
  return <rect x={x} y={y} width={w} height={h} rx={r} className="scene-grow" style={style} />;
}

/** A round badge with a tick or a cross. */
export function Badge({
  x = 0,
  y = 0,
  kind,
  r = 11,
}: {
  x?: number;
  y?: number;
  kind: 'good' | 'bad' | 'idle';
  r?: number;
}) {
  const k = r / 11;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle
        r="11"
        className="scene-fill"
        style={{ fill: kind === 'idle' ? 'var(--page)' : tone(kind), stroke: kind === 'idle' ? 'var(--line)' : 'transparent' }}
        strokeWidth="2"
      />
      {kind === 'idle' ? null : (
        <path
          d={kind === 'good' ? 'M-4.5 .5-1.5 3.5 4.5-3' : 'M-3.5-3.5 3.5 3.5M3.5-3.5-3.5 3.5'}
          fill="none"
          stroke="var(--page)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

/** A dot that keeps travelling along a path while the scene is playing. */
export function Traveller({
  path,
  on,
  delay = 0,
  time = 2200,
  r = 5,
  color = 'brand',
}: {
  path: string;
  on: boolean;
  delay?: number;
  time?: number;
  r?: number;
  color?: Tone;
}) {
  return (
    <circle
      r={r}
      fill={tone(color)}
      className="scene-travel"
      style={{
        offsetPath: `path("${path}")`,
        animationDuration: `${time}ms`,
        animationDelay: `${delay}ms`,
        display: on ? undefined : 'none',
      }}
    />
  );
}
