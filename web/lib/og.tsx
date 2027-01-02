import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { decompress } from 'wawoff2';
import { site } from '@/lib/site';

const font = async (family: string, weight: number) => {
  const woff2 = await readFile(
    join(
      process.cwd(),
      `node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`,
    ),
  );
  // Fontsource only ships WOFF2, which next/og cannot read.
  const data = await decompress(woff2);
  return data.buffer.slice(
    data.byteOffset,
    data.byteOffset + data.byteLength,
  ) as ArrayBuffer;
};

// One at a time: the decoder reuses its memory, so parallel calls overwrite each other.
const regular = font('instrument-sans', 400);
const semibold = regular.then(() => font('instrument-sans', 600));
const mono = semibold.then(() => font('jetbrains-mono', 500));

function clamp(value: string, limit: number) {
  const text = value.trim();
  if (text.length <= limit) return text;

  const head = text.slice(0, limit - 1);
  const lastSpace = head.lastIndexOf(' ');
  const cut = lastSpace > limit * 0.6 ? head.slice(0, lastSpace) : head;

  return `${cut.replace(/[\s,.;:]+$/, '')}…`;
}

export interface SocialCardOptions {
  title: string;
  description?: string;
  /** Shown on the terminal strip along the bottom. */
  context: string;
}

export async function socialCard({ title, description, context }: SocialCardOptions) {
  const body = clamp(description?.trim() || site.description, 140);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 64,
          color: '#101214',
          background: site.accentHex,
          fontFamily: 'Instrument Sans',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600 }}>
          <svg width="44" height="44" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="7" fill="#17191c" />
            <path
              d="M8.5 10.5 15 16l-6.5 5.5"
              fill="none"
              stroke={site.accentHex}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="17.5" y="20" width="7" height="3" rx="1.5" fill={site.accentHex} />
          </svg>
          {site.name}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              display: 'flex',
              maxWidth: 1000,
              fontSize: 82,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: '-0.04em',
            }}
          >
            {clamp(title, 60)}
          </div>
          <div style={{ display: 'flex', maxWidth: 920, fontSize: 29, lineHeight: 1.35 }}>
            {body}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 16,
            padding: '24px 28px',
            borderRadius: 14,
            background: '#17191c',
            color: '#e6e8ea',
            fontFamily: 'JetBrains Mono',
            fontSize: 25,
          }}
        >
          <span style={{ color: site.accentHex }}>$</span>
          <span>{context}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Instrument Sans', data: await regular, weight: 400, style: 'normal' },
        { name: 'Instrument Sans', data: await semibold, weight: 600, style: 'normal' },
        { name: 'JetBrains Mono', data: await mono, weight: 500, style: 'normal' },
      ],
    },
  );
}
