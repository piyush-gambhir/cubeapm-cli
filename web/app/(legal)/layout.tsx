import type { ReactNode } from 'react';
import { SiteProvider } from '@/components/provider';

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteProvider>{children}</SiteProvider>;
}
