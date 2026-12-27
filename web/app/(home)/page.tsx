import { ProductIcon } from '@/components/product-icon';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { AgentStage } from '@/components/agent-stage';
import { CardFan } from '@/components/card-fan';
import { cards } from '@/components/cards';
import { CommandLine } from '@/components/command-line';
import { Gate } from '@/components/gate';
import { Handoff } from '@/components/handoff';
import { Mark } from '@/components/mark';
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
const suiteLogos: Record<string, string> = {
  'jira-cli': 'jira',
  'grafana-cli': 'grafana',
  'freshdesk-cli': 'freshdesk',
  'jenkins-cli': 'jenkins',
  'nginxpm-cli': 'nginxpm',
  'cubeapm-cli': 'cubeapm',
  'es-cli': 'es',
  'gsc-cli': 'gsc',
  'bing-webmaster-cli': 'bing',
};
const others = getOtherSuiteProjects(site.repo);

const proofs = [
  {
    title: 'It checks before it acts',
    body: 'An agent can ask whether a command reads or writes. Nothing runs, and nothing is sent.',
    ...demo.resolve,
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
      <main className="flex-1">
        <section className="hero">
          <SiteHeader />
          <div className="hero-copy wrap flex flex-col items-center pt-10 text-center sm:pt-14">
            <h1 className="max-w-6xl text-balance text-[clamp(2.75rem,5.6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              {site.tagline.split(' ').map((word, index) => (
                <span key={word}>
                  <span className="rise">
                    <span style={{ animationDelay: `${index * 70}ms` }}>{word}</span>
                  </span>{' '}
                </span>
              ))}
            </h1>
            <p className="mt-4 max-w-[36rem] text-balance text-lg leading-relaxed text-soft">
              {home.lede}
            </p>
            <Handoff
              install={site.installCommand}
              login={home.steps[0].command}
              signInNote={home.steps[0].body}
            />
          </div>
          <div className="mt-10 sm:mt-12">
            <CardFan cards={cards} />
          </div>
        </section>

        <section className="wrap py-20 sm:py-28">
          <AgentStage />
          <div className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-1 text-sm leading-relaxed text-soft">
            <p>
              Works with Claude Code, Codex, Cursor and any agent that can run commands. Real
              commands and output, with sample data. The answers are examples.
            </p>
            <p>
              Reading this as an agent? Start with{' '}
              <a href={`${siteUrl}/llms.txt`} className="text-link font-mono">
                llms.txt
              </a>{' '}
              or the{' '}
              <a href={skill} className="text-link">
                skill
              </a>
              .
            </p>
          </div>
        </section>

        <section className="bg-raised py-20 sm:py-28">
          <div className="wrap">
            <h2 className="max-w-[18ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
              You decide how far it can go
            </h2>
            <div className="mt-10">
              <Gate />
            </div>
            <div className="mt-20 grid gap-x-10 gap-y-12 lg:grid-cols-3">
              {proofs.map(({ title, body, command, output }) => (
                <div key={title} className="flex min-w-0 flex-col">
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mb-5 mt-1.5 leading-relaxed text-soft">{body}</p>
                  <div className="terminal mt-auto rounded-2xl bg-lift px-5 py-4">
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
            <p className="mt-10">
              <Link href="/docs/agents" className="underline underline-offset-4">
                How agents use it
              </Link>
            </p>
          </div>
        </section>

        <Section title="What your agent can do" intro={home.coversIntro}>
          <dl className="grid gap-2">
            {home.areas.map(({ title, body, href }) => (
              <div
                key={title}
                className="grid gap-x-10 gap-y-1.5 rounded-2xl bg-raised px-5 py-5 sm:px-6 sm:grid-cols-[16rem_1fr]"
              >
                <dt className="text-xl font-semibold leading-snug tracking-[-0.01em]">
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
          <div className="terminal overflow-hidden rounded-2xl bg-raised">
            <pre className="whitespace-pre-wrap bg-lift px-4 py-3 [overflow-wrap:anywhere] sm:px-5">
              <span className="term-key select-none">$ </span>
              {demo.hand.command}
            </pre>
            <pre tabIndex={0} aria-label="Output" className="overflow-x-auto px-4 py-4 sm:px-5">
              <Output text={demo.hand.output} />
            </pre>
          </div>
        </Section>

        <Section title="More like this" intro="Same idea, other tools.">
          <ul className="grid gap-3 sm:grid-cols-2">
            {others.map(({ name, href, about, accent }) => (
              <li key={name}>
                <a
                  href={href}
                  style={{ '--sister': accent, '--site-accent': accent } as CSSProperties}
                  className="sister flex h-full items-center gap-4 rounded-2xl p-4"
                >
                  {suiteLogos[name] ? (
                    <ProductIcon name={suiteLogos[name]} className="sister-logo" />
                  ) : (
                    <Mark className="size-10 shrink-0" />
                  )}
                  <span>
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-[0.9375rem] leading-snug">{about}</span>
                  </span>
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
