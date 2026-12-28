import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal-page';
import { createPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Privacy Policy',
  description:
    'Privacy policy for CubeAPM CLI, an independent, unofficial open-source CLI that is not affiliated with CubeAPM or its vendor.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      effective="December 28, 2026"
      intro={
        <p>
          CubeAPM CLI (the <code>cubeapm</code> command-line tool) is an open-source program that
          runs on your own computer. The maintainer runs no server for it and collects
          nothing from it, apart from bug reports you choose to file.
        </p>
      }
    >
      <section>
        <h2>1. What the maintainer receives</h2>
        <p>
          The CLI runs on your machine. The maintainer operates{' '}
          <strong>no backend servers</strong>. There is no analytics, no telemetry, no
          tracking, and no advertising. The maintainer receives something only when you, or
          an agent you run, file a bug report with <code>cubeapm report-bug</code>, or when
          you get in touch.
        </p>
      </section>
      <section>
        <h2>2. What is stored on your device</h2>
        <p>
          If your server needs a login, the CLI saves the email, the password and the
          session cookie it gets back, so it can sign in again when the session
          expires. If you choose no authentication, it saves no credentials.
          These are kept in a configuration file in your home directory, typically{' '}
          <code>~/.config/cubeapm-cli/config.yaml</code>, with owner-only <code>0600</code>{' '}
          permissions. Login details go only to the CubeAPM server you configure.
        </p>
        <p>The CLI keeps up to three more files in the same folder:</p>
        <ul>
          <li>
            <code>last-failure.json</code>: the last command that failed, for{' '}
            <code>cubeapm report-bug</code>. It holds the time, the CLI version, the command with
            its values replaced, and the scrubbed error.
          </li>
          <li>
            <code>reports.json</code>: when reports were filed, to limit them to five in 24
            hours.
          </li>
          <li>
            <code>update-check.json</code>: when the CLI last looked for a new release, and
            what it found.
          </li>
        </ul>
      </section>
      <section>
        <h2>3. Network connections</h2>
        <p>The CLI connects only to:</p>
        <ul>
          <li>
            <strong>Your CubeAPM server</strong>, to sign in and run the commands you ask for.
          </li>
          <li>
            <strong>GitHub, for updates.</strong> The CLI looks for a newer release at most
            once a day, and only in an interactive terminal. Set{' '}
            <code>CUBEAPM_NO_UPDATE_NOTIFIER=1</code> or <code>NO_UPDATE_NOTIFIER=1</code> to
            turn that off. <code>cubeapm update</code> always checks, and downloads the release
            and its checksums from GitHub when you install one. These requests carry the
            tool’s name, and no credentials or CubeAPM data. As with any web request, GitHub
            sees your IP address.
          </li>
          <li>
            <strong>GitHub, for bug reports</strong>, only when you or an agent you run use{' '}
            <code>cubeapm report-bug</code>.
          </li>
        </ul>
      </section>
      <section>
        <h2>4. Bug reports are public</h2>
        <p>
          <code>cubeapm report-bug</code> files a public issue on{' '}
          <code>piyush-gambhir/cubeapm-cli</code> through your own GitHub CLI (<code>gh</code>), so
          it appears under your GitHub account. If an open report has the same title, it adds
          a comment there instead. Without a signed-in <code>gh</code>, it prints a link for
          you to open.
        </p>
        <p>
          A report holds your title and description, the CLI version and build, the operating
          system, the Go version and the sign-in method. If a command failed in the last 15
          minutes, it also holds that command, its error and the time. Every value in the
          command is replaced. Tokens, emails, URLs, hosts, IDs and quoted text are removed
          from the error and from what you write.
        </p>
        <p>
          Scrubbing works by pattern and can miss something, such as a name in your own
          description. Add <code>--dry-run</code> to read the report before you file it, or{' '}
          <code>--no-last</code> to leave out the failed command.
        </p>
        <p>
          To turn reporting off, set <code>CUBEAPM_NO_BUG_REPORTS=1</code> or{' '}
          <code>NO_BUG_REPORTS=1</code>. After that, failed commands are not recorded and{' '}
          <code>report-bug</code> refuses to file.
        </p>
      </section>
      <section>
        <h2>5. Data you access through the tool</h2>
        <p>
          The CLI reads and writes data on your CubeAPM server with the permissions of your
          login, to run the commands you give it. That data is shown in your terminal or
          written to files you name. The maintainer cannot see it, apart from anything you
          include in a bug report.
        </p>
      </section>
      <section>
        <h2>6. Third parties</h2>
        <p>
          The maintainer does not sell or rent any data, and the tool includes no third-party
          analytics or tracking. CubeAPM and GitHub have their own privacy policies, which cover
          your use of their services.
        </p>
      </section>
      <section>
        <h2>7. Children</h2>
        <p>This tool is a developer utility and is not directed at children under 13.</p>
      </section>
      <section>
        <h2>8. Changes to this policy</h2>
        <p>Any changes will be posted on this page with an updated effective date.</p>
      </section>
      <section>
        <h2>9. Contact</h2>
        <p>
          Questions about this policy? Contact <strong>Piyush Gambhir</strong> at{' '}
          <a href="mailto:developer.piyushgambhir@gmail.com">
            developer.piyushgambhir@gmail.com
          </a>
          , or see the <Link href="/contact">contact page</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
