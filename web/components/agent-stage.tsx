'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import {
  Activity,
  ShoppingCart,
  ChartNoAxesCombined,
  CodeXml,
  ListFilter,
  Terminal,
} from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Output } from '@/components/output';
import { Scene } from '@/components/scene';
import demo from '@/lib/demo.json';
import s from './agent-stage.module.css';

const examples = [
  { title: 'Trace', icon: Activity },
  { title: 'Orders', icon: ShoppingCart },
  { title: 'Load', icon: ChartNoAxesCombined },
];

export function AgentStage() {
  const [session, select] = useState(0);
  const [raw, setRaw] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function navigate(e: KeyboardEvent) {
    const count = examples.length;
    const next = {
      ArrowRight: (session + 1) % count,
      ArrowLeft: (session + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  }
  return (
    <div className={s.stage} id="examples">
      <div role="tablist" aria-label="Command examples" className={s.tabs} onKeyDown={navigate}>
        {examples.map(({ title, icon: Icon }, i) => (
          <button
            key={title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={'ask-' + i}
            type="button"
            role="tab"
            aria-selected={i === session}
            aria-controls={'session-' + i}
            tabIndex={i === session ? 0 : -1}
            onClick={() => select(i)}
          >
            <Icon size={17} />
            {title}
          </button>
        ))}
      </div>
      <div className={s.panels}>
        {demo.sessions.map(({ ask, steps, answer }, i) => (
          <div
            key={ask}
            role="tabpanel"
            id={'session-' + i}
            aria-labelledby={'ask-' + i}
            aria-hidden={session !== i}
            className={s.panel}
          >
            <div className={s.prompt}>
              <h2>{ask}</h2>
              <div className={s.shell}>
                {steps.map(({ command }) => (
                  <div key={command} className={s.command}>
                    <Terminal aria-hidden size={16} />
                    <code>{command.replace(' | jq', ' |\n jq')}</code>
                    <CopyButton
                      text={command}
                      label={'Copy ' + command.split(' |')[0]}
                      className="text-soft hover:text-white hover:bg-lift"
                    />
                  </div>
                ))}
              </div>
              <p>{answer}</p>
            </div>
            <div className={s.result}>
              <div className={s.heading}>
                <strong>{raw ? 'Terminal output' : 'Sample result'}</strong>
                <button type="button" onClick={() => setRaw(!raw)}>
                  {raw ? <ListFilter size={15} /> : <CodeXml size={15} />}
                  {raw ? 'Summary' : 'Raw'}
                </button>
              </div>
              {raw ? (
                <pre tabIndex={0} aria-label="Sample output" className={s.output}>
                  {steps.map(({ output }, j) => (
                    <Output text={output + (j < steps.length - 1 ? '\n\n' : '')} key={output} />
                  ))}
                </pre>
              ) : (
                <div className={s.chart}>
                  <Scene session={i} step={steps.length} done />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
