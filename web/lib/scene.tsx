import { cn } from '@/lib/utils';

const label = 'flex justify-between gap-3 px-1 text-sm text-soft';

export function Scene({ session }: { session: number }) {
  return (
    <div className="@container flex h-full flex-col gap-3">
      {session === 0 ? <Trace /> : session === 1 ? <Orders /> : <Load />}
    </div>
  );
}

const TOTAL = 2410;
/** Milliseconds from the start of the request, and how long each step took. */
const spans = [
  { service: 'checkout', time: '2.41s', at: 0, ms: 2410, depth: 0, bad: true },
  { service: 'cart', time: '38.2ms', at: 4, ms: 38.2, depth: 1 },
  { service: 'postgres', time: '21.7ms', at: 12, ms: 21.7, depth: 2 },
  { service: 'inventory', time: '61.5ms', at: 46, ms: 61.5, depth: 1 },
  { service: 'postgres', time: '34.9ms', at: 60, ms: 34.9, depth: 2 },
  { service: 'payments', time: '2.29s', at: 112, ms: 2290, depth: 1, bad: true },
  { service: 'postgres', time: '7.8ms', at: 130, ms: 7.8, depth: 2 },
  { service: 'card gateway', time: '2.00s', at: 390, ms: 2000, depth: 2, bad: true, cause: true },
];

/** The slow request, step by step. The step that held it up is filled in. */
function Trace() {
  return (
    <>
      <p className={label}>
        <span>POST /checkout</span>
        <span>8 spans, 2.41s</span>
      </p>
      <ol className="grid flex-1 gap-1">
        {spans.map(({ service, time, at, ms, depth, bad, cause }, index) => (
          <li
            key={index}
            className={cn(
              'grid grid-cols-[7.25rem_minmax(0,1fr)_3.25rem] items-center gap-2 rounded-lg px-2 py-1.5 text-[0.8125rem] @md:grid-cols-[9rem_minmax(0,1fr)_4rem] @md:text-[0.9375rem]',
              cause ? 'bg-accent text-on-accent' : 'bg-page',
            )}
          >
            <span
              className={cn('truncate', bad ? 'font-semibold' : 'text-soft')}
              style={{ paddingLeft: `${depth * 0.75}rem` }}
            >
              {service}
            </span>
            <span className={cn('h-3 rounded-sm', cause ? 'bg-on-accent' : 'bg-page')}>
              <span
                className={cn(
                  'block h-full min-w-1 rounded-sm',
                  cause ? 'bg-highlight' : bad ? 'bg-accent' : 'bg-soft',
                )}
                style={{ marginLeft: `${(at / TOTAL) * 100}%`, width: `${(ms / TOTAL) * 100}%` }}
              />
            </span>
            <span className={cn('text-right tabular-nums', bad ? 'font-semibold' : 'text-soft')}>
              {time}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

/** The three orders behind the log lines. */
function Orders() {
  return (
    <>
      <p className={label}>
        <span>Checkout logs</span>
        <span>Last hour</span>
      </p>
      <ul className="grid flex-1 gap-2">
        {[10482, 10479, 10466].map((order) => (
          <li
            key={order}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-page p-4"
          >
            <span className="text-3xl font-semibold leading-none tracking-[-0.04em] @md:text-4xl">
              {order}
            </span>
            <span className="rounded-md bg-accent px-2.5 py-1 text-sm font-medium text-on-accent">
              payment timeout after 2s
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

const services = [
  { name: 'search', rate: 142.55 },
  { name: 'cart', rate: 86.42 },
  { name: 'inventory', rate: 31.07 },
  { name: 'checkout', rate: 24.18 },
  { name: 'payments', rate: 23.96 },
];

/** The same five numbers as the raw output, busiest first. */
function Load() {
  return (
    <>
      <p className={label}>
        <span>Requests a second</span>
        <span>5-minute rate</span>
      </p>
      <ul className="grid flex-1 gap-2">
        {services.map(({ name, rate }, index) => (
          <li key={name} className="flex flex-col justify-center rounded-lg bg-page px-3 py-2.5">
            <span className="flex items-baseline justify-between">
              <span className={index === 0 ? 'font-semibold' : 'text-soft'}>{name}</span>
              <span className="text-xl font-semibold tabular-nums tracking-[-0.02em]">{rate}</span>
            </span>
            <span
              className={cn('mt-1.5 h-3 rounded-sm', index === 0 ? 'bg-accent' : 'bg-line')}
              style={{ width: `${(rate / 142.55) * 100}%` }}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
