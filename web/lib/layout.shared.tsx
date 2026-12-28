import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { ProductIcon } from '@/components/product-icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { site } from './site';

export function baseOptions(): BaseLayoutProps {
  return {
    slots: { themeSwitch: ThemeToggle },
    nav: {
      title: (
        <span className="flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.01em]">
          <ProductIcon name={site.logo} />
          {site.name}
        </span>
      ),
    },
    githubUrl: `https://github.com/${site.repo}`,
  };
}
