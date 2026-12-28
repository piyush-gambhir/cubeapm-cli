import type { ReactNode } from 'react';

/** Colours for the cards. */
export const INK = '#17181b';
export const SOFT = '#5c6068';
export const FOG = '#c3c8d0';
export const GOOD = '#1f9d63';
export const BAD = '#d63d24';
export const CORAL = '#ff7a5c';
export const HIGHLIGHT = 'var(--site-highlight)';
export const ACCENT = 'var(--site-accent)';
/** The site's colour, dark enough for white type. */
export const DEEP = 'oklch(from var(--site-accent) 0.36 0.09 h)';
export const DEEPER = 'oklch(from var(--site-accent) 0.28 0.07 h)';

export interface CardData {
  /** Copied when the card is picked. */
  command: string;
  fill: string;
  /** Light type for the command, on dark cards. */
  dark?: boolean;
  /** Drawn on a sheet 200 wide and 214 high. */
  face: ReactNode;
}

export function T({
  x = 16,
  y,
  size = 10,
  fill = INK,
  weight = 450,
  end = false,
  children,
}: {
  x?: number;
  y: number;
  size?: number;
  fill?: string;
  weight?: number;
  end?: boolean;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      textAnchor={end ? 'end' : undefined}
      letterSpacing={size > 11 ? size * -0.028 : 0}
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
  fill,
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  r?: number;
  fill: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} style={{ fill }} />;
}

export function Line({
  d,
  color = INK,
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

export function Tick({ x, y, s = 1, color = '#ffffff' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <Line
      d={`M${x - 4.5 * s} ${y + 0.5 * s}l${3 * s} ${3 * s} ${6 * s}-${6.5 * s}`}
      width={2.2 * s}
      color={color}
    />
  );
}
