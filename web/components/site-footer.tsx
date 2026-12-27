import { ProductIcon } from '@/components/product-icon';
import Link from 'next/link';
import { site } from '@/lib/site';

const repo = `https://github.com/${site.repo}`;

const links = [
  { label: 'Docs', href: '/docs' },
  { label: 'GitHub', href: repo },
  { label: 'Releases', href: `${repo}/releases` },
  { label: 'Issues', href: `${repo}/issues` },
  { label: 'License', href: `${repo}/blob/main/LICENSE` },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Contact', href: '/contact' },
];

export function SiteFooter() {
  return (
    <footer className="bg-raised">
      <div className="wrap grid gap-6 py-10 text-[0.9375rem] text-soft">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
          {links.map(({ label, href }) =>
            href.startsWith('http') ? (
              <a key={label} href={href} className="inline-flex items-center gap-2 hover:text-ink">
                {label === 'GitHub' && <ProductIcon name="github" />}
                {label}
              </a>
            ) : (
              <Link
                key={label}
                href={href}
                className="inline-flex items-center gap-2 hover:text-ink"
              >
                {label === 'GitHub' && <ProductIcon name="github" />}
                {label}
              </Link>
            ),
          )}
        </nav>
        <p className="max-w-[46rem] text-sm leading-relaxed">
          {site.name} is an independent, open-source project. It is not affiliated with, endorsed
          by, or sponsored by the makers of the underlying software. All product names, logos, and
          trademarks are the property of their respective owners and are used for identification
          purposes only.
        </p>
        <p className="text-sm">
          © {new Date().getFullYear()} {site.name}. Built by{' '}
          <a href="https://www.piyushgambhir.com" className="text-link">
            Piyush Gambhir
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
