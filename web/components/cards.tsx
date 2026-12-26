import {
  ACCENT,
  BAD,
  Command,
  DEEP,
  FOG,
  INK,
  Line,
  NIGHT,
  R,
  SOFT,
  SUN,
  Sheet,
  T,
} from '@/components/card-kit';

const spans = [
  { name: 'POST /checkout', x: 0, w: 168, time: '2.41s', color: ACCENT },
  { name: 'GET /cart', x: 0, w: 9, time: '38ms', color: '#5dc879' },
  { name: 'POST /reservations', x: 10, w: 12, time: '62ms', color: '#36c6b8' },
  { name: 'POST /charges', x: 23, w: 145, time: '2.29s', color: BAD },
  { name: 'INSERT charge', x: 23, w: 7, time: '18ms', color: SUN },
];
const logs = [
  { time: '09:41:07', level: 'ERROR', text: 'payment timeout' },
  { time: '09:41:05', level: 'INFO', text: 'charge started' },
  { time: '09:41:05', level: 'INFO', text: 'stock reserved' },
  { time: '09:38:52', level: 'ERROR', text: 'payment timeout' },
  { time: '09:38:50', level: 'WARN', text: 'slow gateway' },
  { time: '09:38:49', level: 'INFO', text: 'cart loaded' },
];
const levels: Record<string, string> = { ERROR: '#ff7a62', INFO: '#8fc3ff', WARN: SUN };
const services = [
  { name: 'checkout', x: 60, y: 76, r: 21, color: ACCENT },
  { name: 'cart', x: 140, y: 62, r: 14, color: '#5dc879' },
  { name: 'inventory', x: 152, y: 124, r: 14, color: '#5dc879' },
  { name: 'payments', x: 72, y: 156, r: 19, color: '#ff7a62' },
  { name: 'postgres', x: 140, y: 184, r: 14, color: '#5dc879' },
];

/** One slow checkout, from every side. */
export const cards = [
  <Sheet key="trace">
    <T y={30} size={14} weight={600}>
      One slow request
    </T>
    <T y={44} size={8} fill={SOFT}>
      8 spans, 2.41 seconds
    </T>
    {spans.map(({ name, x, w, time, color }, index) => (
      <g key={name}>
        <T y={68 + index * 29} size={8} weight={500}>
          {name}
        </T>
        <T x={184} y={68 + index * 29} size={8} fill={SOFT} end>
          {time}
        </T>
        <R x={16} y={72 + index * 29} w={168} h={10} r={3} fill="#f1f1f3" />
        <R x={16 + x} y={72 + index * 29} w={w} h={10} r={3} fill={color} />
      </g>
    ))}
    <Command>cubeapm traces get 4f1c9a7e2b6d8035</Command>
  </Sheet>,
  <Sheet key="map" fill={NIGHT}>
    <T y={30} size={14} weight={600} fill="#ffffff">
      Who calls who
    </T>
    <Line d="M60 76 140 62M60 76 152 124M152 124 140 184M72 156 140 184" color="#565b66" width={2} />
    <Line d="M60 76 72 156" color="#ff7a62" width={4} />
    {services.map(({ name, x, y, r, color }) => (
      <g key={name}>
        <circle cx={x} cy={y} r={r} style={{ fill: color }} />
        <circle cx={x} cy={y} r={r * 0.36} style={{ fill: NIGHT }} />
        <R x={x - name.length * 2.5} y={y + r + 3} w={name.length * 5} h={11} r={3} fill={NIGHT} />
        <T x={x} y={y + r + 11} size={8.5} fill="#ffffff" weight={500} middle>
          {name}
        </T>
      </g>
    ))}
    <Command fill={FOG}>cubeapm traces dependencies</Command>
  </Sheet>,
  <Sheet key="slow" fill={ACCENT}>
    <T y={32} size={13} weight={600}>
      POST /checkout
    </T>
    <T x={12} y={104} size={68} weight={600}>
      2.41s
    </T>
    <T y={124} size={9.5} weight={500}>
      95% of that is waiting on payments
    </T>
    <R x={16} y={142} w={168} h={42} r={8} fill={INK} />
    <R x={16} y={142} w={9} h={42} r={3} fill="#ffffff" />
    <T x={34} y={167} size={11} weight={600} fill="#ffffff">
      payments
    </T>
    <T x={176} y={167} size={11} weight={600} fill="#ffffff" end>
      2.29s
    </T>
    <R x={16} y={194} w={9} h={9} r={3} fill="#ffffff" />
    <T x={31} y={201.5} size={9} weight={500}>
      Everything else, 0.12s
    </T>
    <Command fill={INK}>cubeapm traces search</Command>
  </Sheet>,
  <Sheet key="logs" fill="#14151a">
    <T y={30} size={14} weight={600} fill="#ffffff">
      checkout logs
    </T>
    {logs.map(({ time, level, text }, index) => (
      <g key={index}>
        <R x={10} y={46 + index * 26} w={180} h={22} r={4} fill={level === 'ERROR' ? '#4a231f' : '#1f2127'} />
        <R x={10} y={46 + index * 26} w={3} h={22} r={1.5} fill={levels[level]} />
        <T x={20} y={60 + index * 26} size={7} mono fill={FOG}>
          {time}
        </T>
        <T x={62} y={60 + index * 26} size={8} mono fill="#ffffff">
          {text}
        </T>
      </g>
    ))}
    <Command fill={FOG}>cubeapm logs query</Command>
  </Sheet>,
  <Sheet key="busy" fill="#f3edff">
    <T y={30} size={14} weight={600}>
      Requests a second
    </T>
    {[
      ['search', 143, 1],
      ['cart', 86, 0.6],
      ['inventory', 31, 0.22],
      ['checkout', 24, 0.17],
      ['payments', 24, 0.17],
    ].map(([name, rate, share], index) => (
      <g key={name}>
        <R x={16} y={46 + index * 33} w={168 * Number(share)} h={27} r={6} fill={index ? ACCENT : DEEP} />
        <T
          x={index < 2 ? 25 : 22 + 168 * Number(share)}
          y={63 + index * 33}
          size={10}
          weight={600}
          fill={index ? INK : '#ffffff'}
        >
          {name}
        </T>
        <T x={184} y={63 + index * 33} size={10} weight={600} fill={index ? INK : '#ffffff'} end={index > 0}>
          {index ? rate : ''}
        </T>
        {index ? null : (
          <T x={176} y={63} size={10} weight={600} fill="#ffffff" end>
            {rate}
          </T>
        )}
      </g>
    ))}
    <Command>cubeapm metrics query</Command>
  </Sheet>,
  <Sheet key="error" fill="#e4492f">
    <T y={32} size={13} weight={600} fill="#ffffff">
      Payment timed out
    </T>
    <T x={12} y={112} size={84} weight={600} fill="#ffffff">
      3
    </T>
    <T x={66} y={96} size={12} weight={600} fill="#ffffff">
      orders hit it
    </T>
    <T x={66} y={111} size={9.5} fill="#ffffff">
      in the last hour
    </T>
    {['10482', '10479', '10466'].map((order, index) => (
      <g key={order}>
        <R x={16} y={130 + index * 27} w={168} h={23} r={6} fill="#ffffff" />
        <T x={26} y={145 + index * 27} size={9.5} weight={600}>
          {`Order ${order}`}
        </T>
        <T x={174} y={145 + index * 27} size={8.5} fill={SOFT} end>
          {['09:41', '09:38', '09:33'][index]}
        </T>
      </g>
    ))}
    <Command fill="#ffffff">cubeapm logs query</Command>
  </Sheet>,
];
