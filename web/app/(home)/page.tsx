import { ArrowRight } from 'lucide-react';
import type { Viewport } from 'next';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { CardFan } from '@/components/card-fan';
import { CommandLine } from '@/components/command-line';
import { Demo } from '@/components/demo';
import { DotField } from '@/components/dot-field';
import { Gate } from '@/components/gate';
import { Output } from '@/components/output';
import { ProductIcon } from '@/components/product-icon';
import { ReckonMark } from '@/components/reckon-mark';
import { SetupCard } from '@/components/setup-card';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import demo from '@/lib/demo.json';
import { home } from '@/lib/home';
import { siteUrl } from '@/lib/shared';
import { site } from '@/lib/site';
import { getOtherSuiteProjects } from '@/lib/suite';
import { fieldColor } from '@/lib/theme-color';

/** The page opens on the hero, so the browser's bar starts in its colour. */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: fieldColor };

const repo = `https://github.com/${site.repo}`;
const skill = `${repo}/blob/main/${home.agent.skillPath}`;
const others = getOtherSuiteProjects(site.repo);
const moreLink = 'text-link inline-flex min-h-11 items-center';

const steps: { title: string; body: string; command: string; output?: string }[] = [
  { title: 'Install it', body: home.installNote, command: site.installCommand },
  {
    title: 'Teach your agent',
    body: 'This adds a skill, so the agent knows the commands from the start.',
    command: home.agent.skillCommand,
  },
  home.signIn,
  {
    title: 'Try it',
    body: 'Type a command yourself and you get a table. Add -o json when something else will read it.',
    command: demo.hand.command,
    output: demo.hand.output,
  },
  {
    title: 'Lock it to reading, if you like',
    body: 'Set this where your agent runs. Take it away when you want changes made.',
    command: `export ${home.agent.envPrefix}_READ_ONLY=true`,
  },
];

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
      <SiteHeader overField />
      <main className="grid flex-1 gap-20 pb-20 sm:gap-28 sm:pb-28">
        <section className="hero">
          <div className="wrap flex flex-col items-center pt-5 text-center sm:pt-8">
            <h1 className="display">{home.heading}</h1>
            <p className="mb-6 mt-4 max-w-[52rem] text-balance text-[1.0625rem] leading-normal sm:mb-7 sm:mt-5 sm:text-xl">
              {home.intro}
            </p>
            <SetupCard />
          </div>
          <DotField />
        </section>

        <section id="examples" className="wrap">
          <h2 className="title">Ask in plain words. Your agent runs the commands.</h2>
          <p className="mb-8 mt-3 text-lg text-soft">
            Real commands with sample data. Nothing runs on your account.
          </p>
          <Demo />
        </section>

        <section className="overflow-x-clip">
          <div className="wrap text-center">
            <h2 className="title">{home.cards.title}</h2>
            <p className="mt-3 text-lg text-soft">
              {home.cards.body} <span className="motion-reduce:hidden">Or throw it.</span>
            </p>
          </div>
          <CardFan />
        </section>

        <section className="wrap">
          <h2 className="title mb-8">You decide how far it can go</h2>
          <Gate />
          <div className="mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-3">
            {proofs.map(({ title, body, command, output }) => (
              <div
                key={title}
                className="grid min-w-0 content-start lg:row-span-3 lg:grid-rows-subgrid lg:gap-y-0"
              >
                <h3 className="text-xl font-semibold tracking-[-0.015em]">{title}</h3>
                <p className="mb-4 mt-1.5 leading-relaxed text-soft">{body}</p>
                <pre className="terminal whitespace-pre-wrap rounded-xl bg-raised px-4 py-3.5 [overflow-wrap:anywhere]">
                  {command}
                  {'\n'}
                  <span className="text-soft">
                    <Output text={output} />
                  </span>
                </pre>
              </div>
            ))}
          </div>
          <p className="mt-6 flex flex-wrap gap-x-7">
            <Link href="/docs/agents" className={moreLink}>
              How agents use it
            </Link>
            {/* A file and another site, not pages here, so the router must stay out of it. */}
            <a href={`${siteUrl}/llms.txt`} className={moreLink}>
              llms.txt
            </a>
            <a href={skill} className={moreLink}>
              Agent skill
            </a>
          </p>
        </section>

        <Section title="What your agent can do" intro={home.coversIntro}>
          <ul className="grid gap-2">
            {home.areas.map(({ title, body, href }) => (
              <li key={title}>
                <Link
                  href={href}
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 rounded-xl bg-raised px-5 py-4 hover:bg-tint md:grid-cols-[13rem_1fr_auto]"
                >
                  <span className="font-semibold leading-snug">{title}</span>
                  <span className="leading-relaxed text-soft max-md:row-start-2">{body}</span>
                  <ArrowRight className="size-4 text-soft group-hover:text-accent-ink max-md:row-span-2" />
                </Link>
              </li>
            ))}
          </ul>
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
              has the details. On Windows,{' '}
              <a href={`${repo}/releases`} className="text-link">
                download a release
              </a>
              .
            </>
          }
        >
          <ol className="grid gap-8">
            {steps.map(({ title, body, command, output }, index) => (
              <li key={title} className="grid grid-cols-[3rem_minmax(0,1fr)]">
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-accent text-[0.9375rem] font-semibold text-on-accent"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold leading-8">{title}</h3>
                  <p className="mb-3 mt-1 leading-relaxed text-soft">{body}</p>
                  <CommandLine command={command} />
                  {output ? (
                    <pre
                      tabIndex={0}
                      aria-label="Output"
                      className="terminal mt-2 overflow-x-auto rounded-xl bg-raised px-4 py-3.5"
                    >
                      <Output text={output} />
                    </pre>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="More like this" intro="Same idea, other tools.">
          <ul className="grid grid-cols-2 gap-2">
            {others.map(({ name, href, about, logo, accent }) => (
              <li key={name}>
                <a
                  href={href}
                  style={{ '--sister': accent } as CSSProperties}
                  className="sister flex h-full items-center gap-3 rounded-xl p-3 sm:gap-4 sm:p-4"
                >
                  {logo === 'reckon' ? (
                    <ReckonMark className="size-9 shrink-0" />
                  ) : (
                    <ProductIcon lazy name={logo} className="size-9 p-1.5" />
                  )}
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug max-sm:text-sm">{name}</span>
                    <span className="block sister-about text-[0.9375rem] leading-snug max-sm:sr-only">
                      {about}
                    </span>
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
      className="wrap grid gap-x-16 gap-y-7 lg:grid-cols-[22rem_minmax(0,1fr)]"
    >
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="title">{title}</h2>
        <p className="mt-3 max-w-[34rem] leading-relaxed text-soft">{intro}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
