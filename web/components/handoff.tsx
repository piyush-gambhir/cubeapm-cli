'use client';
import { useState } from 'react';
import { Bot, Terminal, KeyRound, ArrowDown } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { handoffMessage } from '@/lib/agent-setup';

export function Handoff({
  install,
  login,
  signInNote,
}: {
  install: string;
  login: string;
  signInNote: string;
}) {
  const steps = [
    {
      title: 'Agent',
      icon: Bot,
      text: handoffMessage,
      note: 'Send this message to your coding agent.',
    },
    {
      title: 'Install',
      icon: Terminal,
      text: install,
      note: 'Inspect the installer before running it in your shell.',
    },
    { title: 'Sign in', icon: KeyRound, text: login, note: signInNote },
  ];
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <div className="quick-setup">
      <div className="setup-head">
        <div role="group" aria-label="Setup instructions">
          {steps.map(({ title, icon: Icon }, i) => (
            <button key={title} aria-pressed={i === active} onClick={() => setActive(i)}>
              <Icon size={15} />
              {title}
            </button>
          ))}
        </div>
        <a href="#set-up">
          Full setup <ArrowDown size={14} />
        </a>
      </div>
      <div className="setup-body" key={step.title}>
        <div aria-live="polite">
          <p>{step.note}</p>
          {active === 0 ? <span>{step.text}</span> : <code>{step.text}</code>}
        </div>
        <CopyButton text={step.text} label={active === 0 ? 'Copy message' : 'Copy command'} />
      </div>
    </div>
  );
}
