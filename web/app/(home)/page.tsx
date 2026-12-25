import Link from 'next/link';
import type { ReactNode } from 'react';
import { AgentStage } from '@/components/agent-stage';
import { CommandLine } from '@/components/command-line';
import { Handoff } from '@/components/handoff';
import { Output } from '@/components/output';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import demo from '@/lib/demo.json';
import { home } from '@/lib/home';
import { siteUrl } from '@/lib/shared';
import { site } from '@/lib/site';
import { getOtherSuiteProjects } from '@/lib/suite';

const repo = `https://github.com/${site.repo}`;
const skill = `${repo}/blob/main/${home.agent.skillPath}`;
const others = getOtherSuiteProjects(site.repo);

const proofs = [
  {
    title: 'It checks before it acts',
    body: 'An agent can ask whether a command reads or writes. Nothing runs, and nothing is sent.',
    ...demo.resolve,
  },
  {
    title: 'You can lock it to reading',
    body: 'With --read-only on, commands that change things are refused.',
    ...demo.refused,
  },
  {
    title: 'It never sits waiting',
    body: 'With --no-input on, a question becomes an error, so the agent can come back to you.',
    ...demo.noinput,
  },
  {
    title: 'Mistakes come back as data',
    body: 'Errors are JSON too, so the agent can tell a wrong name from a server that’s down.',
    ...demo.error,
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/#software-application`,
      name: site.name,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: ['macOS', 'Linux', 'Windows'],
      license: `${repo}/blob/main/LICENSE`,
      url: siteUrl,
      sameAs: [repo],
      description: home.structuredDescription,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      relatedLink: others.map(({ href }) => href),
      featureList: [
        'Works with any coding agent or agent harness that can run shell commands',
        'Structured JSON and YAML output for coding agents',
        'Read-only safety mode that blocks write commands',
        'Offline command discovery that says what reads and what writes',
        'Non-interactive automation flags',
      ],
      keywords: home.keywords,
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: site.name,
      url: siteUrl,
      inLanguage: 'en',
      sameAs: [repo],
      description: home.structuredDescription,
      relatedLink: others.map(({ href }) => href),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <SiteHeader />
      <main className="flex-1">
        <div className="wrap grid gap-x-16 gap-y-9 pb-12 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-14">
          <div className="lg:pt-1">
            <h1 className="max-w-[12ch] text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-[4.25rem]">
              {site.tagline}
            </h1>
            <p className="mt-6 max-w-[31rem] text-lg leading-relaxed text-soft">{home.lede}</p>
          </div>
          <div className="lg:self-end">
            <Handoff />
            <p className="mt-3 text-sm leading-relaxed text-soft">
              Works with Claude Code, Codex, Cursor and any agent that can run commands.
            </p>
          </div>
        </div>

        <div className="wrap">
          <AgentStage />
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-soft">
            Reading this as an agent? Start with{' '}
            <a href={`${siteUrl}/llms.txt`} className="text-link font-mono text-[0.875em]">
              llms.txt
            </a>{' '}
            or the{' '}
            <a href={skill} className="text-link">
              skill
            </a>
            .
          </p>
        </div>

        <section className="wrap pt-20 sm:pt-28">
          <h2 className="max-w-[22ch] text-balance text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[2.5rem]">
            Made for agents first
          </h2>
          <p className="mt-4 max-w-[36rem] text-lg leading-relaxed text-soft">
            Your agent gets answers it can use, and you decide how far it can go.{' '}
            <Link href="/docs/agents" className="text-link">
              How agents use it
            </Link>
          </p>
          <div className="mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-2 lg:gap-y-12">
            {proofs.map(({ title, body, command, output }) => (
              <div key={title} className="flex min-w-0 flex-col">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mb-4 mt-1 max-w-[34rem] leading-relaxed text-soft">{body}</p>
                <div className="terminal flex-1 overflow-hidden rounded-xl px-4 py-4 sm:px-5">
                  <pre className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    <span className="term-key select-none">$ </span>
                    {command}
                    {'\n'}
                    <Output text={output} />
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Section title="What your agent can do" intro={home.coversIntro}>
          <dl className="border-t border-line">
            {home.areas.map(({ title, body, href }) => (
              <div
                key={title}
                className="grid gap-x-10 gap-y-1.5 border-b border-line py-5 sm:grid-cols-[13rem_1fr]"
              >
                <dt className="font-semibold">
                  <Link href={href} className="text-link">
                    {title}
                  </Link>
                </dt>
                <dd className="leading-relaxed text-soft">{body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="set-up"
          title="Set it up yourself"
          intro={
            <>
              Your agent can do all of this except sign in. The{' '}
              <Link href="/docs/quickstart" className="text-link">
                quick start
              </Link>{' '}
              has the details.
            </>
          }
        >
          <ol className="grid gap-9">
            {[
              { title: 'Install it', body: home.installNote, command: site.installCommand },
              {
                title: 'Teach your agent',
                body: 'This adds a skill, so the agent knows the commands from the start.',
                command: home.agent.skillCommand,
              },
              ...home.steps,
              {
                title: 'Lock it to reading, if you like',
                body: 'Set this where your agent runs. Take it away when you want changes made.',
                command: `export ${home.agent.envPrefix}_READ_ONLY=true`,
              },
            ].map(({ title, body, command }, index) => (
              <li key={title} className="grid grid-cols-[1.75rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="font-semibold text-brand">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mb-3.5 mt-1 leading-relaxed text-soft">{body}</p>
                  <CommandLine command={command} />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 pl-7 text-sm text-soft">
            On Windows,{' '}
            <a href={`${repo}/releases`} className="text-link">
              download a release
            </a>
            .
          </p>
        </Section>

        <Section
          title="Good by hand, too"
          intro={
            <>
              Type a command yourself and you get a table. Add{' '}
              <code className="whitespace-nowrap font-mono text-[0.875em] text-ink">-o json</code>{' '}
              when something else will read it.
            </>
          }
        >
          <div className="terminal overflow-hidden rounded-xl">
            <pre className="whitespace-pre-wrap border-b border-white/10 px-4 py-3 [overflow-wrap:anywhere] sm:px-5">
              <span className="term-key select-none">$ </span>
              {demo.hand.command}
            </pre>
            <pre tabIndex={0} aria-label="Output" className="overflow-x-auto px-4 py-4 sm:px-5">
              <Output text={demo.hand.output} />
            </pre>
          </div>
        </Section>

        <Section title="More like this" intro="Same idea, other tools.">
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {others.map(({ name, href, about }) => (
              <li key={name} className="border-t border-line">
                <a href={href} className="group block py-4">
                  <span className="font-semibold group-hover:underline group-hover:underline-offset-4">
                    {name}
                  </span>
                  <span className="mt-0.5 block text-[0.9375rem] text-soft">{about}</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}

function Section({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="wrap grid gap-x-16 gap-y-8 pt-20 last:pb-24 sm:pt-28 sm:last:pb-32 lg:grid-cols-[19rem_minmax(0,1fr)]"
    >
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="text-balance text-[1.75rem] font-semibold leading-tight tracking-[-0.025em]">
          {title}
        </h2>
        <p className="mt-3 max-w-[34rem] leading-relaxed text-soft">{intro}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
