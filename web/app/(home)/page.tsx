import Link from 'next/link';
import type { ReactNode } from 'react';
import { CommandLine } from '@/components/command-line';
import { FormatViewer } from '@/components/format-viewer';
import { Output } from '@/components/output';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { TaskStage } from '@/components/task-stage';
import demo from '@/lib/demo.json';
import { home } from '@/lib/home';
import { siteUrl } from '@/lib/shared';
import { site } from '@/lib/site';
import { getOtherSuiteProjects } from '@/lib/suite';

const repo = `https://github.com/${site.repo}`;
const others = getOtherSuiteProjects(site.repo);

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
        'Structured JSON and YAML output for coding agents',
        'Read-only safety mode that blocks write commands',
        'Non-interactive automation flags',
        'Works with any coding agent or agent harness that can run shell commands',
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
        <div className="wrap grid gap-x-16 gap-y-8 pb-12 pt-14 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:pb-14">
          <h1 className="max-w-[13ch] text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-[4.25rem]">
            {site.tagline}
          </h1>
          <div>
            <p className="max-w-[34rem] text-lg leading-relaxed text-soft">{home.lede}</p>
            <CommandLine
              command={site.installCommand}
              label="Copy install command"
              className="mt-6"
            />
            <p className="mt-3 text-sm text-soft">
              {home.platforms} On Windows,{' '}
              <a href={`${repo}/releases`} className="text-link">
                download a release
              </a>
              .
            </p>
          </div>
        </div>

        <div className="wrap">
          <TaskStage />
        </div>

        <Section title="What it covers" intro={home.coversIntro}>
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
          title="Safe to hand to an agent"
          intro={
            <>
              Scripts and coding agents get the same data as JSON or YAML. Add{' '}
              <code className="whitespace-nowrap font-mono text-[0.875em] text-ink">--read-only</code>{' '}
              and commands that change things are refused.{' '}
              <Link href="/docs/agents" className="text-link">
                Agent setup
              </Link>
            </>
          }
        >
          <div className="grid gap-4">
            <FormatViewer />
            <div className="terminal overflow-hidden rounded-xl px-4 py-4 sm:px-5">
              <pre className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                <span className="term-key select-none">$ </span>
                {demo.refused.command}
                {'\n'}
                <Output text={demo.refused.output} />
              </pre>
            </div>
          </div>
        </Section>

        <Section
          title="Set it up"
          intro={
            <>
              It takes a couple of minutes. The{' '}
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
              ...home.steps,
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
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="wrap grid gap-x-16 gap-y-8 pt-20 last:pb-24 sm:pt-28 sm:last:pb-32 lg:grid-cols-[19rem_minmax(0,1fr)]">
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
