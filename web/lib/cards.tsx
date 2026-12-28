import {
  ACCENT,
  BAD,
  type CardData,
  CORAL,
  DEEP,
  DEEPER,
  HIGHLIGHT,
  INK,
  Line,
  R,
  SOFT,
  T,
} from '@/components/card-kit';

/** The failed requests in demo.json, oldest first. */
const failed = [
  { at: '09:12', ms: 312.7 },
  { at: '09:27', ms: 2400 },
  { at: '09:33', ms: 845.3 },
  { at: '09:38', ms: 2380 },
  { at: '09:41', ms: 2410 },
];

/** Requests a second, drawn to scale by area. */
const bubbles = [
  { name: 'search', rate: 143, x: 65, y: 68, r: 59, fill: '#ffffff', ink: INK },
  { name: 'cart', rate: 86, x: 147, y: 160, r: 45.8, fill: INK, ink: '#ffffff' },
  { name: 'inventory', rate: 31, x: 162, y: 76, r: 27.5, fill: HIGHLIGHT, ink: INK },
  { name: 'checkout', rate: 24, x: 30, y: 158, r: 24.3, fill: DEEP, ink: '#ffffff' },
  { name: 'payments', rate: 24, x: 76, y: 183, r: 24.2, fill: DEEP, ink: '#ffffff' },
];

const services = [
  { name: 'checkout', x: 100, y: 68 },
  { name: 'cart', x: 38, y: 122 },
  { name: 'inventory', x: 100, y: 122 },
  { name: 'payments', x: 162, y: 122 },
  { name: 'postgres', x: 100, y: 182 },
];

/** One slow checkout, from every side. Each card shows only what its command prints, with the facts of demo.json. */
export const cards: CardData[] = [
  {
    command: 'cubeapm traces get 4f1c9a7e2b6d8035',
    fill: '#ffffff',
    face: (
      <>
        <T y={38} size={21} weight={650}>
          Where it got stuck
        </T>
        <T y={56} size={12} fill={SOFT}>
          8 spans, 2.41s
        </T>
        {[
          { name: 'checkout', time: '2.41s', x: 0, w: 168, fill: INK },
          { name: 'cart', time: '38.2ms', x: 0, w: 4, fill: ACCENT },
          { name: 'inventory', time: '61.5ms', x: 4, w: 5, fill: ACCENT },
          { name: 'payments', time: '2.29s', x: 8, w: 160, fill: BAD },
        ].map(({ name, time, x, w, fill }, index) => (
          <g key={name}>
            <T y={80 + index * 34} size={12.5} weight={600}>
              {name}
            </T>
            <T x={184} y={80 + index * 34} size={12.5} weight={600} fill={fill === BAD ? BAD : INK} end>
              {time}
            </T>
            <R x={16 + x} y={86 + index * 34} w={w} h={13} r={Math.min(4, w / 2)} fill={fill} />
          </g>
        ))}
      </>
    ),
  },
  {
    command: 'cubeapm traces search --service checkout --status error --last 1h',
    fill: HIGHLIGHT,
    face: (
      <>
        <T y={34} size={13} weight={600}>
          5 failed, the slowest took
        </T>
        <T x={12} y={92} size={64} weight={650}>
          2.41s
        </T>
        {failed.map(({ at, ms }, index) => (
          <g key={at}>
            <R
              x={16 + index * 34.5}
              y={190 - (ms / 2410) * 82}
              w={30}
              h={(ms / 2410) * 82}
              r={5}
              fill={index === 4 ? BAD : INK}
            />
            <T x={17 + index * 34.5} y={204} size={10.5} weight={500}>
              {at}
            </T>
          </g>
        ))}
      </>
    ),
  },
  {
    command: "cubeapm logs query 'payment timeout' --service checkout --last 1h",
    fill: CORAL,
    face: (
      <>
        <T y={38} size={21} weight={650}>
          <tspan x={16}>Payment timeout</tspan>
          <tspan x={16} dy={23}>
            after 2s
          </tspan>
        </T>
        {[
          ['10482', '09:41'],
          ['10479', '09:38'],
          ['10466', '09:27'],
        ].map(([order, at], index) => (
          <g key={order}>
            <path
              d={`M20 ${76 + index * 45}H180a8 8 0 0 1 8 8v4a8 8 0 0 0 0 16v4a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8v-4a8 8 0 0 0 0-16v-4a8 8 0 0 1 8-8Z`}
              style={{ fill: '#ffffff' }}
            />
            <T x={30} y={92 + index * 45} size={10.5} fill={SOFT}>
              Order
            </T>
            <T x={30} y={110 + index * 45} size={18} weight={650}>
              {order}
            </T>
            <Line d={`M128 ${82 + index * 45}V${110 + index * 45}`} dash="2 5" width={1.5} color={SOFT} />
            <T x={170} y={101 + index * 45} size={13} weight={600} end>
              {at}
            </T>
          </g>
        ))}
      </>
    ),
  },
  {
    command: "cubeapm metrics query 'sum by (service) (rate(http_requests_total[5m]))'",
    fill: ACCENT,
    face: (
      <>
        {bubbles.map(({ name, rate, x, y, r, fill, ink }) => (
          <g key={name} textAnchor="middle" fontWeight={650} style={{ fill: ink }}>
            <circle cx={x} cy={y} r={r} style={{ fill }} />
            <text x={x} y={y - r * 0.02} fontSize={Math.max(9.2, r * 0.3)}>
              {name}
            </text>
            <text x={x} y={y + r * 0.56} fontSize={r * 0.62} letterSpacing={r * -0.02}>
              {rate}
            </text>
          </g>
        ))}
      </>
    ),
  },
  {
    command: 'cubeapm traces dependencies --last 1h',
    fill: DEEP,
    dark: true,
    face: (
      <>
        <T y={36} size={20} weight={650} fill="#ffffff">
          Who calls who
        </T>
        <Line d="M100 68 38 122M100 68V122M38 122 100 182M100 122V182M162 122 100 182" color={ACCENT} width={3} />
        <Line d="M100 68 162 122" color="#ff8a70" width={6} />
        {services.map(({ name, x, y }) => {
          const hot = name === 'checkout' || name === 'payments';
          const ink = hot || name === 'postgres' ? INK : '#ffffff';
          return (
            <g key={name}>
              <R
                x={x - 28.5}
                y={y - 14}
                w={57}
                h={28}
                r={9}
                fill={hot ? '#ff8a70' : name === 'postgres' ? HIGHLIGHT : DEEPER}
              />
              <text x={x} y={y + 4} fontSize={11} fontWeight={600} textAnchor="middle" style={{ fill: ink }}>
                {name}
              </text>
            </g>
          );
        })}
      </>
    ),
  },
];
