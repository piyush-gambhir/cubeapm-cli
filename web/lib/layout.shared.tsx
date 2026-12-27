import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { ProductIcon as Mark } from '@/components/product-icon';
import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    themeSwitch: { enabled: false },
    nav: {
      title: (
        <span className="flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.01em]">
          <Mark name="cubeapm" />
          {appName}
        </span>
      ),
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
