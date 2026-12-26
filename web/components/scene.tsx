import { Badge, Box, Canvas, Grow, Move, type SceneProps, Text, View } from '@/components/scene-kit';

const spans = [
  { name: 'checkout', time: '2.41s', at: 0, width: 300, depth: 0, bad: true },
  { name: 'cart', time: '38ms', at: 4, width: 9, depth: 1 },
  { name: 'postgres', time: '22ms', at: 6, width: 6, depth: 2 },
  { name: 'inventory', time: '62ms', at: 12, width: 11, depth: 1 },
  { name: 'postgres', time: '35ms', at: 15, width: 7, depth: 2 },
  { name: 'payments', time: '2.29s', at: 15, width: 285, depth: 1, bad: true },
  { name: 'postgres', time: '8ms', at: 18, width: 4, depth: 2 },
  { name: 'card gateway', time: '2.00s', at: 48, width: 249, depth: 2, bad: true },
];
const services = [
  { name: 'search', rate: 142.55 },
  { name: 'cart', rate: 86.42 },
  { name: 'inventory', rate: 31.07 },
  { name: 'checkout', rate: 24.18 },
  { name: 'payments', rate: 23.96 },
];

/** A trace unrolls span by span, orders pile up, services race. */
export function Scene({ session, step, done }: SceneProps) {
  const open = session === 0 && step >= 2;
  return (
    <Canvas>
      <View on={session === 0}>
        <Move show={!open}>
          {['2.41s', '2.38s'].map((time, index) => (
            <Move key={time} y={step >= 1 ? 0 : 24} show={step >= 1} delay={index * 140}>
              <g transform={`translate(60 ${110 + index * 74})`}>
                <Box w={360} h={58} />
                <circle cx="28" cy="29" r="6" fill="var(--bad)" />
                <Text x={48} y={34}>
                  POST /checkout
                </Text>
                <Text x={340} y={34} anchor="end" bold>
                  {time}
                </Text>
              </g>
            </Move>
          ))}
        </Move>
        <Move show={open}>
          {spans.map(({ name, time, at, width, depth, bad }, index) => (
            <g key={index} transform={`translate(0 ${10 + index * 43})`}>
              <Move show={open} x={open ? 0 : -10} delay={index * 110}>
                <Text x={14 + depth * 12} y={26} size={13} color={bad ? 'ink' : 'soft'} bold={bad}>
                  {name}
                </Text>
              </Move>
              <Grow
                x={150 + at}
                y={8}
                w={width}
                h={27}
                on={open}
                color={index === 7 ? 'bad' : 'accent'}
                delay={120 + index * 110}
              />
              <Move show={open} delay={420 + index * 110}>
                <text
                  x={width > 60 ? 150 + at + 12 : 150 + at + width + 8}
                  y={26}
                  fontSize="13"
                  fontWeight="600"
                  fill={width > 60 ? '#17191c' : 'var(--soft)'}
                >
                  {time}
                </text>
              </Move>
            </g>
          ))}
        </Move>
      </View>

      <View on={session === 1}>
        {[10482, 10479, 10466].map((order, index) => {
          const found = session === 1 && step >= 1;
          return (
            <Move
              key={order}
              x={found ? 80 : 80 + (index - 1) * 60}
              y={found ? 38 + index * 98 : 120}
              show={found}
              delay={index * 160}
            >
              <Box w={320} h={82} r={14} />
              <Text x={24} y={36} size={17} bold>
                {`Order ${order}`}
              </Text>
              <Text x={24} y={60} color="soft">
                Payment timed out after 2s
              </Text>
              <Badge x={288} y={41} kind="bad" r={14} />
            </Move>
          );
        })}
      </View>

      <View on={session === 2}>
        <Text x={20} y={34} size={18} bold>
          Requests a second
        </Text>
        {services.map(({ name, rate }, index) => {
          const on = session === 2 && step >= 1;
          const width = (rate / 142.55) * 270;
          return (
            <g key={name} transform={`translate(20 ${62 + index * 58})`}>
              <Text y={26} color={index === 0 && done ? 'ink' : 'soft'} bold={index === 0 && done}>
                {name}
              </Text>
              <Grow
                x={84}
                y={0}
                w={width}
                h={40}
                r={6}
                on={on}
                color={index === 0 ? 'accent' : 'line'}
                delay={index * 90}
              />
              <Move show={on} delay={500 + index * 90}>
                <Text x={84 + width + 12} y={26} bold>
                  {Math.round(rate)}
                </Text>
              </Move>
            </g>
          );
        })}
      </View>
    </Canvas>
  );
}
