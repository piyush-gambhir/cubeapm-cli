'use client';

import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Mark } from '@/components/mark';
import { Output } from '@/components/output';
import { Scene } from '@/components/scene';
import { cn } from '@/lib/utils';
import demo from '@/lib/demo.json';

const sessions = demo.sessions;

/** A session runs as beats: type, answer, type, answer, then the reply. */
const lastBeat = (session: number) => sessions[session].steps.length * 2;
const typingTime = (command: string) => Math.min(1500, 350 + command.length * 12);

function beatTime(session: number, beat: number) {
  if (beat >= lastBeat(session)) return 5600;
  return beat % 2 === 0 ? typingTime(sessions[session].steps[beat / 2].command) + 250 : 1500;
}

/** An agent at work: the request, the commands it runs, and what changes in the tool. */
export function AgentStage() {
  const [{ session, beat }, setNow] = useState({ session: 0, beat: 0 });
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const ended = beat >= lastBeat(session);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setNow({ session: 0, beat: lastBeat(0) });
    }
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), {
      threshold: 0.15,
    });
    if (stage.current) watcher.observe(stage.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || (ended && !playing)) return;
    const timer = setTimeout(
      () =>
        setNow((now) =>
          now.beat < lastBeat(now.session)
            ? { ...now, beat: now.beat + 1 }
            : { session: (now.session + 1) % sessions.length, beat: 0 },
        ),
      beatTime(session, beat),
    );
    return () => clearTimeout(timer);
  }, [session, beat, seen, playing, ended]);

  /** Picking a request plays it once and stops there. */
  function choose(next: number) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPlaying(false);
    setNow({ session: next, beat: still ? lastBeat(next) : 0 });
  }

  function togglePlaying() {
    if (playing) setNow({ session, beat: lastBeat(session) });
    else if (ended) setNow({ session: (session + 1) % sessions.length, beat: 0 });
    setPlaying(!playing);
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = sessions.length - 1;
    const next = {
      ArrowDown: session === last ? 0 : session + 1,
      ArrowRight: session === last ? 0 : session + 1,
      ArrowUp: session === 0 ? last : session - 1,
      ArrowLeft: session === 0 ? last : session - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  }

  const length = sessions[session].steps.reduce(
    (total, _, index) => total + beatTime(session, index * 2) + beatTime(session, index * 2 + 1),
    0,
  );

  return (
    <div
      ref={stage}
      className={cn('stage overflow-hidden rounded-3xl bg-raised text-ink', !(seen && (playing || !ended)) && 'is-still')}
    >
      <noscript>
        <style>{'.await{opacity:1!important}'}</style>
      </noscript>
      <div className="flex items-start gap-1 p-2">
        <div
          role="tablist"
          aria-label="Things to ask your agent"
          onKeyDown={onKeyDown}
          className="grid min-w-0 flex-1 gap-1 md:grid-cols-3"
        >
          {sessions.map(({ ask }, index) => (
            <button
              key={ask}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              id={`ask-${index}`}
              type="button"
              role="tab"
              aria-selected={index === session}
              aria-controls={`session-${index}`}
              tabIndex={index === session ? 0 : -1}
              onClick={() => choose(index)}
              className={cn(
                'relative overflow-hidden rounded-2xl px-4 py-3 text-left font-medium leading-snug -outline-offset-2 sm:px-5',
                index === session ? 'bg-ink text-page' : 'text-soft hover:bg-lift hover:text-ink',
              )}
            >
              {ask}
              <span
                key={`${index === session}`}
                aria-hidden="true"
                className={cn('stage-bar', index === session && 'stage-bar-on')}
                style={{ animationDuration: `${length}ms` }}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={togglePlaying}
          aria-label={playing ? 'Pause the demo' : 'Play the demo'}
          className="grid size-12 shrink-0 place-items-center rounded-2xl text-soft -outline-offset-2 hover:bg-lift hover:text-ink"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>

      <div className="grid lg:grid-cols-2">
        <div className="scene-pane grid place-items-center px-3 py-4 sm:p-6 lg:order-2">
          <Scene session={session} step={Math.floor((beat + 1) / 2)} done={ended} />
        </div>

        {/* Every session shares one grid cell, so the page never jumps. */}
        <div className="terminal m-2 mt-0 grid min-w-0 rounded-2xl">
          {sessions.map(({ ask, steps, answer }, index) => {
            const now = index === session ? beat : 0;
            return (
              <div
                key={ask}
                id={`session-${index}`}
                role="tabpanel"
                aria-labelledby={`ask-${index}`}
                className={cn(
                  'flex min-w-0 flex-col [grid-area:1/1]',
                  index !== session && 'invisible',
                )}
              >
                <div className="flex-1 py-2">
                  {steps.map(({ command, output }, step) => (
                    <div key={command}>
                      <div
                        className={cn(
                          'flex items-start gap-3 pl-4 pr-2 pt-2 sm:pl-6',
                          now < step * 2 && 'await',
                        )}
                      >
                        <pre className="min-w-0 flex-1 whitespace-pre-wrap py-1.5 [overflow-wrap:anywhere]">
                          <span className="term-key select-none">$ </span>
                          <Typed
                            text={command}
                            state={now < step * 2 ? 'waiting' : now === step * 2 && index === session ? 'typing' : now === step * 2 ? 'waiting' : 'typed'}
                          />
                        </pre>
                        <CopyButton
                          text={command}
                          label="Copy command"
                          className="text-soft hover:bg-white/10 hover:text-white"
                        />
                      </div>
                      <pre
                        tabIndex={0}
                        aria-label="Output"
                        className={cn(
                          'reveal overflow-x-auto px-4 pb-3 pt-1 text-[#bdbdc2] sm:px-6',
                          /^(Error|reckon):/.test(output) && 'whitespace-pre-wrap [overflow-wrap:anywhere]',
                          now < step * 2 + 1 && 'await',
                        )}
                      >
                        <Output text={output} />
                      </pre>
                    </div>
                  ))}
                </div>
                <div
                  className={cn(
                    'reveal m-3 flex gap-3.5 rounded-xl bg-lift px-4 py-3.5 sm:m-4',
                    now < steps.length * 2 && 'await',
                  )}
                >
                  <Mark className="mt-0.5 size-6 shrink-0" />
                  <p className="text-[0.9375rem] leading-relaxed text-white">
                    <span className="sr-only">Your agent answers: </span>
                    {answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Types itself out, while the full text keeps its place on the page. */
function Typed({ text, state }: { text: string; state: 'waiting' | 'typing' | 'typed' }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (state !== 'typing') return;
    const start = performance.now();
    const time = typingTime(text);
    const timer = setInterval(() => {
      const part = Math.min(1, (performance.now() - start) / time);
      setCount(Math.ceil(part * text.length));
      if (part === 1) clearInterval(timer);
    }, 30);
    return () => {
      clearInterval(timer);
      setCount(0);
    };
  }, [state, text]);

  if (state === 'typed') return text;
  return (
    <>
      {text.slice(0, count)}
      {state === 'typing' ? <span className="caret" aria-hidden="true" /> : null}
      <span className="await">{text.slice(count)}</span>
    </>
  );
}
