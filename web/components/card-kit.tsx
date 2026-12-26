import type { ReactNode } from 'react';

/** Colours for the hero cards. They stay the same whatever is behind them. */
export const INK = '#17181b';
export const SOFT = '#6a6e75';
export const FAINT = '#e6e7ea';
export const NIGHT = '#1d1f24';
export const PANEL = '#2b2e35';
export const FOG = '#a3a8b1';
export const PAPER = '#fbf6ea';
export const GOOD = '#1f9d63';
export const BAD = '#e4492f';
export const SUN = '#ffc93d';
export const ACCENT = 'var(--site-accent)';
/** The site’s colour, darkened until white type reads on it. */
export const DEEP = 'color-mix(in oklab, var(--site-accent) 58%, black)';
export const TINT = 'color-mix(in oklab, var(--site-accent) 24%, white)';

/** One hero card, drawn on a 200 by 272 sheet. */
export function Sheet({ fill = '#ffffff', children }: { fill?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 272" className="block size-full" style={{ background: fill }}>
      {children}
    </svg>
  );
}

export function T({
  x = 16,
  y,
  size = 8,
  fill = INK,
  weight = 450,
  end = false,
  middle = false,
  mono = false,
  children,
}: {
  x?: number;
  y: number;
  size?: number;
  fill?: string;
  weight?: number;
  end?: boolean;
  middle?: boolean;
  mono?: boolean;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      textAnchor={middle ? 'middle' : end ? 'end' : undefined}
      letterSpacing={mono ? 0 : size > 11 ? size * -0.022 : 0}
      wordSpacing={mono ? undefined : size * 0.07}
      fontFamily={mono ? 'var(--font-mono)' : undefined}
      style={{ fill, whiteSpace: 'pre' }}
    >
      {children}
    </text>
  );
}

export function R({
  x = 0,
  y = 0,
  w,
  h,
  r = 0,
  fill = FAINT,
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  r?: number;
  fill?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} style={{ fill }} />;
}

export function Line({
  d,
  color = FAINT,
  width = 1,
  dash,
}: {
  d: string;
  color?: string;
  width?: number;
  dash?: string;
}) {
  return (
    <path
      d={d}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ fill: 'none', stroke: color }}
    />
  );
}

/** A small rounded label. */
export function Pill({
  x,
  y,
  w,
  fill,
  ink = '#ffffff',
  children,
}: {
  x: number;
  y: number;
  w: number;
  fill: string;
  ink?: string;
  children: ReactNode;
}) {
  return (
    <>
      <R x={x} y={y} w={w} h={14} r={7} fill={fill} />
      <T x={x + w / 2} y={y + 9.7} size={7.4} weight={600} fill={ink} middle>
        {children}
      </T>
    </>
  );
}

export function Tick({ x, y, s = 1, color = '#ffffff' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <path
      d={`M${x - 4.5 * s} ${y + 0.5 * s}l${3 * s} ${3 * s} ${6 * s}-${6.5 * s}`}
      strokeWidth={2.2 * s}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ fill: 'none', stroke: color }}
    />
  );
}

export function Cross({ x, y, s = 1, color = '#ffffff' }: { x: number; y: number; s?: number; color?: string }) {
  const k = 3.5 * s;
  return (
    <path
      d={`M${x - k} ${y - k}l${2 * k} ${2 * k}m0-${2 * k}l-${2 * k} ${2 * k}`}
      strokeWidth={2.2 * s}
      strokeLinecap="round"
      style={{ fill: 'none', stroke: color }}
    />
  );
}

/** The command behind the card, along its bottom edge. */
export function Command({ fill = SOFT, children }: { fill?: string; children: string }) {
  return (
    <T y={257} size={6.6} mono fill={fill}>
      {children}
    </T>
  );
}
